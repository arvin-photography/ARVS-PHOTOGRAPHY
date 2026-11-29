import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { AddPhotos, EditableImage, EditableText, ItemTools, pad, useDragSort } from '../components/Editable';
import { moveItem, removeItem } from '../lib/store';
import imageSizes from '../../src/data/image-sizes.json'; // photo shapes measured at build
import { normalizeLink as normalizeVideoLink, playsOnSite, sourceOf, youtubeId } from '../sections/Films';

/* Editing pieces shared by the per-design editor pages (Gallery, Cinema, Light Table).
   They only hold the editing logic; each design's stylesheet gives them their look. */

export { pad };

/* ───────── photo shapes ───────── */
export const frameRatio = (r) => Math.min(16 / 9, Math.max(2 / 3, r));
const FRAME_SHAPES = { landscape: 3 / 2, portrait: 4 / 5 };

/* The portrait's frame: follows the photo ("auto") unless the owner picked a shape. */
export function usePortraitFrame(p) {
  const known = imageSizes[p.portrait];
  const [measured, setMeasured] = useState(null);
  useEffect(() => setMeasured(null), [p.portrait]);
  const photo = measured || (known ? known[0] / known[1] : null);
  const shape = FRAME_SHAPES[p.portraitShape] ? p.portraitShape : 'auto';
  const ratio = FRAME_SHAPES[shape] || frameRatio(photo || 3 / 2);
  const tall = (photo || 1.5) < 1.2;
  return { ratio, shape, photo, position: tall ? '50% 22%' : '50% 50%', onLoad: (w, h) => w && h && setMeasured(w / h) };
}

const ShapeIcon = ({ kind }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
    {kind === 'landscape' && <rect x="3" y="6.5" width="18" height="11" rx="1.5" />}
    {kind === 'portrait' && <rect x="6.5" y="3" width="11" height="18" rx="1.5" />}
    {kind === 'auto' && (
      <>
        <rect x="3" y="6.5" width="18" height="11" rx="1.5" strokeDasharray="2.5 2" />
        <rect x="7.5" y="3" width="9" height="18" rx="1.5" />
      </>
    )}
  </svg>
);

export function ShapePicker({ frame, set }) {
  return (
    <div className="ed-shape" role="radiogroup" aria-label="Frame shape">
      <span className="ed-shape-label">Frame shape</span>
      {[
        ['auto', 'Auto'],
        ['landscape', 'Landscape'],
        ['portrait', 'Portrait'],
      ].map(([id, label]) => (
        <button type="button" key={id} role="radio" aria-checked={frame.shape === id} className={`ed-shape-btn${frame.shape === id ? ' is-on' : ''}`} onClick={() => set(['profile', 'portraitShape'], id)}>
          <ShapeIcon kind={id} />
          {label}
        </button>
      ))}
      <small className="ed-shape-note">
        {frame.shape === 'auto' ? 'The frame takes your photo’s own shape, so nothing is cut off.' : 'Your photo is cropped to fill this frame (faces near the top are kept).'}
      </small>
    </div>
  );
}

/* A project cover that keeps the photo's shape (known from the build, or measured). */
export function AdaptiveImage({ path, fallback = 3 / 2, onChange, label = 'cover photo', className = '', compact, large, children }) {
  const known = imageSizes[path];
  const [measured, setMeasured] = useState(null);
  useEffect(() => setMeasured(null), [path]);
  const ratio = frameRatio(measured || (known ? known[0] / known[1] : fallback));
  return (
    <div className={`ed-adaptive ${className}`} style={{ '--r': ratio }}>
      <EditableImage path={path} onChange={onChange} label={label} ratio={String(ratio)} compact={compact} large={large} onImageLoad={(w, h) => w && h && setMeasured(w / h)} />
      {children}
    </div>
  );
}

/* A note in the canvas: "this field isn't shown in this design" etc. */
export const Note = ({ children }) => (
  <p className="ed-face-note">
    <Icon name="info" size={14} /> <span>{children}</span>
  </p>
);

