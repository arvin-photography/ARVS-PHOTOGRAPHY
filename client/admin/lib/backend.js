// Loading and publishing content.
//  · github: the live editor. Signs in through this site's /api/auth (Vercel function),
//    reads the JSON files from the repository and publishes every change as ONE commit;
//    Vercel then redeploys the site automatically.
//  · local:  `npm run dev` on your computer. Saves straight to the files on disk
//    (dev-only endpoints in client/scripts/editor-api.mjs).
import { BRANCH, FILES, REPO, UPLOAD_DIR } from './config';

const API = 'https://api.github.com';
const RAW = 'application/vnd.github.raw';
const TOKEN_KEY = 'arv-editor:github-token';

export class EditorError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const storedToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};
export const storeToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* private mode: stays signed in for this tab only */
  }
};

export const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

const base64ToText = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));
const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');

// git's id for a file, so we know the new version without asking GitHub again
async function gitBlobSha(text) {
  const body = new TextEncoder().encode(text);
  const head = new TextEncoder().encode(`blob ${body.length}\0`);
  const all = new Uint8Array(head.length + body.length);
  all.set(head);
  all.set(body, head.length);
  const hash = await crypto.subtle.digest('SHA-1', all);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ---------- sign in (same popup handshake as /api/callback speaks) ---------- */
export function signInWithGitHub() {
  return new Promise((resolve, reject) => {
    const w = 600;
    const h = 720;
    const left = window.screenX + Math.max(0, (window.outerWidth - w) / 2);
    const top = window.screenY + Math.max(0, (window.outerHeight - h) / 3);
    const popup = window.open('/api/auth?provider=github', 'github-sign-in', `width=${w},height=${h},left=${left},top=${top}`);
    if (!popup) return reject(new EditorError('Your browser blocked the sign-in window. Allow pop-ups for this site and try again.'));

    const done = (fn, arg) => {
      window.removeEventListener('message', onMessage);
      clearInterval(timer);
      try {
        popup.close();
      } catch {
        /* already closed */
      }
      fn(arg);
    };
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || typeof e.data !== 'string') return;
      if (e.data === 'authorizing:github') return popup.postMessage(e.data, e.origin);
      const m = e.data.match(/^authorization:github:(success|error):([\s\S]*)$/);
      if (!m) return;
      let payload = {};
      try {
        payload = JSON.parse(m[2]);
      } catch {
        /* keep empty */
      }
      if (m[1] === 'success' && payload.token) done(resolve, payload.token);
      else done(reject, new EditorError(payload.message || 'GitHub sign-in failed.'));
    };
    window.addEventListener('message', onMessage);
    const timer = setInterval(() => {
      if (popup.closed) done(reject, new EditorError('The sign-in window was closed.', { code: 'closed' }));
    }, 600);
  });
}

