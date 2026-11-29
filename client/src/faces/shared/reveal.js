import { useEffect } from 'react';

/* Adds .is-in to every [data-reveal] element inside `root` as it scrolls into view
   (once). How the reveal looks is up to each design's CSS. */
export function useReveal(root, { margin = '0px 0px -10% 0px' } = {}) {
  useEffect(() => {
    const els = [...(root.current?.querySelectorAll('[data-reveal]') || [])];
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }),
      { rootMargin: margin }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [root, margin]);
}

export const pad = (n) => String(n).padStart(2, '0');
