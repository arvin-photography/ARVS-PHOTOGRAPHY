import { EditableImage, EditableText } from '../components/Editable';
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

/* GALLERY design: editor pages that look like the Gallery site (calm editorial layout). */

const Head = ({ n, label, children }) => (
  <div className="gx-sec-head">
    <span className="gx-idx">{n}</span>
    <span>{label}</span>
    <span className="gx-rule" />
    {children && <span>{children}</span>}
  </div>
);

export function GalleryHero({ data, set }) {
  const p = data.profile;
  const f = (k) => ({ value: p[k], onChange: (v) => set(['profile', k], v) });
  const frame = usePortraitFrame(p);
  return (
    <div className="ed-site gx">
      <div className="gx-header">
        <span className="gx-brand">
          <EditableText {...f('brandShort')} label="Short studio name (top left)" />
          <small>Photography</small>
        </span>
        <span className="gx-links" aria-hidden="true">
          <span>About</span>
          <span>Work</span>
          <span>Archive</span>
          <span>Contact</span>
        </span>
        <span className="gx-cta" aria-hidden="true">
          Book a shoot
        </span>
      </div>
      <div className="gx-hero">
        <div>
          <EditableText as="p" {...f('role')} label="Role / tagline" className="gx-eyebrow" />
          <h1 className="gx-hero-title">
            <EditableText {...f('greeting')} label="Greeting" /> <em>
              <EditableText {...f('name')} label="Your name" />.
            </em>
          </h1>
          <EditableText as="p" {...f('lede')} label="Intro sentence" multiline className="gx-lede" />
          <div className="gx-btns" aria-hidden="true">
            <span className="gx-btn">See the work</span>
            <span className="gx-btn is-ghost">Get in touch</span>
          </div>
        </div>
        <figure className="gx-portrait" style={{ width: `min(100%, ${Math.round(34 * frame.ratio)}cqw)` }}>
          <EditableImage path={p.portrait} onChange={(v) => set(['profile', 'portrait'], v)} label="portrait" ratio={String(frame.ratio)} large imgStyle={{ objectPosition: frame.position }} onImageLoad={frame.onLoad} />
          <EditableText as="figcaption" {...f('portraitCaption')} label="Portrait caption" />
        </figure>
      </div>
      <ShapePicker frame={frame} set={set} />
    </div>
  );
}

export function GalleryAbout({ data, set, update }) {
  const p = data.profile;
  return (
    <div className="ed-site gx">
      <Head n="01" label="About">
        Est. <EditableText value={p.since} onChange={(v) => set(['profile', 'since'], v)} numeric label="Year you started" />
      </Head>
      <EditableText as="p" value={p.statement} onChange={(v) => set(['profile', 'statement'], v)} label="About statement" multiline className="gx-statement" />
      <div className="gx-about-grid">
        <figure className="gx-about-photo">
          <EditableImage path={p.aboutImage} onChange={(v) => set(['profile', 'aboutImage'], v)} label="About photo" ratio="4 / 5" large />
          <EditableText as="figcaption" value={p.aboutImageAlt} onChange={(v) => set(['profile', 'aboutImageAlt'], v)} label="Photo description (for screen readers)" placeholder="Describe this photo in a few words" />
        </figure>
        <div>
          <StatsEditor data={data} set={set} update={update} className="gx-stats" itemClass="gx-stat" />
          <KitEditor data={data} set={set} update={update} className="gx-kit" />
        </div>
      </div>
    </div>
  );
}

