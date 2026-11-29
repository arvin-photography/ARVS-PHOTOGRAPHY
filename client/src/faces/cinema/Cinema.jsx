import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { disciplines, profile, projects, services, sheet, sheetHeading, thumb, videos, videosSection, worksHeading } from '../../data/content';
import Lightbox from '../../components/Lightbox/Lightbox';
import Cursor from '../../components/Cursor/Cursor';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle';
import { Viewer } from '../../sections/Films/Films';
import { getLenis, initLenis, reducedMotion } from '../../lib/scroll';
import ContactForm from '../shared/ContactForm';
import { goTo, openSeries, playVideo, posterFallback } from '../shared/media';
import { pad } from '../shared/reveal';
import { useHideOnScroll } from '../shared/header';
import '../shared/shared.css';
import './Cinema.css';

gsap.registerPlugin(ScrollTrigger);

/* CINEMA — the site as a film. A film-leader countdown, a letterboxed title sequence
   over a slideshow of the work, projects as full-screen "scenes" that wipe in as you
   scroll, a "now showing" screen for the films, rolling "dailies" film strips, ticket
   stubs for the services and an end-credits roll. */

const LINKS = [
  ['About', '#c-about'],
  ['Scenes', '#c-scenes'],
  ...(videos.length ? [['Films', '#c-films']] : []),
  ['Dailies', '#c-dailies'],
  ['Contact', '#c-contact'],
];

/* ── film leader: 3 · 2 · 1 with a sweeping hand ── */
function Leader({ onDone }) {
  const root = useRef();
  useLayoutEffect(() => {
    if (reducedMotion()) {
      onDone();
      return undefined;
    }
    const num = root.current.querySelector('.cn-leader-n');
    const sweep = root.current.querySelector('.cn-leader-sweep');
    const tl = gsap.timeline({ onComplete: onDone });
    [3, 2, 1].forEach((n, i) => {
      tl.call(() => (num.textContent = n), null, i * 0.55).fromTo(sweep, { '--a': '0deg' }, { '--a': '360deg', duration: 0.55, ease: 'none' }, i * 0.55);
    });
    tl.to(root.current.querySelector('.cn-leader-flash'), { opacity: 1, duration: 0.08 }, 1.65)
      .to(root.current, { autoAlpha: 0, duration: 0.5, ease: 'power2.out' }, 1.75);
    return () => tl.kill();
  }, [onDone]);
  return (
    <div className="cn-leader cn-dark" ref={root} aria-hidden="true">
      <div className="cn-leader-ring">
        <span className="cn-leader-sweep" />
        <span className="cn-leader-cross" />
        <span className="cn-leader-n">3</span>
      </div>
      <span className="cn-leader-flash" />
    </div>
  );
}

