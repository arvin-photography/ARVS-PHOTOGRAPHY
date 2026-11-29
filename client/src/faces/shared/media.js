// Small helpers the designs share.

// YouTube / Vimeo play on the site (in the cinema viewer); other links open in a new tab.
export function playVideo(v, setPlaying) {
  if (v.embed) setPlaying(v);
  else if (v.link) window.open(v.link, '_blank', 'noopener,noreferrer');
}

// The fallback for a YouTube poster that has no HD thumbnail
export const posterFallback = (v) => (e) => {
  if (v.posterFallback && e.currentTarget.src !== v.posterFallback) e.currentTarget.src = v.posterFallback;
};

// Open the photo viewer for a project / a set of photos
export const openSeries = (onOpen, p) => onOpen({ title: p.title, images: p.gallery, blurb: p.blurb, index: 0 });

// Smooth-scroll to a section (uses the design's Lenis when it has one)
export function goTo(target, lenis) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, offset: -10 });
  else el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
