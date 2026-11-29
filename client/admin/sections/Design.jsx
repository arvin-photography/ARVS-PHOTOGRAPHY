import Icon from '../components/Icon';

/* Choose the website's design ("face"). All designs show the same words, photos and
   videos; only the look and the animation change. Matches client/src/faces/index.js. */
const DESIGNS = [
  {
    id: 'original',
    name: 'Original',
    kind: 'Fancy · 3D',
    blurb: 'The 3D camera you can spin, a dive through its viewfinder, the shutter fires and your portrait develops like a darkroom print.',
    features: ['3D camera', 'Viewfinder story', 'Film-strip work', 'Contact sheet with loupe'],
  },
  {
    id: 'gallery',
    name: 'Gallery',
    kind: 'Simple · fast',
    blurb: 'A calm, editorial white-cube gallery. No 3D and no loading screen: everything gently fades in as visitors scroll. Quickest to load.',
    features: ['No 3D', 'Gentle fade-ins', 'Clean photo grid', 'Fastest on phones'],
  },
  {
    id: 'cinema',
    name: 'Cinema',
    kind: 'Fancy · film',
    blurb: 'Your site as a film: a countdown leader, a letterboxed title sequence over your work, projects as full-screen scenes, rolling film strips and end credits.',
    features: ['Film countdown', 'Full-screen scenes', 'Rolling dailies', 'End credits'],
  },
  {
    id: 'lighttable',
    name: 'Light Table',
    kind: 'Fancy · hands-on',
    blurb: 'A photographer’s desk: prints scattered on a table that visitors can drag around, a notebook, a stack of prints that peel away, a pinboard and a letter.',
    features: ['Draggable prints', 'Peeling print stack', 'Pinboard archive', 'Letter contact form'],
  },
];

export default function Design({ data, set }) {
  const current = data.profile.face || 'original';
  return (
    <div className="ed-design">
      <div className="ed-design-note">
        <Icon name="info" size={16} />
        <span>
          Your words, photos and videos stay the same in every design: only the look and the animation change. Pick one, then press <b>Publish</b>. Use <b>Preview</b> to try a design on the live site first (it shows what is already published). The other tabs edit your content in the Original’s style.
        </span>
      </div>
      <div className="ed-design-grid">
        {DESIGNS.map((d) => {
          const on = d.id === current;
          return (
            <article className={`ed-design-card${on ? ' is-on' : ''}`} key={d.id}>
              <div className="ed-design-shot">
                <img src={`/faces/${d.id}.webp`} alt={`${d.name} design`} loading="lazy" />
                {on && <span className="ed-design-badge">✓ Your site</span>}
                {d.id === 'original' && <span className="ed-design-default">Default</span>}
              </div>
              <div className="ed-design-body">
                <div className="ed-design-title">
                  <h2>{d.name}</h2>
                  <span>{d.kind}</span>
                </div>
                <p>{d.blurb}</p>
                <ul>
                  {d.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <div className="ed-design-actions">
                  <a className="ed-btn is-ghost" href={`/?face=${d.id}`} target="_blank" rel="noreferrer">
                    <Icon name="eye" /> Preview
                  </a>
                  {on ? (
                    <span className="ed-design-current">
                      <Icon name="check" /> In use
                    </span>
                  ) : (
                    <button type="button" className="ed-btn is-primary" onClick={() => set(['profile', 'face'], d.id)}>
                      Use this design
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
