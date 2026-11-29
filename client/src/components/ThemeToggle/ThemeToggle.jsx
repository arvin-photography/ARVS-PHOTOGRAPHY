import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { getTheme, onThemeChange, setTheme } from '../../lib/theme';
import './ThemeToggle.css';

/* The theme switch is a lens aperture.
   Darkroom = stopped down to f/16 (a pinhole of light). Daylight = wide open at f/1.4
   (light floods in). Clicking turns the blades; the page then opens out of it. */
const BLADES = 6;
const R = 11; // outer radius of the aperture (viewBox units)
const TAU = Math.PI * 2;
const OPEN = { dark: 0.12, light: 1 };

// hole polygon + blade edges for an opening t (0 = closed … 1 = wide open)
function geometry(t) {
  const r = 2.2 + t * 6.6;
  const rot = (1 - t) * 1.1; // blades rotate as they close
  const pts = Array.from({ length: BLADES }, (_, i) => {
    const a = rot + (i * TAU) / BLADES - Math.PI / 2;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const hole = `M${pts.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L')}Z`;
  // each blade edge continues from a corner of the hole out to the barrel
  const seams = pts
    .map((p, i) => {
      const q = pts[(i + 1) % BLADES];
      let dx = p[0] - q[0];
      let dy = p[1] - q[1];
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      const b = p[0] * dx + p[1] * dy;
      const s = -b + Math.sqrt(b * b - (p[0] * p[0] + p[1] * p[1]) + R * R);
      return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}L${(p[0] + s * dx).toFixed(2)} ${(p[1] + s * dy).toFixed(2)}`;
    })
    .join('');
  return { hole, seams };
}

export default function ThemeToggle() {
  const [theme, setThemeState] = useState(getTheme);
  const btn = useRef(null);
  const hole = useRef(null);
  const seams = useRef(null);
  const glow = useRef(null);
  const state = useRef({ t: OPEN[getTheme()] });

  const draw = () => {
    const { t } = state.current;
    const g = geometry(t);
    hole.current?.setAttribute('d', g.hole);
    seams.current?.setAttribute('d', g.seams);
    if (glow.current) glow.current.style.opacity = String(0.35 + t * 0.65);
  };
  const turnTo = (t, duration = 0.8, ease = 'expo.inOut') => gsap.to(state.current, { t, duration, ease, overwrite: true, onUpdate: draw });

  useLayoutEffect(draw, []);
  useEffect(
    () =>
      onThemeChange((next) => {
        setThemeState(next);
        turnTo(OPEN[next]);
      }),
    []
  );

  const next = theme === 'light' ? 'dark' : 'light';
  const label = next === 'light' ? 'Switch to light mode (open the aperture)' : 'Switch to dark mode (stop the aperture down)';

  return (
    <button
      ref={btn}
      type="button"
      className={`theme-toggle is-${theme}`}
      onClick={() => setTheme(next, btn.current)}
      // a little "preview" twitch of the blades on hover
      onPointerEnter={() => turnTo(OPEN[theme] + (theme === 'light' ? -0.18 : 0.22), 0.45, 'power3.out')}
      onPointerLeave={() => turnTo(OPEN[theme], 0.5, 'power3.out')}
      aria-label={label}
      aria-pressed={theme === 'light'}
      title={label}
      data-cursor="hide"
    >
      <svg className="tt-aperture" viewBox="-12 -12 24 24" aria-hidden="true">
        <defs>
          <radialGradient id="tt-light" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#fff8e6" />
            <stop offset="55%" stopColor="#ffd08a" />
            <stop offset="100%" stopColor="#ff8a3d" />
          </radialGradient>
        </defs>
        <circle className="tt-barrel" r={R} />
        <path ref={hole} className="tt-hole" fill="url(#tt-light)" />
        <circle ref={glow} className="tt-glow" r="3" fill="#fff8e6" />
        <path ref={seams} className="tt-seams" />
        <circle className="tt-ring" r={R} />
      </svg>
      <span className="tt-f" aria-hidden="true">
        {theme === 'light' ? 'f/1.4' : 'f/16'}
      </span>
    </button>
  );
}