/* ---------- GitHub (live site) ---------- */
// One GitHub API request. Without a token it still reads public repositories (used on this computer).
function makeCall(token) {
  return async (path, { method = 'GET', body, accept, response = false } = {}) => {
    let r;
    try {
      r = await fetch(`${API}${path}`, {
        method,
        cache: 'no-store',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: accept || 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new EditorError('Could not reach GitHub. Check your internet connection and try again.', { code: 'offline' });
    }
    if (!r.ok) {
      let msg = `GitHub said: ${r.status}`;
      try {
        msg = (await r.json()).message || msg;
      } catch {
        /* not json */
      }
      if (r.status === 401) throw new EditorError('Your sign-in has expired. Please sign in again.', { status: 401, code: 'auth' });
      throw new EditorError(msg, { status: r.status });
    }
    if (response) return r;
    return accept === RAW ? r.blob() : r.json();
  };
}

/* ---------- storage: how much space the repository uses ---------- */
// Photos, videos, fonts and 3D models barely compress; code and text shrink to roughly a third
// in git's storage. Used to estimate how much of GitHub's number is old versions in the history.
const BINARY = /\.(jpe?g|png|webp|avif|gif|heic|tiff?|bmp|ico|glb|blend|bin|ktx2|hdr|exr|mp4|webm|mov|m4v|mp3|wav|woff2?|ttf|otf|zip|pdf)$/i;
const TEXT_RATIO = 0.3;
export const STORAGE_LIMIT = 1024 ** 3; // GitHub's recommended maximum for a repository (1 GB)

async function readStorage(call) {
  const repo = `/repos/${REPO}`;
  const [info, ref, commits] = await Promise.all([
    call(repo),
    call(`${repo}/git/ref/heads/${BRANCH}`),
    call(`${repo}/commits?sha=${BRANCH}&per_page=1`, { response: true }),
  ]);
  const head = await call(`${repo}/git/commits/${ref.object.sha}`);
  const tree = await call(`${repo}/git/trees/${head.tree.sha}?recursive=1`);

  const seen = new Set(); // the same file in two places is stored once
  let photos = 0;
  let current = 0;
  for (const f of tree.tree) {
    if (f.type !== 'blob') continue;
    if (f.path.startsWith('client/public/images/')) photos += f.size;
    if (seen.has(f.sha)) continue;
    seen.add(f.sha);
    current += BINARY.test(f.path) ? f.size : f.size * TEXT_RATIO;
  }
  const total = info.size * 1024; // GitHub reports kilobytes
  const last = (commits.headers.get('Link') || '').match(/[?&]page=(\d+)>;\s*rel="last"/);
  return {
    total,
    photos,
    history: Math.max(0, total - current),
    versions: last ? Number(last[1]) : (await commits.json()).length,
  };
}

/* ---------- GitHub (live site) ---------- */
export function githubBackend(token) {
  const repo = `/repos/${REPO}`;
  const call = makeCall(token);

  return {
    mode: 'github',
    async whoami() {
      const user = await call('/user');
      const noAccess = new EditorError(
        `The GitHub account “${user.login}” can’t edit this website. Sign in with the account that owns it. (The site’s “Portfolio editor” GitHub App must also be installed on ${REPO}.)`,
        { status: 403, code: 'no-access' }
      );
      let info;
      try {
        info = await call(repo);
      } catch (e) {
        // 404: the account can't see the repository, or the App isn't installed on it
        if (e.status === 404 || e.status === 403) throw noAccess;
        throw e;
      }
      // GitHub refuses writes anyway; this only gives a clear message up front
      if (info.permissions && !info.permissions.push) throw noAccess;
      return { login: user.login, name: user.name || user.login, avatar: user.avatar_url };
    },
    async load() {
      const data = {};
      const shas = {};
      await Promise.all(
        Object.entries(FILES).map(async ([key, path]) => {
          try {
            const f = await call(`${repo}/contents/${encodePath(path)}?ref=${BRANCH}`);
            data[key] = JSON.parse(base64ToText(f.content));
            shas[key] = f.sha;
          } catch (e) {
            if (e.status !== 404) throw e;
            data[key] = {}; // file not created yet (e.g. a newer section): Publish creates it
            shas[key] = null;
          }
        })
      );
      return { data, shas };
    },
    // changed: { key: json text }, uploads: [{ name, blob }], shas: the versions we loaded
    async publish({ changed, uploads, shas, force, message }) {
      const ref = await call(`${repo}/git/ref/heads/${BRANCH}`);
      const headSha = ref.object.sha;
      if (!force) {
        for (const key of Object.keys(changed)) {
          let current = null;
          try {
            current = (await call(`${repo}/contents/${encodePath(FILES[key])}?ref=${headSha}`)).sha;
          } catch (e) {
            if (e.status !== 404) throw e;
          }
          if (current !== shas[key]) {
            throw new EditorError('This content was changed somewhere else (another device or tab) after you opened the editor.', { code: 'conflict' });
          }
        }
      }
      const head = await call(`${repo}/git/commits/${headSha}`);
      const tree = [];
      for (const u of uploads) {
        const blob = await call(`${repo}/git/blobs`, { method: 'POST', body: { content: await blobToBase64(u.blob), encoding: 'base64' } });
        tree.push({ path: UPLOAD_DIR + u.name, mode: '100644', type: 'blob', sha: blob.sha });
      }
      for (const [key, text] of Object.entries(changed)) tree.push({ path: FILES[key], mode: '100644', type: 'blob', content: text });
      const newTree = await call(`${repo}/git/trees`, { method: 'POST', body: { base_tree: head.tree.sha, tree } });
      const commit = await call(`${repo}/git/commits`, { method: 'POST', body: { message, tree: newTree.sha, parents: [headSha] } });
      try {
        await call(`${repo}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: commit.sha } });
      } catch (e) {
        if (e.status === 422) throw new EditorError('Someone published at the same moment. Please press Publish again.', { code: 'moved' });
        throw e;
      }
      const newShas = {};
      for (const [key, text] of Object.entries(changed)) newShas[key] = await gitBlobSha(text);
      return { shas: newShas };
    },
    storage: () => readStorage(call),
    // Clean up: replace the whole history with ONE fresh version holding exactly the current
    // files. Photos that were replaced or deleted are no longer part of the site's history, so
    // GitHub frees their space during its regular maintenance. The website itself is unchanged.
    async cleanHistory() {
      const ref = await call(`${repo}/git/ref/heads/${BRANCH}`);
      const headSha = ref.object.sha;
      const head = await call(`${repo}/git/commits/${headSha}`);
      const fresh = await call(`${repo}/git/commits`, {
        method: 'POST',
        body: { message: 'Clean up: fresh history (old photo versions removed)', tree: head.tree.sha, parents: [] },
      });
      // someone published in the meantime: stop, so their change isn't lost
      const again = await call(`${repo}/git/ref/heads/${BRANCH}`);
      if (again.object.sha !== headSha) throw new EditorError('The site was just changed somewhere else. Wait a moment and try the clean-up again.', { code: 'moved' });
      await call(`${repo}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: fresh.sha, force: true } });
    },
    // photos that are already in the repository but not on the live site yet (deploy pending)
    async fetchImage(urlPath) {
      const blob = await call(`${repo}/contents/${encodePath(`client/public${urlPath}`)}?ref=${BRANCH}`, { accept: RAW });
      return URL.createObjectURL(blob);
    },
  };
}

/* ---------- this computer (npm run dev) ---------- */
export function localBackend() {
  return {
    mode: 'local',
    async whoami() {
      return { login: 'local', name: 'This computer' };
    },
    async load() {
      let r;
      try {
        r = await fetch('/__editor/content', { cache: 'no-store' });
      } catch {
        r = null;
      }
      if (!r || !r.ok) {
        throw new EditorError('To edit on this computer, start the site with “npm run dev” and open http://localhost:5173/admin/');
      }
      return { data: await r.json(), shas: {} };
    },
    async publish({ changed, uploads }) {
      const body = {
        files: changed,
        uploads: await Promise.all(uploads.map(async (u) => ({ name: u.name, base64: await blobToBase64(u.blob) }))),
      };
      const r = await fetch('/__editor/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const res = await r.json().catch(() => ({}));
      if (!r.ok || !res.ok) throw new EditorError(res.error || 'Could not save the files.');
      return { shas: {} };
    },
    fetchImage: null,
    // read-only here: the numbers come from GitHub's public API, the clean-up needs the live editor
    storage: () => readStorage(makeCall(null)),
    cleanHistory: null,
  };
}
