// Base styles must be imported first: every component stylesheet builds on them,
// and Vite emits CSS in import order.
import './styles/base.css';
import './styles/daylight.css';
import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { initLenis } from './lib/scroll';
import { siteFace } from './data/content';
import { FACES, pickFace } from './faces';

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

// which design to show: the owner's choice, or ?face=… to preview another one
const face = pickFace(siteFace);
document.documentElement.dataset.face = face;

// the original design: smooth scroll exists before any component mounts and is held
// until its preloader finishes. The other designs set up their own scrolling.
if (face === 'original') initLenis().stop();

const Face = lazy(FACES[face]);
createRoot(document.getElementById('root')).render(
  <Suspense fallback={null}>
    <Face />
  </Suspense>
);

// dev only: reload when content saved from the editor (/admin) has been processed
if (import.meta.hot) import.meta.hot.on('content-prepared', () => window.location.reload());
