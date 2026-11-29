import { useEffect, useRef, useState } from 'react';
import { disciplines, profile, projects, services, sheet, sheetHeading, thumb, videos, videosSection, worksHeading } from '../../data/content';
import Lightbox from '../../components/Lightbox/Lightbox';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle';
import { Viewer } from '../../sections/Films/Films';
import ContactForm from '../shared/ContactForm';
import { goTo, openSeries, playVideo, posterFallback } from '../shared/media';
import { pad, useReveal } from '../shared/reveal';
import '../shared/shared.css';
import './Gallery.css';

/* GALLERY — the simple design. A calm, editorial white-cube gallery: no 3D, no preloader,
   native scrolling, and only gentle fade/slide-ins as things come into view. */

const LINKS = [
  ['About', '#g-about'],
  ['Work', '#g-work'],
  ...(videos.length ? [['Films', '#g-films']] : []),
  ['Archive', '#g-archive'],
  ['Contact', '#g-contact'],
];

function Header() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 20);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    goTo(href);
  };
  return (
    <header className={`g-head${solid ? ' is-solid' : ''}${open ? ' is-open' : ''}`}>
      <a className="g-brand" href="#top" onClick={(e) => go(e, '#top')}>
        {profile.brandShort || profile.brand}
        <small>Photography</small>
      </a>
      <nav className="g-links" aria-label="Primary">
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={(e) => go(e, href)}>
            {label}
          </a>
        ))}
      </nav>
      <div className="g-head-right">
        <ThemeToggle />
        <a className="g-btn g-btn-small" href="#g-contact" onClick={(e) => go(e, '#g-contact')}>
          Book a shoot
        </a>
        <button type="button" className="g-burger" aria-expanded={open} aria-controls="g-mobile" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav id="g-mobile" className="g-mobile" aria-label="Mobile" hidden={!open}>
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={(e) => go(e, href)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default function Gallery() {
  const root = useRef();
  const [lightbox, setLightbox] = useState(null);
  const [playing, setPlaying] = useState(null);
  useReveal(root);

  return (
    <div className="face-gallery" ref={root} id="top">
      <Header />

      <main>
        {/* ── hero ── */}
        <section className="g-hero g-wrap">
          <div className="g-hero-copy">
            <p className="g-eyebrow" data-reveal>
              {profile.role}
            </p>
            <h1 className="g-hero-title" data-reveal style={{ '--d': '80ms' }}>
              {profile.greeting} <em>{profile.name}.</em>
            </h1>
            <p className="g-hero-lede" data-reveal style={{ '--d': '160ms' }}>
              {profile.lede}
            </p>
            <div className="g-hero-ctas" data-reveal style={{ '--d': '240ms' }}>
              <a className="g-btn" href="#g-work" onClick={(e) => (e.preventDefault(), goTo('#g-work'))}>
                See the work
              </a>
              <a className="g-btn g-btn-ghost" href="#g-contact" onClick={(e) => (e.preventDefault(), goTo('#g-contact'))}>
                Get in touch
              </a>
            </div>
          </div>
          <figure className="g-hero-photo" data-reveal style={{ '--d': '120ms', '--r': profile.portraitRatio }}>
            <img src={profile.portrait} alt={`Portrait of ${profile.name}`} style={{ objectPosition: profile.portraitPosition }} />
            <figcaption>{profile.portraitCaption}</figcaption>
          </figure>
        </section>

        {/* ── about ── */}
        <section className="g-section g-wrap" id="g-about">
          <SectionHead n="01" label="About" right={`Est. ${profile.since}`} />
          <p className="g-statement" data-reveal>
            {profile.statement}
          </p>
          <div className="g-about-grid">
            <figure className="g-about-photo" data-reveal>
              <img src={profile.aboutImage} alt={profile.aboutImageAlt || ''} loading="lazy" />
            </figure>
            <div>
              <div className="g-stats">
                {profile.stats.map((s, i) => (
                  <div className="g-stat" key={s.label} data-reveal style={{ '--d': `${i * 70}ms` }}>
                    <strong>
                      {s.value}
                      {s.suffix}
                    </strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
              <dl className="g-kit" data-reveal>
                {profile.kit.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ── work ── */}
        <section className="g-section g-wrap" id="g-work">
          <SectionHead n="02" label="Selected work" right={`${pad(projects.length)} projects`} />
          <h2 className="g-title" data-reveal>
            {worksHeading.line1} {worksHeading.start} <em>{worksHeading.accent}</em> {worksHeading.end}
          </h2>
          {/* two columns filled alternately: reads 01 | 02, 03 | 04 … and each photo keeps its shape */}
          <div className="g-works">
            {[0, 1].map((col) => (
              <div className="g-works-col" key={col}>
                {projects.map((p, i) =>
                  i % 2 === col ? (
                    <button type="button" className="g-work" key={p.id} onClick={() => openSeries(setLightbox, p)} data-reveal style={{ '--d': `${col * 90}ms`, order: i }}>
                      <span className="g-work-img" style={{ '--r': p.coverRatio }}>
                        <img src={p.cover} alt="" loading="lazy" />
                      </span>
                      <span className="g-work-info">
                        <span className="g-work-no">{pad(i + 1)}</span>
                        <span className="g-work-title">{p.title}</span>
                        <span className="g-work-meta">
                          {p.category} · {p.location} · {p.year}
                        </span>
                        <span className="g-work-cta">View series ({p.gallery.length}) →</span>
                      </span>
                    </button>
                  ) : null
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── films ── */}
        {videos.length > 0 && (
          <section className="g-section g-wrap" id="g-films">
            <SectionHead n="03" label="Films" right={`${pad(videos.length)} ${videos.length === 1 ? 'film' : 'films'}`} />
            <h2 className="g-title" data-reveal>
              {videosSection.heading.line1} <em>{videosSection.heading.accent}</em>
            </h2>
            {videosSection.intro && (
              <p className="g-intro" data-reveal>
                {videosSection.intro}
              </p>
            )}
            <div className="g-films">
              {videos.map((v, i) => (
                <button type="button" className={`g-film${v.link ? '' : ' is-soon'}`} key={`${i}-${v.title}`} onClick={() => playVideo(v, setPlaying)} disabled={!v.link} data-reveal style={{ '--d': `${(i % 2) * 90}ms` }}>
                  <span className="g-film-screen">
                    {v.poster && <img src={v.poster} alt="" loading="lazy" onError={posterFallback(v)} />}
                    <span className="g-film-play" aria-hidden="true">
                      ▶
                    </span>
                    <span className="g-film-tag">{v.link ? (v.embed ? v.source : `${v.source} ↗`) : 'Coming soon'}</span>
                  </span>
                  <span className="g-film-title">{v.title}</span>
                  <span className="g-film-meta">
                    {[v.meta, v.duration].filter(Boolean).join(' · ')}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ── archive ── */}
        <section className="g-section g-wrap" id="g-archive">
          <SectionHead n={videos.length ? '04' : '03'} label="Archive" right={`${sheet.length} frames`} />
          <h2 className="g-title" data-reveal>
            {sheetHeading.line1} <em>{sheetHeading.accent}</em>
          </h2>
          <div className="g-archive">
            {sheet.map((f, i) => (
              <button
                type="button"
                className="g-frame"
                key={f.n}
                onClick={() => setLightbox({ title: `Archive — frame ${f.n}`, images: sheet.map((s) => s.src), index: i })}
                data-reveal
                style={{ '--d': `${(i % 4) * 60}ms` }}
                aria-label={`Open frame ${f.n}`}
              >
                <img src={f.thumb} alt="" loading="lazy" onError={(e) => e.currentTarget.src !== f.src && (e.currentTarget.src = f.src)} />
              </button>
            ))}
          </div>
        </section>

        {/* ── services ── */}
        <section className="g-section g-wrap" id="g-services">
          <SectionHead n={videos.length ? '05' : '04'} label="Services" right="What I shoot" />
          <ul className="g-disciplines" data-reveal>
            {disciplines.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <ol className="g-services">
            {services.map((s, i) => (
              <li key={s.title} data-reveal style={{ '--d': `${i * 60}ms` }}>
                <span className="g-svc-no">{pad(i + 1)}</span>
                <span className="g-svc-img">{s.image && <img src={thumb(s.image)} alt="" loading="lazy" onError={(e) => e.currentTarget.src !== s.image && (e.currentTarget.src = s.image)} />}</span>
                <span className="g-svc-title">{s.title}</span>
                <span className="g-svc-desc">{s.desc}</span>
                <span className="g-svc-meta">{s.meta}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ── contact ── */}
        <section className="g-section g-wrap g-contact" id="g-contact">
          <div className="g-contact-copy" data-reveal>
            <SectionHead n={videos.length ? '06' : '05'} label="Contact" />
            <h2 className="g-title">
              Let’s make something <em>worth framing.</em>
            </h2>
            <p className="g-avail">
              <i /> {profile.availability}
            </p>
            <p className="g-mail">
              Prefer email? <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
            <ul className="g-socials">
              {profile.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="g-card" data-reveal style={{ '--d': '120ms' }}>
            <ContactForm idPrefix="g" />
          </div>
        </section>
      </main>

      <footer className="g-foot g-wrap">
        <span className="g-foot-name">{profile.name}.</span>
        <span>
          © {new Date().getFullYear()} {profile.brand}
        </span>
        <button type="button" onClick={() => goTo('#top')}>
          Back to top ↑
        </button>
      </footer>

      {lightbox && <Lightbox data={lightbox} onClose={() => setLightbox(null)} />}
      {playing && <Viewer video={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}

function SectionHead({ n, label, right }) {
  return (
    <div className="g-sec-head" data-reveal>
      <span className="g-idx">{n}</span>
      <span>{label}</span>
      <span className="g-rule" />
      {right && <span>{right}</span>}
    </div>
  );
}
