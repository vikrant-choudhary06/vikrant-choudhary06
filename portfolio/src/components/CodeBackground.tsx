'use client';

import { useEffect, useRef } from 'react';

// Lines typed behind the hero. They describe real work (Rizzoto's hub, NoVacDB), not made-up output.
const LINES = [
  '$ psql -c "select name, status from projects"',
  ' rizzoto        | live',
  ' novacdb        | building',
  '$ go run ./cmd/novacdb --port 5432',
  'listening on :5432 (pg wire protocol)',
  'UPDATE accounts SET balance = 250 WHERE id = 2;',
  '-- updated in place, nothing left to VACUUM',
  "await queue.add('judge', { battleId })",
  'hub: offline, 3 bills queued for replay',
  'hub: online, replaying in order... done',
  '$ npm run build && wrangler deploy',
];

/** Code that types itself behind the hero. Writes straight to one text node, so nothing re-renders. */
export function CodeBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let line = 0, char = 0;
    const paint = () => {
      const done: string[] = [];
      for (let j = Math.max(0, line - 13); j < line; j++) done.push(LINES[j % LINES.length]);
      el.textContent = [...done, LINES[line % LINES.length].slice(0, char)].join('\n');
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { line = 5; paint(); return; }
    const timer = window.setInterval(() => {
      char += 1;
      if (char > LINES[line % LINES.length].length + 12) { line += 1; char = 0; }
      paint();
    }, 55);
    return () => window.clearInterval(timer);
  }, []);

  return <div className="code-bg" aria-hidden="true"><div ref={ref} /></div>;
}
