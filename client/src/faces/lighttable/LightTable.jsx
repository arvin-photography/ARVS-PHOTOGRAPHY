import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { disciplines, profile, projects, services, sheet, sheetHeading, videos, videosSection, worksHeading } from '../../data/content';
import Lightbox from '../../components/Lightbox/Lightbox';
import Cursor from '../../components/Cursor/Cursor';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle';
import { Viewer } from '../../sections/Films/Films';
import { getLenis, initLenis, reducedMotion } from '../../lib/scroll';
import { isTouch } from '../../lib/support';
import ContactForm from '../shared/ContactForm';
import { goTo, openSeries, playVideo, posterFallback } from '../shared/media';
import { pad } from '../shared/reveal';
import { useHideOnScroll } from '../shared/header';
import '../shared/shared.css';
import './LightTable.css';

gsap.registerPlugin(ScrollTrigger, Draggable);

/* LIGHT TABLE — a photographer's desk. Prints scattered on a table that visitors can
   pick up and drag around (they fly apart as you scroll on), a notebook for the about,
   the projects as a stack of prints that peel off one by one, a pinboard archive,
   index-card services and a letter for the contact form. Paper objects stay paper-
   coloured in both themes; the table follows the theme. */

const LINKS = [
  ['About', '#lt-about'],
  ['Work', '#lt-work'],
  ...(videos.length ? [['Films', '#lt-films']] : []),
  ['Pinboard', '#lt-board'],
  ['Contact', '#lt-contact'],
];

// stable "random" per index, so prints always land the same way
const jitter = (i, spread, salt = 0) => ((((i + 1) * 9301 + 49297 + salt * 233) % 233280) / 233280 - 0.5) * 2 * spread;

// where the prints lie on the table (left %, top %), around the note in the middle
const SPOTS = [
  [6, 14],
  [74, 10],
  [3, 56],
  [78, 54],
  [26, 70],
  [56, 72],
  [20, 6],
  [56, 4],
  [88, 32],
];

