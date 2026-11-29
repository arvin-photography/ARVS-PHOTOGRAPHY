import { EditableImage, EditableText, SmartImg } from '../components/Editable';
import {
  DisciplinesEditor,
  FilmsHeading,
  FilmsHelp,
  FramesEditor,
  KitEditor,
  Note,
  ProjectsEditor,
  ServicesEditor,
  SheetHeading,
  SocialsEditor,
  StatsEditor,
  VideosEditor,
  WorksHeading,
  pad,
  useHeadings,
  usePortraitFrame,
} from './parts';

/* LIGHT TABLE design: editor pages that look like the Light Table site (a desk with
   paper things on it). */

const tilt = (i, spread = 5) => (((((i + 1) * 9301 + 49297) % 233280) / 233280 - 0.5) * 2 * spread).toFixed(2);

// where the prints lie around the note (left %, top %), as on the site
const SPOTS = [
  [3, 6],
  [74, 4],
  [2, 58],
  [76, 56],
  [24, 74],
  [54, 76],
  [22, 2],
  [52, 0],
];

export function LightTableTable({ data, set }) {
  const p = data.profile;
  const f = (k) => ({ value: p[k], onChange: (v) => set(['profile', k], v) });
  const frame = usePortraitFrame(p);
  const covers = (data.projects.projects || []).slice(0, 6);
  const frames = (data.sheet.frames || []).slice(0, 1);
  return (
    <>
      <div className="ed-site lx lx-table">
        {/* your portrait: a print you can replace */}
        <figure className="lx-print is-portrait" style={{ left: `${SPOTS[0][0]}%`, top: `${SPOTS[0][1]}%`, rotate: `${tilt(0, 8)}deg`, '--r': frame.ratio }}>
          <EditableImage path={p.portrait} onChange={(v) => set(['profile', 'portrait'], v)} label="your portrait" ratio={String(frame.ratio)} imgStyle={{ objectPosition: frame.position }} onImageLoad={frame.onLoad} compact />
          <EditableText as="figcaption" value={p.name} onChange={(v) => set(['profile', 'name'], v)} label="Your name (caption on the print)" />
        </figure>
        {/* your project covers and an archive frame (changed in their own tabs) */}
        {[...covers.map((c) => ({ src: c.cover, cap: c.title })), ...frames.map((src) => ({ src, cap: 'frame 12' }))].map((t, i) => (
          <figure className="lx-print is-static" key={i} style={{ left: `${SPOTS[i + 1][0]}%`, top: `${SPOTS[i + 1][1]}%`, rotate: `${tilt(i + 1, 8)}deg` }}>
            <SmartImg path={t.src} />
            <figcaption>{t.cap}</figcaption>
          </figure>
        ))}
        <div className="lx-note lx-paper">
          <span className="lx-tape" />
          <EditableText as="p" {...f('role')} label="Role / tagline" className="lx-note-k" />
          <EditableText as="h1" {...f('brand')} label="Studio name" className="lx-note-title" />
          <EditableText as="p" {...f('lede')} label="Intro sentence" multiline className="lx-note-lede" />
          <p className="lx-note-hint">Drag the prints around · double-click to open · scroll on ↓</p>
        </div>
      </div>
      <Note>Visitors can drag these prints around your table. Your portrait is the first print (hover it to replace it). The others are your project covers and one archive frame: change those in the Print stack and Pinboard tabs.</Note>
    </>
  );
}

export function LightTableNotebook({ data, set, update }) {
  const p = data.profile;
  const f = (k) => ({ value: p[k], onChange: (v) => set(['profile', k], v) });
  return (
    <div className="ed-site lx">
      <div className="lx-notebook lx-paper">
        <div className="lx-page">
          <figure className="lx-taped">
            <span className="lx-tape" />
            <EditableImage path={p.aboutImage} onChange={(v) => set(['profile', 'aboutImage'], v)} label="notebook photo" ratio="4 / 5" />
            <EditableText as="figcaption" value={p.aboutImageAlt} onChange={(v) => set(['profile', 'aboutImageAlt'], v)} label="Photo description (for screen readers)" placeholder="Describe this photo" />
          </figure>
          <StatsEditor data={data} set={set} update={update} className="lx-stickers" itemClass="lx-sticker" />
        </div>
        <div className="lx-page">
          <p className="lx-k">
            About · since <EditableText value={p.since} onChange={(v) => set(['profile', 'since'], v)} numeric label="Year you started" />
          </p>
          <h2 className="lx-h2">
            <EditableText {...f('greeting')} label="Greeting" />{' '}
            <em>
              <EditableText {...f('name')} label="Your name" />.
            </em>
          </h2>
          <EditableText as="p" {...f('statement')} label="About statement (the first words get a highlighter)" multiline className="lx-statement" />
          <KitEditor data={data} set={set} update={update} className="lx-kit" />
        </div>
      </div>
    </div>
  );
}

