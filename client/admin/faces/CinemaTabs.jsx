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
  ShapePicker,
  SocialsEditor,
  StatsEditor,
  VideosEditor,
  WorksHeading,
  pad,
  useHeadings,
  usePortraitFrame,
} from './parts';

/* CINEMA design: editor pages that look like the Cinema site (always dark, film-like). */

export function CinemaTitles({ data, set }) {
  const p = data.profile;
  const f = (k) => ({ value: p[k], onChange: (v) => set(['profile', k], v) });
  const projects = data.projects.projects || [];
  const still = projects[0]?.cover || p.portrait;
  return (
    <>
      <div className="ed-site cx cx-titles">
        <div className="cx-still">{still && <SmartImg path={still} large />}</div>
        <div className="cx-bar is-top" />
        <div className="cx-bar is-bottom" />
        <span className="cx-hud is-tl">
          <i className="cx-rec" /> REC
        </span>
        <span className="cx-hud is-tr">00:00:12:08</span>
        <span className="cx-hud is-bl">SCENE 01 — {projects[0]?.title || 'Your work'}</span>
        <span className="cx-hud is-br">4K · 24 FPS · 1/250</span>
        <div className="cx-card">
          <EditableText as="p" {...f('role')} label="Role / tagline" className="cx-kicker" />
          <EditableText as="h1" {...f('brand')} label="Studio name (the film title)" className="cx-title" />
          <p className="cx-by">
            shot by{' '}
            <em>
              <EditableText {...f('name')} label="Your name" />
            </em>
          </p>
        </div>
      </div>
      <Note>Behind the title, your site plays a slideshow of all your project covers (change them in the Scenes tab). It opens with a 3 · 2 · 1 film countdown.</Note>
    </>
  );
}

export function CinemaCredits({ data, set, update }) {
  const p = data.profile;
  const f = (k) => ({ value: p[k], onChange: (v) => set(['profile', k], v) });
  const frame = usePortraitFrame(p);
  return (
    <div className="ed-site cx cx-credits">
      <p className="cx-label">Opening credits</p>
      <p className="cx-quote">
        “<EditableText {...f('lede')} label="Intro sentence (the quote)" multiline />”
      </p>
      <div className="cx-credits-grid">
        <div>
          <figure className="cx-portrait" style={{ width: `min(100%, ${Math.round(30 * frame.ratio)}cqw)` }}>
            <EditableImage path={p.portrait} onChange={(v) => set(['profile', 'portrait'], v)} label="portrait" ratio={String(frame.ratio)} large imgStyle={{ objectPosition: frame.position }} onImageLoad={frame.onLoad} />
            <EditableText as="figcaption" {...f('portraitCaption')} label="Portrait caption" />
          </figure>
          <ShapePicker frame={frame} set={set} />
        </div>
        <div className="cx-credit-list">
          <div className="cx-credit">
            <span>Director of photography</span>
            <EditableText as="strong" {...f('name')} label="Your name" />
          </div>
          <div className="cx-credit">
            <span>Shooting since</span>
            <EditableText as="strong" value={p.since} onChange={(v) => set(['profile', 'since'], v)} numeric label="Year you started" />
          </div>
          <StatsEditor data={data} set={set} update={update} className="cx-stats" itemClass="cx-credit" labelFirst />
          <div className="cx-credit is-wide">
            <span>The story</span>
            <EditableText as="p" {...f('statement')} label="About statement" multiline className="cx-statement" />
          </div>
          <KitEditor data={data} set={set} update={update} className="cx-kit" />
        </div>
      </div>
      <Note>The greeting (“Hi, I’m”) and the About photo aren’t used in the Cinema design.</Note>
    </div>
  );
}