/* ── running timecode HH:MM:SS:FF at 24 fps ── */
function Timecode() {
  const ref = useRef();
  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      if (ref.current) ref.current.textContent = `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(Math.floor(t) % 60)}:${pad(Math.floor(t * 24) % 24)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <span ref={ref}>00:00:00:00</span>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const bar = useRef();
  useHideOnScroll(bar);
  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    goTo(href, getLenis());
  };
  return (
    <header ref={bar} className={`cn-head cn-dark${open ? ' is-open' : ''}`}>
      <a className="cn-brand" href="#top" onClick={(e) => go(e, '#top')}>
        <span className="cn-rec" />
        {profile.brandShort || profile.brand}
      </a>
      <nav className="cn-links" aria-label="Primary">
        {LINKS.map(([label, href], i) => (
          <a key={href} href={href} onClick={(e) => go(e, href)}>
            <sup>{pad(i + 1)}</sup>
            {label}
          </a>
        ))}
      </nav>
      <div className="cn-head-right">
        <ThemeToggle />
        <button type="button" className="cn-burger" aria-expanded={open} aria-controls="cn-menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav id="cn-menu" className="cn-menu" aria-label="Mobile" hidden={!open}>
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={(e) => go(e, href)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

/* ── title sequence: letterboxed slideshow of the work ── */
function Titles() {
  const slides = projects.length ? projects : [{ id: 'p', cover: profile.portrait, title: profile.name, category: '' }];
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return undefined;
    const id = setInterval(() => setAt((i) => (i + 1) % slides.length), 4600);
    return () => clearInterval(id);
  }, [slides.length]);
  const cur = slides[at];
  return (
    <section className="cn-titles" id="top">
      <div className="cn-titles-stage cn-dark">
        {slides.map((p, i) => (
          <div className={`cn-slide${i === at ? ' is-on' : ''}`} key={p.id} style={{ '--kx': `${(i % 3) - 1}%`, '--ky': `${(i % 2) * 2 - 1}%` }}>
            <img src={p.cover} alt="" />
          </div>
        ))}
        <div className="cn-shade" />
        <div className="cn-bar cn-bar-top" />
        <div className="cn-bar cn-bar-bottom" />
        <div className="cn-card">
          <p className="cn-card-kicker">{profile.role}</p>
          <h1 className="cn-card-title">{profile.brand}</h1>
          <p className="cn-card-by">
            shot by <em>{profile.name}</em>
          </p>
        </div>
        <div className="cn-hud cn-hud-tl">
          <span className="cn-rec" /> REC
        </div>
        <div className="cn-hud cn-hud-tr">
          <Timecode />
        </div>
        <div className="cn-hud cn-hud-bl">
          SCENE {pad(at + 1)} — {cur.title}
        </div>
        <div className="cn-hud cn-hud-br">4K · 24 FPS · 1/250</div>
        <div className="cn-scrollcue" aria-hidden="true">
          <span>Scroll to roll film</span>
          <i />
        </div>
      </div>
    </section>
  );
}

export default function Cinema() {
  const root = useRef();
  const [ready, setReady] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [playing, setPlaying] = useState(null);
  const [film, setFilm] = useState(0);
  const onLeaderDone = useCallback(() => setReady(true), []);

  // smooth scroll; held while the leader counts down
  useEffect(() => {
    const lenis = initLenis();
    if (!ready) lenis.stop();
    else lenis.start();
  }, [ready]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);

      // title sequence: the letterbox bars close like curtains as you scroll on
      gsap
        .timeline({ scrollTrigger: { trigger: q('.cn-titles')[0], start: 'top top', end: 'bottom bottom', scrub: true } })
        .to(q('.cn-bar'), { height: '50.5%', ease: 'power1.in' }, 0)
        .to(q('.cn-card'), { scale: 0.82, autoAlpha: 0, ease: 'power1.in' }, 0)
        .to(q('.cn-hud, .cn-scrollcue'), { autoAlpha: 0, duration: 0.3 }, 0);

      // opening credits: each line fades up as it comes in
      ScrollTrigger.batch(q('.cn-credit, .cn-quote, .cn-about-photo'), {
        start: 'top 88%',
        once: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 1.1, ease: 'expo.out' }),
      });
      gsap.fromTo(q('.cn-about-photo img'), { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: q('.cn-about')[0], start: 'top bottom', end: 'bottom top', scrub: true } });

      // scenes: each project wipes in over the last one (sticky stage + scrubbed timeline)
      const scenes = q('.cn-scene');
      if (scenes.length) {
        const counter = q('.cn-scenes-n')[0];
        const bar = q('.cn-scenes-bar i')[0];
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: q('.cn-scenes')[0],
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
            onUpdate(self) {
              // scene i is fully in at time i; the counter flips half way through each wipe
              const i = Math.min(scenes.length - 1, Math.floor(self.progress * tl.duration() + 0.5));
              counter.textContent = pad(i + 1);
              bar.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        scenes.forEach((s, i) => {
          const fg = s.querySelector('.cn-scene-photo');
          const txt = s.querySelectorAll('.cn-scene-copy > *');
          if (i > 0) {
            tl.fromTo(s, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, i - 1);
            tl.to(scenes[i - 1].querySelector('.cn-scene-inner'), { scale: 0.9, autoAlpha: 0.35, duration: 1 }, i - 1);
          }
          tl.fromTo(fg, { scale: 1.12, yPercent: 6 }, { scale: 1, yPercent: 0, duration: 1.2, ease: 'power2.out' }, Math.max(0, i - 0.8));
          tl.fromTo(txt, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.5, ease: 'power3.out' }, Math.max(0, i - 0.45));
        });
        tl.to({}, { duration: 0.6 }); // hold on the last scene
      }

      // films: the screen "switches on"
      gsap.from(q('.cn-screen'), { clipPath: 'inset(49% 0% 49% 0%)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: q('.cn-films')[0] || root.current, start: 'top 70%' } });

      // dailies: two endless film strips, pushed faster by your scroll speed
      const rows = q('.cn-strip-track').map((t, i) => gsap.fromTo(t, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: reducedMotion() ? 160 : 60, ease: 'none', repeat: -1 }));
      ScrollTrigger.create({
        trigger: q('.cn-dailies')[0] || root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate(self) {
          const boost = 1 + Math.min(8, Math.abs(self.getVelocity()) / 250);
          rows.forEach((r) => gsap.to(r, { timeScale: boost, duration: 0.25, overwrite: true, onComplete: () => gsap.to(r, { timeScale: 1, duration: 1.2 }) }));
        },
      });

      // tickets + end credits
      ScrollTrigger.batch(q('.cn-ticket'), {
        start: 'top 90%',
        once: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 60, rotate: -4 }, { autoAlpha: 1, y: 0, rotate: 0, stagger: 0.1, duration: 1, ease: 'expo.out' }),
      });
      gsap.fromTo(q('.cn-roll'), { yPercent: 30 }, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: q('.cn-end')[0], start: 'top bottom', end: 'bottom bottom', scrub: true } });
      gsap.from(q('.cn-contact-title .ln > span'), { yPercent: 120, stagger: 0.1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: q('.cn-contact')[0], start: 'top 75%' } });
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, []);

  const v = videos[film];

  return (
    <div className="face-cinema" ref={root}>
      {!ready && <Leader onDone={onLeaderDone} />}
      <Cursor />
      <Header />

      <main>
        <Titles />

        {/* ── opening credits ── */}
        <section className="cn-about" id="c-about">
          <p className="cn-label">Opening credits</p>
          <blockquote className="cn-quote">“{profile.lede}”</blockquote>
          <div className="cn-about-grid">
            <figure className="cn-about-photo cn-dark" style={{ '--r': profile.portraitRatio }}>
              <img src={profile.portrait} alt={`Portrait of ${profile.name}`} style={{ objectPosition: profile.portraitPosition }} />
              <figcaption>{profile.portraitCaption}</figcaption>
            </figure>
            <dl className="cn-credits">
              <div className="cn-credit">
                <dt>Director of photography</dt>
                <dd>{profile.name}</dd>
              </div>
              <div className="cn-credit">
                <dt>Shooting since</dt>
                <dd>{profile.since}</dd>
              </div>
              {profile.stats.map((s) => (
                <div className="cn-credit" key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>
                    {s.value}
                    {s.suffix}
                  </dd>
                </div>
              ))}
              <div className="cn-credit cn-credit-wide">
                <dt>The story</dt>
                <dd className="cn-statement">{profile.statement}</dd>
              </div>
              {profile.kit.map(([k, val]) => (
                <div className="cn-credit cn-credit-small" key={k}>
                  <dt>{k}</dt>
                  <dd>{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── scenes ── */}
        <section className="cn-scenes cn-dark" id="c-scenes" style={{ height: `${(projects.length + 0.6) * 100}vh` }}>
          <div className="cn-scenes-stage">
            {projects.map((p, i) => (
              <article className="cn-scene" key={p.id} style={{ zIndex: i + 1 }}>
                <div className="cn-scene-inner">
                  <img className="cn-scene-backdrop" src={thumb(p.cover)} alt="" onError={(e) => e.currentTarget.src !== p.cover && (e.currentTarget.src = p.cover)} />
                  <button type="button" className="cn-scene-photo" style={{ '--r': p.coverRatio }} onClick={() => openSeries(setLightbox, p)} data-cursor="View series" aria-label={`Open the series ${p.title}`}>
                    <img src={p.cover} alt={`${p.title}: ${p.category}, ${p.location}`} />
                  </button>
                  <div className="cn-scene-copy">
                    <p className="cn-scene-k">Scene {pad(i + 1)}</p>
                    <h3 className="cn-scene-title">{p.title}</h3>
                    <p className="cn-scene-meta">
                      {p.category} · {p.location} · {p.year}
                    </p>
                    {p.blurb && <p className="cn-scene-blurb">{p.blurb}</p>}
                    <button type="button" className="cn-scene-cta" onClick={() => openSeries(setLightbox, p)}>
                      Watch the series ({p.gallery.length}) →
                    </button>
                  </div>
                </div>
              </article>
            ))}
            <div className="cn-scenes-hud">
              <span>
                {worksHeading.line1} {worksHeading.start} <em>{worksHeading.accent}</em> {worksHeading.end}
              </span>
              <span className="cn-scenes-count">
                <b className="cn-scenes-n">01</b> / {pad(projects.length)}
              </span>
              <span className="cn-scenes-bar">
                <i />
              </span>
            </div>
          </div>
        </section>

        {/* ── now showing ── */}
        {videos.length > 0 && (
          <section className="cn-films" id="c-films">
            <p className="cn-label">Now showing</p>
            <h2 className="cn-h2">
              {videosSection.heading.line1} <em>{videosSection.heading.accent}</em>
            </h2>
            <div className="cn-films-grid">
              <div className="cn-screen-wrap">
                {v.poster && <img className="cn-ambient" src={v.poster} alt="" aria-hidden="true" onError={posterFallback(v)} />}
                <button type="button" className={`cn-screen cn-dark${v.link ? '' : ' is-soon'}`} onClick={() => playVideo(v, setPlaying)} disabled={!v.link} data-cursor="Play">
                  {v.poster && <img src={v.poster} alt="" onError={posterFallback(v)} />}
                  <span className="cn-play" aria-hidden="true">
                    ▶
                  </span>
                  <span className="cn-screen-tag">{v.link ? (v.embed ? `Plays here · ${v.source}` : `${v.source} ↗`) : 'Coming soon'}</span>
                </button>
              </div>
              <ol className="cn-programme">
                {videos.map((x, i) => (
                  <li key={`${i}-${x.title}`}>
                    <button
                      type="button"
                      className={i === film ? 'is-on' : ''}
                      onClick={() => (i === film ? playVideo(x, setPlaying) : setFilm(i))}
                      onMouseEnter={() => setFilm(i)}
                      aria-label={`${x.title}${i === film ? ' (selected, press to play)' : ''}`}
                    >
                      <span className="cn-prog-n">{pad(i + 1)}</span>
                      <span className="cn-prog-title">{x.title}</span>
                      <span className="cn-prog-meta">{[x.meta, x.duration].filter(Boolean).join(' · ')}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            {videosSection.intro && <p className="cn-films-intro">{videosSection.intro}</p>}
          </section>
        )}

        {/* ── dailies ── */}
        <section className="cn-dailies" id="c-dailies">
          <p className="cn-label">Dailies</p>
          <h2 className="cn-h2">
            {sheetHeading.line1} <em>{sheetHeading.accent}</em>
          </h2>
          {[sheet.filter((_, i) => i % 2 === 0), sheet.filter((_, i) => i % 2 === 1)].map((row, r) => (
            <div className="cn-strip cn-dark" key={r}>
              <div className="cn-strip-track">
                {[...row, ...row].map((f, i) => (
                  <button
                    type="button"
                    className="cn-strip-frame"
                    key={`${f.n}-${i}`}
                    onClick={() => setLightbox({ title: `Dailies — frame ${f.n}`, images: sheet.map((s) => s.src), index: sheet.indexOf(f) })}
                    tabIndex={i < row.length ? 0 : -1}
                    aria-hidden={i >= row.length || undefined}
                    aria-label={`Open frame ${f.n}`}
                    data-cursor="View"
                  >
                    <img src={f.thumb} alt="" loading="lazy" onError={(e) => e.currentTarget.src !== f.src && (e.currentTarget.src = f.src)} />
                    <span>{f.n}A</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* ── programme (services) ── */}
        <section className="cn-tickets-wrap" id="c-services">
          <p className="cn-label">Programme</p>
          <h2 className="cn-h2">
            Commissions, <em>now booking.</em>
          </h2>
          <p className="cn-genres">{disciplines.join(' · ')}</p>
          <div className="cn-tickets">
            {services.map((s, i) => (
              <article className="cn-ticket" key={s.title}>
                <div className="cn-ticket-main">
                  <span className="cn-ticket-k">Admit one · No. {pad(i + 1)}</span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
                <div className="cn-ticket-stub">
                  <span>{s.meta}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── contact ── */}
        <section className="cn-contact" id="c-contact">
          <div>
            <p className="cn-label">Book a screening</p>
            <h2 className="cn-contact-title">
              <span className="ln">
                <span>Your story,</span>
              </span>
              <span className="ln">
                <span>
                  <em>on screen.</em>
                </span>
              </span>
            </h2>
            <p className="cn-avail">
              <i /> {profile.availability}
            </p>
            <p className="cn-mail">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          </div>
          <div className="cn-form">
            <ContactForm idPrefix="c" sendLabel="Send enquiry" />
          </div>
        </section>

        {/* ── end credits ── */}
        <section className="cn-end cn-dark">
          <div className="cn-roll">
            <p>Photography</p>
            <h3>{profile.name}</h3>
            <p>Studio</p>
            <h3>{profile.brand}</h3>
            <p>Find me</p>
            <ul>
              {profile.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
            <p>No frames were harmed in the making of this website.</p>
            <h2 className="cn-the-end">The end.</h2>
            <button type="button" className="cn-rewind" onClick={() => goTo('#top', getLenis())}>
              ↺ Rewind
            </button>
            <small>
              © {new Date().getFullYear()} {profile.brand}
            </small>
          </div>
        </section>
      </main>

      {lightbox && <Lightbox data={lightbox} onClose={() => setLightbox(null)} />}
      {playing && <Viewer video={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}
