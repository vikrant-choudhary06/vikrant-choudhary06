'use client';

import { useEffect } from 'react';

/**
 * Drives every `.movie` strip on the page from the scroll position: as a strip crosses the screen,
 * its lines slide in alternating directions and any `.mv-paint` line fills with lime.
 */
export function ScrollMovies() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>('.movie').forEach(movie => {
        const r = movie.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        const p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
        movie.querySelectorAll<HTMLElement>('.mv').forEach((line, i) => {
          const dir = i % 2 === 0 ? -1 : 1, speed = 34 + i * 6, start = dir < 0 ? 4 : -40;
          line.style.transform = `translate3d(${(start + dir * p * speed).toFixed(2)}%,0,0)`;
          if (line.classList.contains('mv-paint')) line.style.setProperty('--p', `${(p * 160 - 30).toFixed(1)}%`);
        });
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return null;
}