export function GalleryWork({ data, set, update }) {
  const h = useHeadings(data, set);
  const n = (data.projects.projects || []).length;
  return (
    <div className="ed-site gx">
      <Head n="02" label="Selected work">
        {pad(n)} projects
      </Head>
      <h2 className="gx-title">
        <WorksHeading h={h} />
      </h2>
      <ProjectsEditor
        data={data}
        set={set}
        update={update}
        className="gx-works"
        itemClass="gx-work"
        render={({ p, i, f, cover }) => (
          <>
            {cover({ className: 'gx-cover' })}
            <div className="gx-work-info">
              <span className="gx-work-no">{pad(i + 1)}</span>
              <EditableText as="h3" {...f('title')} label="Project title" className="gx-work-title" />
              <p className="gx-work-meta">
                <EditableText {...f('category')} label="Category" /> · <EditableText {...f('location')} label="Location" /> · <EditableText {...f('year')} label="Year" />
              </p>
              <EditableText as="p" {...f('blurb')} label="Short story (shown when opened)" multiline className="gx-work-blurb" placeholder="A sentence or two about this series" />
              <span className="gx-work-cta">View series ({(p.gallery || []).length}) →</span>
            </div>
          </>
        )}
      />
    </div>
  );
}

export function GalleryFilms({ data, set, update }) {
  const h = useHeadings(data, set);
  const n = (data.videos?.videos || []).length;
  return (
    <div className="ed-site gx">
      <Head n="03" label="Films">
        {pad(n)} films
      </Head>
      <h2 className="gx-title">
        <FilmsHeading h={h} />
      </h2>
      <EditableText as="p" value={data.videos?.intro} onChange={(v) => set(['videos', 'intro'], v)} label="Intro text" multiline optional className="gx-intro" placeholder="A sentence about your films (optional)" />
      <FilmsHelp />
      {!n && <Note>No videos yet, so the Films section is hidden on your site. Add one below to show it.</Note>}
      <VideosEditor data={data} set={set} update={update} className="gx-films" itemClass="gx-film" />
    </div>
  );
}

export function GalleryArchive({ data, set, update }) {
  const h = useHeadings(data, set);
  return (
    <div className="ed-site gx">
      <Head n="04" label="Archive">
        {(data.sheet.frames || []).length} frames
      </Head>
      <h2 className="gx-title">
        <SheetHeading h={h} />
      </h2>
      <FramesEditor data={data} set={set} update={update} className="gx-archive" adaptive addRatio="1" />
    </div>
  );
}

export function GalleryServices({ data, set, update }) {
  return (
    <div className="ed-site gx">
      <Head n="05" label="Services">
        What I shoot
      </Head>
      <DisciplinesEditor data={data} set={set} update={update} className="gx-tags" />
      <ServicesEditor data={data} set={set} update={update} className="gx-svcs" itemClass="gx-svc" kicker={(i) => pad(i + 1)} />
    </div>
  );
}

export function GalleryContact({ data, set, update }) {
  const p = data.profile;
  return (
    <div className="ed-site gx">
      <div className="gx-contact">
        <div>
          <Head n="06" label="Contact" />
          <h2 className="gx-title">
            Let’s make something <em>worth framing.</em>
          </h2>
          <p className="gx-avail">
            <i /> <EditableText value={p.availability} onChange={(v) => set(['profile', 'availability'], v)} label="Availability" />
          </p>
          <p className="gx-mail">
            Prefer email? <EditableText value={p.email} onChange={(v) => set(['profile', 'email'], v)} label="Contact email" />
          </p>
          <SocialsEditor data={data} set={set} update={update} className="gx-socials" />
        </div>
        <div className="gx-form" aria-hidden="true">
          <span>Your name</span>
          <span>Email</span>
          <span className="is-wide">Project details</span>
          <em>Visitors fill in this form. Each enquiry is emailed to you.</em>
        </div>
      </div>
      <div className="gx-foot">
        <EditableText value={p.name} onChange={(v) => set(['profile', 'name'], v)} label="Your name" className="gx-foot-name" />
        <span>
          © {new Date().getFullYear()} <EditableText value={p.brand} onChange={(v) => set(['profile', 'brand'], v)} label="Studio name (footer & browser tab)" />
        </span>
      </div>
    </div>
  );
}