export function LightTableStack({ data, set, update }) {
  const h = useHeadings(data, set);
  const n = (data.projects.projects || []).length;
  return (
    <div className="ed-site lx">
      <p className="lx-k">Selected work · {pad(n)} prints</p>
      <h2 className="lx-h2">
        <WorksHeading h={h} />
      </h2>
      <Note>On your site the projects lie in a stack; each scroll peels the top print away to reveal the next.</Note>
      <ProjectsEditor
        data={data}
        set={set}
        update={update}
        className="lx-works"
        itemClass="lx-work"
        addLabel="New print"
        render={({ i, f, cover }) => (
          <div className="lx-work-row">
            <div className="lx-work-print lx-paper" style={{ rotate: `${tilt(i, 3)}deg` }}>
              {cover({ className: 'lx-work-cover' })}
              <EditableText as="span" {...f('title')} label="Project title" className="lx-work-cap" />
            </div>
            <div className="lx-work-copy">
              <EditableText as="h3" {...f('title')} label="Project title" />
              <p className="lx-meta">
                <EditableText {...f('category')} label="Category" /> · <EditableText {...f('location')} label="Location" /> · <EditableText {...f('year')} label="Year" />
              </p>
              <EditableText as="p" {...f('blurb')} label="Short story" multiline className="lx-blurb" placeholder="A sentence or two about this series" />
            </div>
          </div>
        )}
      />
    </div>
  );
}

export function LightTableFilms({ data, set, update }) {
  const h = useHeadings(data, set);
  const n = (data.videos?.videos || []).length;
  return (
    <div className="ed-site lx">
      <p className="lx-k">Films</p>
      <h2 className="lx-h2">
        <FilmsHeading h={h} />
      </h2>
      <EditableText as="p" value={data.videos?.intro} onChange={(v) => set(['videos', 'intro'], v)} label="Intro text" multiline optional className="lx-intro" placeholder="A sentence about your films (optional)" />
      <FilmsHelp />
      {!n && <Note>No videos yet, so the Films section is hidden on your site. Add one below to show it.</Note>}
      <VideosEditor data={data} set={set} update={update} className="lx-reels" itemClass="lx-reel lx-paper" />
    </div>
  );
}

export function LightTablePinboard({ data, set, update }) {
  const h = useHeadings(data, set);
  return (
    <div className="ed-site lx">
      <p className="lx-k">Pinboard</p>
      <h2 className="lx-h2">
        <SheetHeading h={h} />
      </h2>
      <div className="lx-board">
        <FramesEditor data={data} set={set} update={update} className="lx-pins" itemClass="lx-pin lx-paper" adaptive addRatio="1" />
      </div>
    </div>
  );
}

export function LightTableCards({ data, set, update }) {
  return (
    <div className="ed-site lx">
      <p className="lx-k">Services</p>
      <h2 className="lx-h2">
        What I <em>shoot.</em>
      </h2>
      <ServicesEditor data={data} set={set} update={update} className="lx-cards" itemClass="lx-card lx-paper" withImage={false} kicker={(i) => `No. ${pad(i + 1)}`} />
      <DisciplinesEditor data={data} set={set} update={update} className="lx-tags" />
      <Note>Each service is an index card; the pricing note is the red stamp. Service photos aren’t used in this design.</Note>
    </div>
  );
}

export function LightTableLetter({ data, set, update }) {
  const p = data.profile;
  return (
    <div className="ed-site lx">
      <div className="lx-letter lx-paper">
        <div className="lx-stamp">
          <EditableText value={p.availability} onChange={(v) => set(['profile', 'availability'], v)} label="Availability (on the stamp)" />
        </div>
        <p className="lx-k">Contact</p>
        <h2 className="lx-h2">
          Write me <em>a letter.</em>
        </h2>
        <p className="lx-letter-sub">
          Tell me about your project, or email <EditableText value={p.email} onChange={(v) => set(['profile', 'email'], v)} label="Contact email" />.
        </p>
        <div className="lx-form" aria-hidden="true">
          <span>Your name</span>
          <span>Email</span>
          <span className="is-wide">Project details</span>
          <em>Visitors fill in this letter. Each one is emailed to you.</em>
        </div>
        <p className="lx-sign">— {p.name}</p>
      </div>
      <div className="lx-foot">
        <EditableText value={p.name} onChange={(v) => set(['profile', 'name'], v)} label="Your name (signature)" className="lx-foot-sign" />
        <SocialsEditor data={data} set={set} update={update} className="lx-socials" />
      </div>
    </div>
  );
}