/* ── a polaroid developing while the site loads ── */
function Developing({ onDone }) {
  const root = useRef();
  useLayoutEffect(() => {
    if (reducedMotion()) {
      onDone();
      return undefined;
    }
    const tl = gsap
      .timeline({ onComplete: onDone })
      .fromTo(root.current.querySelector('.lt-dev-print'), { y: 60, rotate: -8, autoAlpha: 0 }, { y: 0, rotate: -3, autoAlpha: 1, duration: 0.7, ease: 'expo.out' })
      .fromTo(root.current.querySelector('.lt-dev-img'), { filter: 'grayscale(1) brightness(1.9) contrast(0.35)' }, { filter: 'grayscale(0) brightness(1) contrast(1)', duration: 1.5, ease: 'power1.inOut' }, 0.3)
      .to(root.current.querySelector('.lt-dev-print'), { y: -40, rotate: 4, scale: 0.9, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 2.0)
      .to(root.current, { autoAlpha: 0, duration: 0.45 }, 2.3);
    return () => tl.kill();
  }, [onDone]);
  return (
    <div className="lt-dev" ref={root} aria-hidden="true">
      <div className="lt-dev-print lt-paper">
        <img className="lt-dev-img" src={profile.portrait} alt="" style={{ objectPosition: profile.portraitPosition }} />
        <span>developing…</span>
      </div>
    </div>
  );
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
    <header ref={bar} className={`lt-head${open ? ' is-open' : ''}`}>
      <a className="lt-brand" href="#top" onClick={(e) => go(e, '#top')}>
        {profile.brand}
      </a>
      <nav className="lt-links" aria-label="Primary">
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={(e) => go(e, href)}>
            {label}
          </a>
        ))}
      </nav>
      <div className="lt-head-right">
        <ThemeToggle />
        <a className="lt-cta" href="#lt-contact" onClick={(e) => go(e, '#lt-contact')}>
          Book a shoot
        </a>
        <button type="button" className="lt-burger" aria-expanded={open} aria-controls="lt-menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav id="lt-menu" className="lt-menu" aria-label="Mobile" hidden={!open}>
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={(e) => go(e, href)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default function LightTable() {
  const root = useRef();
  const [ready, setReady] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [playing, setPlaying] = useState(null);
  const [current, setCurrent] = useState(0);
  const onDeveloped = useCallback(() => setReady(true), []);

  // the prints on the table: the portrait, then the project covers, then a few frames
  const table = [
    { src: profile.portrait, r: profile.portraitRatio, cap: profile.name, pos: profile.portraitPosition, big: true },
    ...projects.slice(0, 6).map((p) => ({ src: p.cover, r: p.coverRatio, cap: p.title, project: p })),
    ...sheet.slice(0, 2).map((f) => ({ src: f.thumb, full: f.src, r: 1.5, cap: `frame ${f.n}` })),
  ].slice(0, SPOTS.length);

  useEffect(() => {
    const lenis = initLenis();
    if (!ready) lenis.stop();
    else lenis.start();
  }, [ready]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);

      // prints fly apart as the table scrolls away
      q('.lt-scatter').forEach((el, i) => {
        const left = parseFloat(el.style.left) - 45;
        const top = parseFloat(el.style.top) - 40;
        gsap.to(el, {
          x: () => (left / 50) * window.innerWidth * 0.6,
          y: () => (top / 50) * window.innerHeight * 0.5 - window.innerHeight * 0.15,
          rotation: jitter(i, 40, 3),
          ease: 'none',
          scrollTrigger: { trigger: q('.lt-hero')[0], start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
        });
      });
      gsap.to(q('.lt-note'), { y: () => -window.innerHeight * 0.25, rotation: -6, ease: 'none', scrollTrigger: { trigger: q('.lt-hero')[0], start: 'top top', end: 'bottom top', scrub: true } });

      // mouse parallax: prints shift by their depth
      const movers = q('.lt-parallax').map((el) => ({ x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3' }), d: +el.dataset.depth }));
      const onMove = (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => {
          m.x(nx * m.d * 40);
          m.y(ny * m.d * 30);
        });
      };
      if (!isTouch) window.addEventListener('pointermove', onMove, { passive: true });

      // pick the prints up and move them (mouse / pen; on phones a tap brings one to the top)
      let z = 10;
      if (!isTouch) {
        Draggable.create(q('.lt-print'), {
          type: 'x,y',
          bounds: q('.lt-hero')[0],
          onPress() {
            this.target.closest('.lt-scatter').style.zIndex = ++z;
            gsap.to(this.target, { scale: 1.06, rotation: 0, boxShadow: '0 40px 60px -20px rgba(0,0,0,0.55)', duration: 0.25 });
          },
          onRelease() {
            gsap.to(this.target, { scale: 1, rotation: jitter(z, 6), boxShadow: '0 18px 30px -18px rgba(0,0,0,0.45)', duration: 0.5, ease: 'back.out(2)' });
          },
        });
      }

      // notebook stickers pop on, highlighter sweeps
      ScrollTrigger.batch(q('.lt-sticker'), {
        start: 'top 88%',
        once: true,
        onEnter: (els) => gsap.fromTo(els, { scale: 1.6, autoAlpha: 0, rotation: (i) => jitter(i, 30) }, { scale: 1, autoAlpha: 1, rotation: (i) => jitter(i, 8), stagger: 0.1, duration: 0.7, ease: 'back.out(2.2)' }),
      });
      ScrollTrigger.create({ trigger: q('.lt-notebook')[0], start: 'top 70%', once: true, onEnter: () => q('.lt-notebook')[0].classList.add('is-in') });
      gsap.from(q('.lt-notebook'), { y: 80, rotation: -3, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: q('.lt-notebook')[0], start: 'top 85%' } });

      // the stack of prints: each scroll step peels the top print away
      const stack = q('.lt-stack-print');
      if (stack.length) {
        stack.forEach((p, i) => gsap.set(p, { rotation: jitter(i, 7, 2), scale: i ? 0.96 : 1 }));
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: q('.lt-stack')[0],
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
            onUpdate: (self) => setCurrent(Math.min(stack.length - 1, Math.floor(self.progress * tl.duration() + 0.35))),
          },
        });
        stack.forEach((p, i) => {
          if (i === stack.length - 1) return;
          tl.to(p, { x: () => jitter(i, 1, 7) * window.innerWidth * 0.35, y: () => -window.innerHeight * 1.15, rotation: jitter(i, 40, 5), ease: 'power2.in', duration: 1 }, i);
          tl.to(stack[i + 1], { rotation: 0, scale: 1, duration: 0.6, ease: 'power2.out' }, i + 0.4);
        });
        tl.to({}, { duration: 0.5 });
      }

      // pinboard: prints get pinned on, one after another
      ScrollTrigger.batch(q('.lt-pin'), {
        start: 'top 92%',
        once: true,
        onEnter: (els) => gsap.fromTo(els, { scale: 1.25, autoAlpha: 0, y: -30 }, { scale: 1, autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.7, ease: 'back.out(1.6)' }),
      });
      ScrollTrigger.batch(q('.lt-card, .lt-reel'), {
        start: 'top 90%',
        once: true,
        onEnter: (els) => gsap.fromTo(els, { y: 70, autoAlpha: 0, rotation: (i) => jitter(i, 6) }, { y: 0, autoAlpha: 1, stagger: 0.09, duration: 0.9, ease: 'expo.out' }),
      });
      gsap.from(q('.lt-letter'), { y: 120, rotation: 4, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: q('.lt-letter')[0], start: 'top 88%' } });

      return () => window.removeEventListener('pointermove', onMove);
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, []);

  // films: the card tilts towards the pointer
  const tilt = (e) => {
    if (isTouch) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
    e.currentTarget.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 12}deg`);
  };
  const untilt = (e) => {
    e.currentTarget.style.setProperty('--ry', '0deg');
    e.currentTarget.style.setProperty('--rx', '0deg');
  };

  const statementWords = profile.statement.split(' ');
  const cut = Math.min(12, Math.ceil(statementWords.length / 3));

  return (
    <div className="face-lighttable" ref={root}>
      {!ready && <Developing onDone={onDeveloped} />}
      <Cursor />
      <Header />

      <main>
        {/* ── the table ── */}
        <section className="lt-hero" id="top">
          {table.map((t, i) => (
            <div className="lt-scatter" key={`${i}-${t.src}`} style={{ left: `${SPOTS[i][0]}%`, top: `${SPOTS[i][1]}%`, zIndex: i + 1 }}>
              <div className="lt-parallax" data-depth={0.6 + (i % 3) * 0.4}>
                <figure
                  className={`lt-print lt-paper${t.big ? ' is-big' : ''}`}
                  style={{ '--r': t.r, rotate: `${jitter(i, 9)}deg` }}
                  data-cursor={isTouch ? undefined : 'Drag'}
                  onDoubleClick={() => (t.project ? openSeries(setLightbox, t.project) : setLightbox({ title: t.cap, images: [t.full || t.src], index: 0 }))}
                >
                  <img src={t.src} alt="" draggable={false} style={t.pos ? { objectPosition: t.pos } : undefined} />
                  <figcaption>{t.cap}</figcaption>
                </figure>
              </div>
            </div>
          ))}
          <div className="lt-note lt-paper">
            <span className="lt-tape" />
            <p className="lt-note-k">{profile.role}</p>
            <h1 className="lt-note-title">{profile.brand}</h1>
            <p className="lt-note-lede">{profile.lede}</p>
            <p className="lt-note-hint">{isTouch ? 'Scroll to clear the table ↓' : 'Drag the prints around · double-click to open · scroll on ↓'}</p>
          </div>
        </section>

        {/* ── notebook (about) ── */}
        <section className="lt-about" id="lt-about">
          <div className="lt-notebook lt-paper">
            <div className="lt-page">
              <figure className="lt-taped" style={{ '--r': 0.8 }}>
                <span className="lt-tape" />
                <img src={profile.aboutImage} alt={profile.aboutImageAlt || ''} loading="lazy" />
              </figure>
              <div className="lt-stickers">
                {profile.stats.map((s, i) => (
                  <div className={`lt-sticker is-${i % 4}`} key={s.label}>
                    <strong>
                      {s.value}
                      {s.suffix}
                    </strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="lt-page lt-page-r">
              <p className="lt-k">About · since {profile.since}</p>
              <h2 className="lt-h2">
                {profile.greeting} <em>{profile.name}.</em>
              </h2>
              <p className="lt-statement">
                <mark>{statementWords.slice(0, cut).join(' ')}</mark> {statementWords.slice(cut).join(' ')}
              </p>
              <dl className="lt-kit">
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

        {/* ── the stack (work) ── */}
        <section className="lt-stack" id="lt-work" style={{ height: `${(projects.length + 0.5) * 100}vh` }}>
          <div className="lt-stack-stage">
            <div className="lt-stack-copy">
              <p className="lt-k">
                Selected work · {pad(current + 1)} / {pad(projects.length)}
              </p>
              <h2 className="lt-h2 lt-stack-heading">
                {worksHeading.line1} {worksHeading.start} <em>{worksHeading.accent}</em> {worksHeading.end}
              </h2>
              <div className="lt-stack-texts">
                {projects.map((p, i) => (
                  <div className={`lt-stack-text${i === current ? ' is-on' : ''}`} key={p.id} aria-hidden={i !== current}>
                    <h3>{p.title}</h3>
                    <p className="lt-meta">
                      {p.category} · {p.location} · {p.year}
                    </p>
                    {p.blurb && <p className="lt-blurb">{p.blurb}</p>}
                    <button type="button" className="lt-btn" onClick={() => openSeries(setLightbox, p)} tabIndex={i === current ? 0 : -1}>
                      Open the series ({p.gallery.length}) →
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="lt-stack-pile">
              {projects.map((p, i) => (
                <button
                  type="button"
                  className="lt-stack-print lt-paper"
                  key={p.id}
                  style={{ zIndex: projects.length - i, '--r': p.coverRatio }}
                  onClick={() => openSeries(setLightbox, p)}
                  data-cursor="Open"
                  aria-label={`Open the series ${p.title}`}
                  tabIndex={-1}
                >
                  <img src={p.cover} alt="" />
                  <span>{p.title}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── films ── */}
        {videos.length > 0 && (
          <section className="lt-films" id="lt-films">
            <p className="lt-k">Films</p>
            <h2 className="lt-h2">
              {videosSection.heading.line1} <em>{videosSection.heading.accent}</em>
            </h2>
            {videosSection.intro && <p className="lt-intro">{videosSection.intro}</p>}
            <div className="lt-reels">
              {videos.map((v, i) => (
                <button
                  type="button"
                  className={`lt-reel lt-paper${v.link ? '' : ' is-soon'}`}
                  key={`${i}-${v.title}`}
                  onClick={() => playVideo(v, setPlaying)}
                  disabled={!v.link}
                  onPointerMove={tilt}
                  onPointerLeave={untilt}
                  data-cursor="Play"
                >
                  <span className="lt-reel-screen">
                    {v.poster && <img src={v.poster} alt="" loading="lazy" onError={posterFallback(v)} />}
                    <span className="lt-reel-play" aria-hidden="true">
                      ▶
                    </span>
                  </span>
                  <span className="lt-reel-title">{v.title}</span>
                  <span className="lt-reel-meta">{v.link ? [v.meta, v.duration].filter(Boolean).join(' · ') : 'coming soon'}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ── pinboard (archive) ── */}
        <section className="lt-board" id="lt-board">
          <p className="lt-k">Pinboard</p>
          <h2 className="lt-h2">
            {sheetHeading.line1} <em>{sheetHeading.accent}</em>
          </h2>
          <div className="lt-pins">
            {sheet.map((f, i) => (
              <button
                type="button"
                className="lt-pin lt-paper"
                key={f.n}
                style={{ '--rot': `${jitter(i, 4, 1)}deg` }}
                onClick={() => setLightbox({ title: `Pinboard — frame ${f.n}`, images: sheet.map((s) => s.src), index: i })}
                data-cursor="View"
                aria-label={`Open frame ${f.n}`}
              >
                <span className={i % 3 ? 'lt-tack' : 'lt-tape'} />
                <img src={f.thumb} alt="" loading="lazy" onError={(e) => e.currentTarget.src !== f.src && (e.currentTarget.src = f.src)} />
              </button>
            ))}
          </div>
        </section>

        {/* ── index cards (services) ── */}
        <section className="lt-services">
          <p className="lt-k">Services</p>
          <h2 className="lt-h2">
            What I <em>shoot.</em>
          </h2>
          <div className="lt-cards">
            {services.map((s, i) => (
              <article className="lt-card lt-paper" key={s.title} style={{ '--rot': `${jitter(i, 2.5, 4)}deg` }}>
                <span className="lt-card-no">No. {pad(i + 1)}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                <span className="lt-card-meta">{s.meta}</span>
              </article>
            ))}
          </div>
          <ul className="lt-tags">
            {disciplines.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </section>

        {/* ── the letter (contact) ── */}
        <section className="lt-contact" id="lt-contact">
          <div className="lt-letter lt-paper">
            <div className="lt-stamp">
              <span>{profile.availability}</span>
            </div>
            <p className="lt-k">Contact</p>
            <h2 className="lt-h2">
              Write me <em>a letter.</em>
            </h2>
            <p className="lt-letter-sub">
              Tell me about your project, or email <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </p>
            <ContactForm idPrefix="lt" sendLabel="Post it" />
            <p className="lt-sign">— {profile.name}</p>
          </div>
        </section>
      </main>

      <footer className="lt-foot">
        <span className="lt-foot-sign">{profile.name}.</span>
        <ul>
          {profile.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <span className="lt-foot-legal">
          © {new Date().getFullYear()} {profile.brand}
        </span>
        <button type="button" onClick={() => goTo('#top', getLenis())}>
          Back to the table ↑
        </button>
      </footer>

      {lightbox && <Lightbox data={lightbox} onClose={() => setLightbox(null)} />}
      {playing && <Viewer video={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}
