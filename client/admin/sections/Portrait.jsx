import { useEffect, useState } from 'react';
import { EditableImage, EditableText } from '../components/Editable';

// same rules as the site (client/src/data/content.js)
const FRAME_SHAPES = { landscape: 3 / 2, portrait: 4 / 5 };
const clampRatio = (r) => Math.min(16 / 9, Math.max(2 / 3, r));

const SHAPE_OPTIONS = [
  { id: 'auto', label: 'Auto', hint: 'Frame fits the photo, nothing is cut', icon: 'auto' },
  { id: 'landscape', label: 'Landscape', hint: 'Wide 3:2 frame', icon: 'wide' },
  { id: 'portrait', label: 'Portrait', hint: 'Tall 4:5 frame', icon: 'tall' },
];

const ShapeIcon = ({ kind }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
    {kind === 'wide' && <rect x="3" y="6.5" width="18" height="11" rx="1.5" />}
    {kind === 'tall' && <rect x="6.5" y="3" width="11" height="18" rx="1.5" />}
    {kind === 'auto' && (
      <>
        <rect x="3" y="6.5" width="18" height="11" rx="1.5" strokeDasharray="2.5 2" />
        <rect x="7.5" y="3" width="9" height="18" rx="1.5" />
      </>
    )}
  </svg>
);

/* The "developed print" of the photographer that appears after the camera takes the shot.
   The print frame follows the photo's shape unless the owner picks one. */
export default function Portrait({ data, set }) {
  const p = data.profile;
  const f = (key) => ({ value: p[key], onChange: (v) => set(['profile', key], v) });
  const shape = FRAME_SHAPES[p.portraitShape] ? p.portraitShape : 'auto';
  const [photoRatio, setPhotoRatio] = useState(null); // measured from the photo itself
  useEffect(() => setPhotoRatio(null), [p.portrait]);

  const ratio = FRAME_SHAPES[shape] || clampRatio(photoRatio || 3 / 2);
  const tall = (photoRatio || 1.5) < 1.2;

  return (
    <div className="ed-site ed-dev">
      <div className="ed-print-col">
        {/* tall prints are drawn narrower, so a portrait doesn't tower over the page */}
        <figure className="ed-print" style={{ width: `min(100%, ${(38 * ratio).toFixed(2)}cqw)` }}>
          <EditableImage
            path={p.portrait}
            onChange={(v) => set(['profile', 'portrait'], v)}
            label="portrait"
            ratio={String(ratio)}
            large
            imgStyle={{ objectPosition: tall ? '50% 22%' : '50% 50%' }}
            onImageLoad={(w, h) => w && h && setPhotoRatio(w / h)}
          />
          <EditableText as="figcaption" {...f('portraitCaption')} label="Portrait caption" className="ed-print-caption" />
        </figure>

        <div className="ed-shape" role="radiogroup" aria-label="Frame shape">
          <span className="ed-shape-label">Frame shape</span>
          {SHAPE_OPTIONS.map((o) => (
            <button
              type="button"
              key={o.id}
              role="radio"
              aria-checked={shape === o.id}
              className={`ed-shape-btn${shape === o.id ? ' is-on' : ''}`}
              onClick={() => set(['profile', 'portraitShape'], o.id)}
              title={o.hint}
            >
              <ShapeIcon kind={o.icon} />
              {o.label}
            </button>
          ))}
          <small className="ed-shape-note">
            {shape === 'auto'
              ? `The frame takes your photo's own shape${photoRatio ? ` (${photoRatio < 0.95 ? 'portrait' : photoRatio > 1.05 ? 'landscape' : 'square'})` : ''}, so nothing is cut off.`
              : 'Your photo is cropped to fill this frame (faces near the top are kept).'}
          </small>
        </div>
      </div>

      <div className="ed-dev-copy">
        <p className="ed-kicker">( The one behind the lens )</p>
        <h2 className="ed-dev-name">
          <EditableText value={p.greeting ?? 'Hi, I’m'} onChange={(v) => set(['profile', 'greeting'], v)} label="Greeting" />
          <br />
          <em>
            <EditableText {...f('name')} label="Your name" />.
          </em>
        </h2>
        <EditableText as="p" {...f('lede')} label="Intro sentence" multiline className="ed-dev-lede" />
      </div>
    </div>
  );
}