export function CinemaScenes({ data, set, update }) {
  const h = useHeadings(data, set);
  const n = (data.projects.projects || []).length;
  return (
    <div className="ed-site cx">
      <p className="cx-label">Scenes</p>
      <h2 className="cx-h2">
        <WorksHeading h={h} />
      </h2>
      <Note>Each project plays as a full-screen scene that wipes in over the last one as visitors scroll. {pad(n)} scenes.</Note>
      <ProjectsEditor
        data={data}
        set={set}
        update={update}
        className="cx-scenes"
        itemClass="cx-scene"
        addLabel="New scene"
        render={({ p, i, f, cover }) => (
          <div className="cx-scene-inner">
            {p.cover && (
              <div className="cx-scene-bg">
                <SmartImg path={p.cover} />
              </div>
            )}
            <div className="cx-scene-copy">
              <p className="cx-scene-k">Scene {pad(i + 1)}</p>
              <EditableText as="h3" {...f('title')} label="Project title" className="cx-scene-title" />
              <p className="cx-scene-meta">
                <EditableText {...f('category')} label="Category" /> · <EditableText {...f('location')} label="Location" /> · <EditableText {...f('year')} label="Year" />
              </p>
              <EditableText as="p" {...f('blurb')} label="Short story" multiline className="cx-scene-blurb" placeholder="A sentence or two about this series" />
              <span className="cx-scene-cta">Watch the series ({(p.gallery || []).length}) →</span>
            </div>
            {cover({ className: 'cx-scene-photo' })}
          </div>
        )}
      />
    </div>
  );
}

export function CinemaFilms({ data, set, update }) {
  const h = useHeadings(data, set);
  const n = (data.videos?.videos || []).length;
  return (
    <div className="ed-site cx">
      <p className="cx-label">Now showing</p>
      <h2 className="cx-h2">
        <FilmsHeading h={h} />
      </h2>
      <EditableText as="p" value={data.videos?.intro} onChange={(v) => set(['videos', 'intro'], v)} label="Intro text" multiline optional className="cx-intro" placeholder="A sentence about your films (optional)" />
      <FilmsHelp />
      {!n && <Note>No videos yet, so “Now showing” is hidden on your site. Add one below to show it.</Note>}
      <VideosEditor data={data} set={set} update={update} className="cx-films" itemClass="cx-film" extra={(i) => <span className="cx-film-n">{pad(i + 1)}</span>} />
    </div>
  );
}

export function CinemaDailies({ data, set, update }) {
  const h = useHeadings(data, set);
  return (
    <div className="ed-site cx">
      <p className="cx-label">Dailies</p>
      <h2 className="cx-h2">
        <SheetHeading h={h} />
      </h2>
      <Note>On your site these frames roll by in two endless film strips that speed up as visitors scroll.</Note>
      <div className="cx-strip">
        <FramesEditor data={data} set={set} update={update} className="cx-frames" itemClass="cx-frame" />
      </div>
    </div>
  );
}

export function CinemaProgramme({ data, set, update }) {
  return (
    <div className="ed-site cx">
      <p className="cx-label">Programme</p>
      <h2 className="cx-h2">
        Commissions, <em>now booking.</em>
      </h2>
      <DisciplinesEditor data={data} set={set} update={update} className="cx-genres" />
      <ServicesEditor data={data} set={set} update={update} className="cx-tickets" itemClass="cx-ticket" withImage={false} kicker={(i) => `Admit one · No. ${pad(i + 1)}`} />
      <Note>Each service is printed as a cinema ticket; the pricing note sits on the stub. Service photos aren’t used in this design.</Note>
    </div>
  );
}

export function CinemaContact({ data, set, update }) {
  const p = data.profile;
  return (
    <div className="ed-site cx">
      <div className="cx-contact">
        <div>
          <p className="cx-label">Book a screening</p>
          <h2 className="cx-h2">
            Your story,
            <br />
            <em>on screen.</em>
          </h2>
          <p className="cx-avail">
            <i /> <EditableText value={p.availability} onChange={(v) => set(['profile', 'availability'], v)} label="Availability" />
          </p>
          <p className="cx-mail">
            <EditableText value={p.email} onChange={(v) => set(['profile', 'email'], v)} label="Contact email" />
          </p>
        </div>
        <div className="cx-form" aria-hidden="true">
          <span>Your name</span>
          <span>Email</span>
          <span className="is-wide">Project details</span>
          <em>Visitors fill in this form. Each enquiry is emailed to you.</em>
        </div>
      </div>
      <div className="cx-end">
        <span>Photography</span>
        <EditableText as="strong" value={p.name} onChange={(v) => set(['profile', 'name'], v)} label="Your name" />
        <span>Studio</span>
        <EditableText as="strong" value={p.brand} onChange={(v) => set(['profile', 'brand'], v)} label="Studio name" />
        <span>Find me</span>
        <SocialsEditor data={data} set={set} update={update} className="cx-socials" />
        <p className="cx-the-end">The end.</p>
      </div>
    </div>
  );
}