/* ───────── numbers (stats) ───────── */
export function StatsEditor({ data, set, update, className = '', itemClass = '', labelFirst }) {
  const stats = data.profile.stats || [];
  const path = ['profile', 'stats'];
  return (
    <div className={`ed-stats-list ${className}`}>
      {stats.map((s, i) => {
        const value = (
          <span className="ed-stat-v">
            <EditableText value={s.value} onChange={(v) => set([...path, i, 'value'], v)} numeric label="Number" />
            <EditableText value={s.suffix} onChange={(v) => set([...path, i, 'suffix'], v)} label="After the number (e.g. +)" placeholder="+" optional />
          </span>
        );
        const label = <EditableText as="span" value={s.label} onChange={(v) => set([...path, i, 'label'], v)} label="Label" className="ed-stat-l" />;
        return (
          <div className={`ed-item ${itemClass} is-${i % 4}`} key={i}>
            <ItemTools mini index={i} count={stats.length} onMove={(to) => update(path, (a) => moveItem(a, i, to))} onRemove={() => update(path, (a) => removeItem(a, i))} removeLabel="Delete this number" />
            {labelFirst ? label : value}
            {labelFirst ? value : label}
          </div>
        );
      })}
      <button type="button" className="ed-add-inline" onClick={() => update(path, (a = []) => [...a, { value: 0, suffix: '', label: 'New number' }])}>
        <Icon name="plus" /> Add a number
      </button>
    </div>
  );
}

/* ───────── kit list ───────── */
export function KitEditor({ data, set, update, className = '' }) {
  const kit = data.profile.kit || [];
  const path = ['profile', 'kit'];
  return (
    <div className={`ed-kit-list ${className}`}>
      {kit.map((k, i) => (
        <div className="ed-kit-item ed-item" key={i}>
          <ItemTools mini vertical index={i} count={kit.length} onMove={(to) => update(path, (a) => moveItem(a, i, to))} onRemove={() => update(path, (a) => removeItem(a, i))} removeLabel="Delete this row" />
          <EditableText value={k.label} onChange={(v) => set([...path, i, 'label'], v)} label="Kit category" className="ed-kit-k" />
          <EditableText value={k.detail} onChange={(v) => set([...path, i, 'detail'], v)} label="Kit details" className="ed-kit-d" />
        </div>
      ))}
      <button type="button" className="ed-add-inline" onClick={() => update(path, (a = []) => [...a, { label: 'Category', detail: 'Details' }])}>
        <Icon name="plus" /> Add a row
      </button>
    </div>
  );
}

