import { useEffect } from 'react';

/* The menu bar slides away while you scroll down and comes back as soon as you scroll
   up (adds .is-away to the element; each design animates it). */
export function useHideOnScroll(ref, { after = 140 } = {}) {
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      const el = ref.current;
      if (!el) return;
      if (y > after && y > last + 4) el.classList.add('is-away');
      else if (y < last - 4 || y <= after) el.classList.remove('is-away');
      last = y;
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [ref, after]);
}
