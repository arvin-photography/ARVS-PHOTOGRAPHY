import { useEffect, useRef, useState } from 'react';
import { getTheme } from './theme';

/* Cloudflare Turnstile: an invisible "are you human?" check for the contact forms.
   - Off until VITE_TURNSTILE_SITE_KEY is set (Vercel env var; see DEPLOY.md), so the
     forms keep working before it is set up and on your own computer.
   - Cloudflare's script is only loaded when the form comes near the screen, so
     visitors who never reach the contact form never load it.
   - "interaction-only": real people normally see nothing; a small checkbox only
     appears when Cloudflare is unsure.
   The token goes with the enquiry; api/contact.js checks it with Cloudflare. */

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let loading = null;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SRC;
      s.async = true;
      s.onload = () => resolve(window.turnstile);
      s.onerror = () => {
        loading = null;
        reject(new Error('turnstile failed to load'));
      };
      document.head.appendChild(s);
    });
  }
  return loading;
}

export function useTurnstile() {
  // put ref={box} on an empty <div> inside the form. A callback ref, so the widget is
  // added again when the form comes back (e.g. after "Send another message").
  const [node, box] = useState(null);
  const id = useRef(null);
  const [token, setToken] = useState('');
  const [failed, setFailed] = useState(false);
  const tokenRef = useRef('');
  const waiters = useRef([]); // sends waiting for the check to finish
  const settle = (t, err) => {
    tokenRef.current = t;
    setToken(t);
    waiters.current.splice(0).forEach((w) => (err ? w.reject(err) : w.resolve(t)));
  };

  useEffect(() => {
    const el = node;
    if (!SITE_KEY || !el) return undefined;
    let gone = false;
    const render = () =>
      loadTurnstile()
        .then((ts) => {
          if (gone || id.current != null) return;
          id.current = ts.render(el, {
            sitekey: SITE_KEY,
            action: 'contact',
            theme: getTheme() === 'light' ? 'light' : 'dark',
            appearance: 'interaction-only',
            callback: (t) => {
              setFailed(false);
              settle(t);
            },
            'expired-callback': () => settle(''),
            'error-callback': () => {
              setFailed(true);
              settle('', new Error('turnstile'));
            },
          });
        })
        .catch(() => {
          if (gone) return;
          setFailed(true);
          settle('', new Error('turnstile'));
        });

    // load when the form is within ~one screen of being visible
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          render();
        }
      },
      { rootMargin: '800px 0px' }
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      if (id.current != null) window.turnstile?.remove(id.current);
      id.current = null;
      tokenRef.current = '';
      setToken('');
    };
  }, [node]);

  // tokens are single-use: get a fresh one after every send attempt
  const reset = () => {
    tokenRef.current = '';
    setToken('');
    if (id.current != null) window.turnstile?.reset(id.current);
  };

  /* One press of Send: resolves with the token as soon as the check is done (usually
     already), so the form sends by itself. Rejects if the check fails or takes too long
     (e.g. a checkbox appeared that the visitor hasn't ticked yet). */
  const waitForToken = (ms = 30000) => {
    if (!SITE_KEY) return Promise.resolve('');
    if (tokenRef.current) return Promise.resolve(tokenRef.current);
    if (failed && id.current != null) {
      setFailed(false);
      window.turnstile?.reset(id.current); // try again
    }
    return new Promise((resolve, reject) => {
      const w = { resolve, reject };
      waiters.current.push(w);
      setTimeout(() => {
        const i = waiters.current.indexOf(w);
        if (i >= 0) {
          waiters.current.splice(i, 1);
          reject(new Error('timeout'));
        }
      }, ms);
    });
  };

  return { box, token, reset, waitForToken, enabled: Boolean(SITE_KEY), failed };
}

export const TURNSTILE_CHECKING = 'Checking you’re not a robot…';
// shown if the check fails or a checkbox is waiting to be ticked
export const turnstileFailMessage = (email) =>
  `We couldn’t confirm you’re not a robot. If a checkbox appeared above, tick it and press Send again${email ? `, or email ${email}` : ''}.`;