/* ───────── social links ───────── */
const normalizeLink = (v) => {
  if (!v || v === '#') return v;
  if (/^(https?:|mailto:|tel:|#)/i.test(v)) return v;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`;
  return `https://${v}`;
};

export function SocialsEditor({ data, set, update, className = '' }) {
  const socials = data.profile.socials || [];
  const path = ['profile', 'socials'];
  return (
    <div className={`ed-socials-list ${className}`}>
      {socials.map((s, i) => (
        <div className="ed-soc ed-item" key={i}>
          <ItemTools mini vertical index={i} count={socials.length} onMove={(to) => update(path, (a) => moveItem(a, i, to))} onRemove={() => update(path, (a) => removeItem(a, i))} removeLabel="Delete link" />
          <EditableText value={s.label} onChange={(v) => set([...path, i, 'label'], v)} label="Name" className="ed-soc-name" />
          <span className="ed-soc-url">
            <Icon name="link" size={13} />
            <EditableText value={s.href === '#' ? '' : s.href} onChange={(v) => set([...path, i, 'href'], v || '#')} label="Link address" placeholder="Paste the link, e.g. instagram.com/yourname" normalize={normalizeLink} />
          </span>
        </div>
      ))}
      <button type="button" className="ed-add-inline" onClick={() => update(path, (a = []) => [...a, { label: 'New link', href: '#' }])}>
        <Icon name="plus" /> Add a link
      </button>
    </div>
  );
}

/* ───────── disciplines (genres / tags) ───────── */
export function DisciplinesEditor({ data, set, update, className = '' }) {
  const list = data.services.disciplines || [];
  const path = ['services', 'disciplines'];
  return (
    <div className={`ed-tags ${className}`}>
      {list.map((d, i) => (
        <span className="ed-tag ed-item" key={i}>
          <EditableText value={d} onChange={(v) => set([...path, i], v)} label="Discipline" />
          <button type="button" className="ed-tag-x" onMouseDown={(e) => e.preventDefault()} onClick={() => update(path, (a) => removeItem(a, i))} aria-label={`Remove ${d}`} title="Remove">
            <Icon name="close" size={12} />
          </button>
        </span>
      ))}
      <button type="button" className="ed-add-inline" onClick={() => update(path, (a = []) => [...a, 'New'])}>
        <Icon name="plus" /> Add a word
      </button>
    </div>
  );
}

/* ───────── services ───────── */
export function ServicesEditor({ data, set, update, className = '', itemClass = '', withImage = true, kicker }) {
  const services = data.services.services || [];
  const path = ['services', 'services'];
  return (
    <div className={`ed-svcs ${className}`}>
      {services.map((s, i) => {
        const base = [...path, i];
        const f = (key) => ({ value: s[key], onChange: (v) => set([...base, key], v) });
        return (
          <article className={`ed-svcx ed-item ${itemClass} is-${i % 2}`} key={i}>
            <ItemTools index={i} count={services.length} onMove={(to) => update(path, (a) => moveItem(a, i, to))} onRemove={() => update(path, (a) => removeItem(a, i))} removeLabel="Delete service" confirmText={`Delete the service “${s.title}”? (You can still Undo before publishing.)`} />
            {kicker && <span className="ed-svcx-k">{kicker(i)}</span>}
            {withImage && (
              <div className="ed-svcx-img">
                <EditableImage path={s.image} onChange={(v) => set([...base, 'image'], v)} label="photo" ratio="4 / 3" compact />
              </div>
            )}
            <EditableText as="h3" {...f('title')} label="Service name" className="ed-svcx-title" />
            <EditableText as="p" {...f('desc')} label="Description" multiline className="ed-svcx-desc" />
            <EditableText {...f('meta')} label="Pricing note" className="ed-svcx-meta" />
          </article>
        );
      })}
      <button type="button" className="ed-add-card ed-svcx-add" onClick={() => update(path, (a = []) => [...a, { title: 'New service', desc: 'What it includes.', meta: 'Per project', image: '' }])}>
        <Icon name="plus" size={22} />
        <span>Add a service</span>
      </button>
    </div>
  );
}

/* ───────── archive frames (contact sheet) ───────── */
export function FramesEditor({ data, update, set, className = '', itemClass = '', adaptive, addRatio = '3 / 2' }) {
  const frames = data.sheet.frames || [];
  const path = ['sheet', 'frames'];
  const drag = useDragSort((from, to) => update(path, (a) => moveItem(a, from, to)));
  return (
    <div className={`ed-frames ${className}`}>
      {frames.map((src, i) => (
        <div className={`ed-frm ed-item ${itemClass}`} key={`${i}-${src}`} {...drag(i)} style={{ '--i': i }}>
          <ItemTools index={i} count={frames.length} mini onMove={(to) => update(path, (a) => moveItem(a, i, to))} />
          {adaptive ? (
            <AdaptiveImage path={src} compact label="photo" onChange={(v) => set([...path, i], v)} />
          ) : (
            <EditableImage path={src} compact ratio="3 / 2" label="photo" onChange={(v) => set([...path, i], v)} onRemove={frames.length > 1 ? () => update(path, (a) => removeItem(a, i)) : undefined} />
          )}
          {adaptive && frames.length > 1 && (
            <button type="button" className="ed-frm-x" onClick={() => update(path, (a) => removeItem(a, i))} title="Remove photo" aria-label="Remove photo">
              <Icon name="trash" size={13} />
            </button>
          )}
        </div>
      ))}
      <AddPhotos ratio={addRatio} label="Add photos" onAdd={(paths) => update(path, (a = []) => [...a, ...paths])} />
    </div>
  );
}

/* ───────── project series photos ───────── */
export function SeriesEditor({ base, project, set, update }) {
  const gallery = project.gallery || [];
  const drag = useDragSort((from, to) => update([...base, 'gallery'], (a) => moveItem(a, from, to)));
  return (
    <div className="ed-series">
      <div className="ed-series-head">
        <strong>Series photos · {gallery.length}</strong>
        <span>Shown when a visitor opens this project. Drag to reorder.</span>
      </div>
      <div className="ed-series-grid">
        {gallery.map((g, j) => (
          <div className="ed-series-item ed-item" key={`${j}-${g}`} {...drag(j)}>
            <ItemTools index={j} count={gallery.length} mini onMove={(to) => update([...base, 'gallery'], (a) => moveItem(a, j, to))} />
            <EditableImage path={g} compact ratio="1" label="photo" onChange={(v) => set([...base, 'gallery', j], v)} onRemove={() => update([...base, 'gallery'], (a) => removeItem(a, j))} />
            {project.cover === g ? (
              <span className="ed-badge">Cover</span>
            ) : (
              <button type="button" className="ed-chip-btn" onClick={() => set([...base, 'cover'], g)} title="Use this photo as the cover">
                <Icon name="star" size={13} /> Use as cover
              </button>
            )}
          </div>
        ))}
        <AddPhotos compact ratio="1" label="Add" onAdd={(paths) => update([...base, 'gallery'], (a = []) => [...a, ...paths])} />
      </div>
    </div>
  );
}

/* Shared project list logic: the design draws each project with `render`. */
export function ProjectsEditor({ data, set, update, className = '', itemClass = '', render, addLabel = 'New project' }) {
  const projects = data.projects.projects || [];
  const list = ['projects', 'projects'];
  return (
    <div className={`ed-projects ${className}`}>
      {projects.map((p, i) => {
        const base = [...list, i];
        const f = (key) => ({ value: p[key], onChange: (v) => set([...base, key], v) });
        return (
          <article className={`ed-proj ed-item ${itemClass} is-${i % 2}`} key={i} id={`project-${i}`}>
            <ItemTools index={i} count={projects.length} onMove={(to) => update(list, (a) => moveItem(a, i, to))} onRemove={() => update(list, (a) => removeItem(a, i))} removeLabel="Delete project" confirmText={`Delete the project “${p.title}”? (You can still Undo before publishing.)`} />
            {render({ p, i, f, base, cover: (props) => <AdaptiveImage path={p.cover} fallback={3 / 2} onChange={(v) => set([...base, 'cover'], v)} {...props} /> })}
            <SeriesEditor base={base} project={p} set={set} update={update} />
          </article>
        );
      })}
      <button
        type="button"
        className="ed-add-card"
        onClick={() => update(list, (a = []) => [...a, { title: 'New project', category: 'Category', location: 'Location', year: String(new Date().getFullYear()), cover: '', blurb: '', gallery: [] }])}
      >
        <Icon name="plus" size={26} />
        <span>{addLabel}</span>
        <small>Then add a cover and photos</small>
      </button>
    </div>
  );
}

/* Editable heading pieces used by every design */
export function useHeadings(data, set) {
  const works = { line1: 'Stories told', start: 'in', accent: '1/250th', end: 'of a second', ...data.projects.heading };
  const sheet = { line1: 'The contact', accent: 'sheet.', ...data.sheet.heading };
  const films = { line1: 'Moving', accent: 'pictures.', ...data.videos?.heading };
  return {
    works,
    sheet,
    films,
    setWorks: (k, v) => set(['projects', 'heading'], { ...works, [k]: v }),
    setSheet: (k, v) => set(['sheet', 'heading'], { ...sheet, [k]: v }),
    setFilms: (k, v) => set(['videos', 'heading'], { ...films, [k]: v }),
  };
}

export function WorksHeading({ h }) {
  return (
    <>
      <EditableText value={h.works.line1} onChange={(v) => h.setWorks('line1', v)} label="Heading, first words" />{' '}
      <EditableText value={h.works.start} onChange={(v) => h.setWorks('start', v)} label="Before the red words" optional />{' '}
      <em>
        <EditableText value={h.works.accent} onChange={(v) => h.setWorks('accent', v)} label="Red italic words" optional />
      </em>{' '}
      <EditableText value={h.works.end} onChange={(v) => h.setWorks('end', v)} label="After the red words" optional />
    </>
  );
}

export function SheetHeading({ h }) {
  return (
    <>
      <EditableText value={h.sheet.line1} onChange={(v) => h.setSheet('line1', v)} label="Heading, first words" />{' '}
      <em>
        <EditableText value={h.sheet.accent} onChange={(v) => h.setSheet('accent', v)} label="Red italic words" />
      </em>
    </>
  );
}

export function FilmsHeading({ h }) {
  return (
    <>
      <EditableText value={h.films.line1} onChange={(v) => h.setFilms('line1', v)} label="Heading, first words" />{' '}
      <em>
        <EditableText value={h.films.accent} onChange={(v) => h.setFilms('accent', v)} label="Red italic words" />
      </em>
    </>
  );
}

/* ───────── videos ───────── */
export function VideosEditor({ data, set, update, className = '', itemClass = '', ratio = '16 / 9', extra }) {
  const videos = data.videos?.videos || [];
  const list = ['videos', 'videos'];
  return (
    <div className={`ed-vids ${className}`}>
      {videos.map((v, i) => {
        const base = [...list, i];
        const f = (key) => ({ value: v[key], onChange: (val) => set([...base, key], val) });
        const yt = youtubeId(v.link);
        const auto = !v.poster && yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '';
        return (
          <article className={`ed-vid ed-item ${itemClass}`} key={i}>
            <ItemTools index={i} count={videos.length} onMove={(to) => update(list, (a) => moveItem(a, i, to))} onRemove={() => update(list, (a) => removeItem(a, i))} removeLabel="Delete video" confirmText={`Delete the video “${v.title}”? (You can still Undo before publishing.)`} />
            <div className="ed-vid-screen">
              <EditableImage path={v.poster || auto} onChange={(val) => set([...base, 'poster'], val)} onRemove={v.poster && yt ? () => set([...base, 'poster'], '') : undefined} label="poster (a still from the video)" ratio={ratio} />
              {auto && <span className="ed-reel-auto">Using the YouTube thumbnail</span>}
              <span className="ed-vid-play" aria-hidden="true">
                ▶
              </span>
            </div>
            {extra?.(i)}
            <EditableText as="h3" {...f('title')} label="Video title" className="ed-vid-title" />
            <p className="ed-vid-meta">
              <EditableText {...f('meta')} label="Details (e.g. Wedding · Bali · 2025)" optional placeholder="Details" /> · <EditableText {...f('duration')} label="Duration (mm:ss)" placeholder="02:30" />
            </p>
            <div className={`ed-reel-link${v.link ? '' : ' is-missing'}`}>
              <Icon name="link" size={15} />
              <EditableText value={v.link} onChange={(val) => set([...base, 'link'], val)} label="Video link (YouTube, Vimeo or OneDrive)" placeholder="Paste the YouTube link here" normalize={normalizeVideoLink} />
              {v.link ? (
                <span className={`ed-reel-mode${playsOnSite(v.link) ? ' is-on' : ''}`}>{playsOnSite(v.link) ? `▶ Plays on your site (${sourceOf(v.link)})` : '↗ Opens in a new tab'}</span>
              ) : (
                <span className="ed-reel-soon">Shows “Coming soon” until a link is added</span>
              )}
            </div>
          </article>
        );
      })}
      <button type="button" className="ed-add-card ed-vid-add" onClick={() => update(list, (a = []) => [...a, { title: 'New film', meta: '', duration: '', poster: '', link: '' }])}>
        <Icon name="plus" size={24} />
        <span>Add a video</span>
        <small>Then paste its YouTube link</small>
      </button>
    </div>
  );
}

export const FilmsHelp = () => (
  <Note>
    <b>Adding a video:</b> upload it to YouTube as <b>Unlisted</b>, press Share → Copy, and paste the link under the video. It then plays right on your site.
  </Note>
);
