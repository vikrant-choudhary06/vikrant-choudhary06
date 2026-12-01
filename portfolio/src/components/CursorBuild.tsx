'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

/*
 * First-visit intro: named cursors "build" the page like a design tool.
 *
 * Mark elements in the markup:
 *   data-c="A1"  cursor A, step 1 (runs on load; one cursor per letter, steps in order)
 *   data-c="V"   built by a free cursor when it scrolls into view
 *   data-c="W"   built right after the nearest data-c="V" ancestor, by the same cursor
 *   data-act     "type" (default: click, then type letter by letter) | "frame" | "image" (click and drag out a box)
 *                | "stamp" (the cursor clicks each child into place, one after another: used for the tool icons)
 *   data-speed   letters per second for "type"; data-delay: seconds before that cursor starts
 *
 * The inline script in layout.tsx adds `cb-intro` to <html> before first paint on the first
 * visit of a session (any screen size, motion allowed). Intro groups that start below the fold
 * (on phones: most of the page) wait until they scroll into view. CSS hides every [data-c] without [data-cdone]
 * while that class is set, so nothing flashes before this component takes over.
 */

export const CURSOR_BUILD_KEY = 'cb-seen';
const CURSORS = [
  { name: 'design', color: '#4338ca' }, { name: 'frontend', color: '#0b6fd0' }, { name: 'devops', color: '#be185d' },
  { name: 'backend', color: '#7a2ff0' }, { name: 'database', color: '#0f7a43' }, { name: 'api', color: '#c2410c' },
];

type Pt = { x: number; y: number };
type Line = { y: number; h: number; py: number; ph: number };
type Char = { li: number; x: number; rx: number; lx: number };
type Kid = { el: HTMLElement; x: number; y: number };
type Item = { el: HTMLElement; act: 'type' | 'frame' | 'stamp'; kids: Kid[]; label: string; ox: number; oy: number; bw: number; bh: number; W: number; H: number; dur: number; start: Pt; end: Pt; lines: Line[]; chars: Char[]; times: number[] };
type Seg = { k: 'move' | 'press' | 'drag' | 'type' | 'stamp' | 'hold' | 'exit'; t0: number; d: number; m: Item; a?: Pt; b?: Pt; fin?: boolean; rip?: boolean; shown?: number };
type Kit = { busy: boolean; ptr: HTMLElement; sel: HTMLElement; label: HTMLElement; caret: HTMLElement; ripple: HTMLElement; arrow: SVGElement; beam: SVGElement };
// Effects run twice in development (Strict Mode); revealing the page waits a beat so a remount can carry on.
let pendingTeardown: number | undefined;

type Job = { kit: Kit; list: HTMLElement[]; t0: number; intro: boolean; segs?: Seg[]; len: number };
type Pending = { list: HTMLElement[]; intro: boolean };

const layer = (x: number, y: number, w: number, h: number) => `linear-gradient(#000 0 0) ${x.toFixed(1)}px ${y.toFixed(1)}px / ${Math.max(0, w).toFixed(1)}px ${Math.max(0, h).toFixed(1)}px no-repeat`;
// Masks live in one <style> tag keyed by data-cbid rather than in inline styles, so React never
// sees a style it didn't render (sections behind Suspense can hydrate after the build has started).
let sheet: HTMLStyleElement | null = null;
let nextId = 0;
const masks = new Map<string, string>();
const flushMasks = () => {
  if (!sheet) { sheet = document.createElement('style'); sheet.dataset.cursorBuild = ''; document.head.appendChild(sheet); }
  sheet.textContent = Array.from(masks, ([id, value]) => `[data-cbid="${id}"]{-webkit-mask:${value}!important;mask:${value}!important}`).join('\n');
};
const setMask = (el: HTMLElement, value: string) => {
  const id = el.dataset.cbid ?? (el.dataset.cbid = String(++nextId));
  masks.set(id, value);
  flushMasks();
};
const clearMask = (el: HTMLElement) => {
  const id = el.dataset.cbid;
  if (id && masks.delete(id)) flushMasks();
};

function countUp(el: HTMLElement) {
  el.querySelectorAll<HTMLElement>('[data-count]').forEach(node => {
    const to = Number(node.dataset.count);
    if (!Number.isFinite(to)) return;
    const t0 = performance.now();
    const step = (now: number) => {
      const e = Math.min(1, (now - t0) / 1300);
      node.textContent = Math.round(to * (1 - Math.pow(1 - e, 3))).toLocaleString('en-IN');
      if (e < 1) requestAnimationFrame(step);
    };
    node.textContent = '0';
    requestAnimationFrame(step);
  });
}

function build(el: HTMLElement) {
  if (el.hasAttribute('data-cdone')) return;
  clearMask(el);
  el.setAttribute('data-cdone', '');
  el.querySelectorAll('[data-cbhide]').forEach(kid => kid.removeAttribute('data-cbhide'));
  countUp(el);
}

function measure(el: HTMLElement): Item {
  const b = el.getBoundingClientRect();
  const sx = window.scrollX, sy = window.scrollY;
  const base = { el, ox: b.left + sx, oy: b.top + sy, bw: b.width, bh: b.height, W: el.offsetWidth || b.width, H: el.offsetHeight || b.height, lines: [] as Line[], chars: [] as Char[], times: [] as number[], kids: [] as Kid[] };
  const asFrame = (label: string): Item => ({ ...base, act: 'frame', label, dur: Math.min(0.55, 0.22 + (b.width + b.height) / 3600), start: { x: base.ox, y: base.oy }, end: { x: base.ox + b.width, y: base.oy + b.height } });
  const act = el.dataset.act ?? 'type';
  if (act === 'stamp') {
    const kids = Array.from(el.children).filter((kid): kid is HTMLElement => kid instanceof HTMLElement).map(kid => {
      kid.setAttribute('data-cbhide', '');
      const r = kid.getBoundingClientRect();
      return { el: kid, x: r.left + sx + r.width / 2, y: r.top + sy + r.height / 2 };
    });
    if (kids.length) return { ...base, act: 'stamp', label: el.dataset.label ?? 'Icons', kids, dur: kids.length * 0.085 + 0.1, start: { x: kids[0].x, y: kids[0].y }, end: { x: kids[kids.length - 1].x, y: kids[kids.length - 1].y } };
  }
  if (act !== 'type') return asFrame(el.dataset.label ?? (act === 'image' ? 'Image' : 'Frame'));

  const raw: { cy: number; h: number; top: number; bottom: number }[] = [];
  const chars: { li: number; l: number; r: number; ch: string }[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.nodeValue ?? '';
    for (let i = 0; i < text.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1);
      const rects = range.getClientRects();
      if (!rects.length) continue;
      const q = rects[rects.length - 1];
      if (q.width <= 0 || q.height <= 0) continue;
      const cy = (q.top + q.bottom) / 2;
      let li = raw.findIndex(line => Math.abs(cy - line.cy) < line.h * 0.5);
      if (li < 0) { raw.push({ cy, h: q.height, top: q.top, bottom: q.bottom }); li = raw.length - 1; }
      else { raw[li].top = Math.min(raw[li].top, q.top); raw[li].bottom = Math.max(raw[li].bottom, q.bottom); }
      chars.push({ li, l: q.left, r: q.right, ch: text[i] });
    }
  }
  if (!chars.length) return asFrame('Text');
  const cps = Number(el.dataset.speed) || 30;
  let t = 0;
  const times = chars.map((c, k) => {
    t += (0.55 + (((k + 1) * 9301 + 49297) % 233280) / 233280 * 0.9) / cps;
    if (c.ch === ' ') t += 0.3 / cps; else if (/[.,!?]/.test(c.ch)) t += 1.6 / cps;
    return t;
  });
  const lines = raw.map(L => ({ y: L.top - b.top - 4, h: L.bottom - L.top + 8, py: L.top + sy, ph: L.bottom - L.top }));
  const start = { x: chars[0].l + sx + 2, y: lines[0].py + lines[0].ph * 0.55 };
  return { ...base, act: 'type', label: 'Text', lines, times, dur: t + 0.05, start, end: start,
    chars: chars.map(c => ({ li: c.li, x: c.r - b.left, rx: c.r + sx, lx: c.l + sx })) };
}

function plan(job: Job) {
  const items = job.list.map(measure);
  const segs: Seg[] = [];
  let t = 0;
  let prev: Pt = { x: items[0].start.x + 160, y: items[0].start.y + 200 };
  for (const m of items) {
    const md = Math.min(0.42, 0.14 + Math.hypot(m.start.x - prev.x, m.start.y - prev.y) / 2600);
    segs.push({ k: 'move', a: prev, b: m.start, t0: t, d: md, m }); t += md;
    segs.push({ k: 'press', m, t0: t, d: 0.09 }); t += 0.09;
    segs.push({ k: m.act === 'type' ? 'type' : m.act === 'stamp' ? 'stamp' : 'drag', m, t0: t, d: m.dur }); t += m.dur;
    segs.push({ k: 'hold', m, t0: t, d: 0.12 }); t += 0.12;
    prev = m.end;
  }
  segs.push({ k: 'exit', a: prev, b: { x: prev.x + 50, y: prev.y + 40 }, t0: t, d: 0.3, m: items[items.length - 1] }); t += 0.3;
  job.segs = segs; job.len = t;
}

export function CursorBuild() {
  const layerRef = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  const skipRef = useRef<() => void>(() => {});

  useEffect(() => {
    window.clearTimeout(pendingTeardown);
    const html = document.documentElement;
    const overlay = layerRef.current;
    if (!html.classList.contains('cb-intro') || !overlay) return;
    try { sessionStorage.setItem(CURSOR_BUILD_KEY, '1'); } catch { /* private mode: the intro just plays again */ }

    const kits: Kit[] = Array.from(overlay.querySelectorAll<HTMLElement>('[data-ckit]')).map(k => ({
      busy: false, ptr: k.querySelector('[data-cptr]')!, sel: k.querySelector('[data-csel]')!, label: k.querySelector('[data-clabel]')!,
      caret: k.querySelector('[data-ccaret]')!, ripple: k.querySelector('[data-cripple]')!, arrow: k.querySelector('[data-carrow]')!, beam: k.querySelector('[data-cbeam]')!,
    }));
    let jobs: Job[] = [];
    let waiting: Pending[] = [];
    let deferred: IntersectionObserver | null = null;
    let introLeft = 0;
    let raf = 0;
    let observer: IntersectionObserver | null = null;
    let disposed = false;

    const hideKit = (kit: Kit) => { kit.ptr.style.opacity = '0'; kit.sel.style.opacity = '0'; kit.caret.style.opacity = '0'; kit.busy = false; };
    const showSel = (kit: Kit, m: Item, e: number, sx: number, sy: number) => {
      const s = kit.sel.style;
      s.opacity = '1'; s.left = `${m.ox - sx}px`; s.top = `${m.oy - sy}px`;
      s.width = `${Math.max(1, m.bw * e)}px`; s.height = `${Math.max(1, m.bh * e)}px`;
      const text = m.act === 'type' ? 'Text' : `${m.label}  ${Math.round(m.W * e)} × ${Math.round(m.H * e)}`;
      if (kit.label.textContent !== text) kit.label.textContent = text;
    };
    const caret = (kit: Kit, x: number, y: number, h: number, on: boolean) => { const s = kit.caret.style; s.left = `${x}px`; s.top = `${y}px`; s.height = `${h}px`; s.opacity = on ? '1' : '0'; };
    const ripple = (kit: Kit, x: number, y: number) => { kit.ripple.style.left = `${x}px`; kit.ripple.style.top = `${y}px`; kit.ripple.animate([{ transform: 'scale(.2)', opacity: 0.9 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 450, easing: 'ease-out' }); };
    const paintType = (m: Item, k: number) => {
      const cut = m.lines.map(() => 0);
      for (let i = 0; i < k && i < m.chars.length; i++) cut[m.chars[i].li] = Math.max(cut[m.chars[i].li], m.chars[i].x + 1);
      setMask(m.el, m.lines.map((L, i) => layer(-2, L.y, cut[i] ? cut[i] + 2 : 0, L.h)).join(', '));
    };

    // Anything outside the scroll-built sections that is still hidden when the intro ends just appears.
    // Groups waiting below the fold stay hidden until they scroll in.
    const deferredEls = new Set<HTMLElement>();
    const revealLeftovers = () => document.querySelectorAll<HTMLElement>('[data-c]').forEach(el => { if (el.dataset.c !== 'V' && el.dataset.c !== 'W' && !deferredEls.has(el)) build(el); });
    const finishIntro = () => {
      introLeft = 0;
      revealLeftovers();
      setRunning(false);
    };
    const endJob = (job: Job) => {
      job.list.forEach(build);
      hideKit(job.kit);
      if (job.intro && --introLeft === 0) finishIntro();
    };

    const assign = () => {
      const now = performance.now();
      while (waiting.length) {
        const kit = kits.find(k => !k.busy);
        if (!kit) break;
        const { list, intro } = waiting.shift()!;
        kit.busy = true;
        jobs.push({ kit, list, t0: now + (intro ? (Number(list[0].dataset.delay) || 0) * 1000 : 0), intro, len: 0 });
      }
    };

    const tick = (now: number) => {
      const sx = window.scrollX, sy = window.scrollY;
      for (let j = jobs.length - 1; j >= 0; j--) {
        const job = jobs[j], kit = job.kit, t = (now - job.t0) / 1000;
        if (t < 0) continue;
        if (!job.segs) plan(job);
        const segs = job.segs!;
        if (t >= job.len) { endJob(job); jobs.splice(j, 1); continue; }
        let s = segs[segs.length - 1];
        for (const g of segs) {
          if (g.k === 'hold' && !g.fin && t >= g.t0) { g.fin = true; build(g.m.el); }
          if (t < g.t0 + g.d) { s = g; break; }
        }
        const e = Math.max(0, Math.min(1, (t - s.t0) / s.d)), m = s.m;
        let x: number, y: number, scale = 1, beam = false, opacity = 1;
        kit.caret.style.opacity = '0';
        if (s.k === 'move' || s.k === 'exit') {
          const a = s.a!, b = s.b!;
          const ee = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
          const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
          const bend = Math.sin(Math.PI * e) * Math.min(50, len * 0.12);
          x = a.x + dx * ee - dy / len * bend; y = a.y + dy * ee + dx / len * bend;
          if (s.k === 'exit') opacity = 1 - e; else if (s === segs[0]) opacity = Math.min(1, e * 3);
          if (e > 0.25 || s.k === 'exit') kit.sel.style.opacity = '0';
        } else if (s.k === 'press') {
          x = m.start.x; y = m.start.y; beam = m.act === 'type';
          scale = 1 - 0.2 * Math.sin(Math.PI * e);
          if (!s.rip) { s.rip = true; ripple(kit, x - sx, y - sy); }
          if (m.act !== 'stamp') showSel(kit, m, m.act === 'type' ? 1 : 0, sx, sy);
        } else if (s.k === 'drag') {
          const ed = 1 - Math.pow(1 - e, 3);
          x = m.start.x + (m.end.x - m.start.x) * ed; y = m.start.y + (m.end.y - m.start.y) * ed;
          setMask(m.el, layer(0, 0, m.W * ed, m.H * ed));
          showSel(kit, m, ed, sx, sy);
        } else if (s.k === 'stamp') {
          if (!s.rip) { s.rip = true; clearMask(m.el); m.el.setAttribute('data-cdone', ''); kit.sel.style.opacity = '0'; }
          const per = (s.d - 0.1) / m.kids.length, step = (t - s.t0) / per;
          const n = Math.min(m.kids.length, Math.floor(step) + 1);
          for (let i = s.shown ?? 0; i < n; i++) { m.kids[i].el.removeAttribute('data-cbhide'); ripple(kit, m.kids[i].x - sx, m.kids[i].y - sy); }
          s.shown = n;
          const kid = m.kids[n - 1];
          x = kid.x; y = kid.y;
          scale = 1 - 0.18 * Math.sin(Math.PI * Math.min(1, step % 1 * 1.6));
        } else if (s.k === 'type') {
          let typed = 0;
          while (typed < m.times.length && m.times[typed] <= t - s.t0) typed++;
          paintType(m, typed);
          const c = m.chars[Math.max(0, typed - 1)], L = m.lines[c.li];
          caret(kit, (typed ? c.rx + 1 : m.chars[0].lx) - sx, L.py - sy, L.ph, true);
          showSel(kit, m, 1, sx, sy);
          x = m.start.x; y = m.start.y; beam = true;
        } else {
          x = m.end.x; y = m.end.y; beam = m.act === 'type';
          if (m.act === 'type') { const lc = m.chars[m.chars.length - 1], LL = m.lines[lc.li]; caret(kit, lc.rx + 1 - sx, LL.py - sy, LL.ph, Math.floor(t * 3) % 2 === 0); }
          showSel(kit, m, 1, sx, sy);
        }
        kit.ptr.style.opacity = String(opacity);
        kit.ptr.style.transform = `translate(${(x - sx).toFixed(1)}px,${(y - sy).toFixed(1)}px) scale(${scale.toFixed(3)})`;
        kit.arrow.style.display = beam ? 'none' : 'block';
        kit.beam.style.display = beam ? 'block' : 'none';
      }
      if (waiting.length) assign();
    };

    const kick = () => {
      assign();
      if (raf) return;
      const step = (now: number) => { tick(now); raf = jobs.length || waiting.length ? requestAnimationFrame(step) : 0; };
      raf = requestAnimationFrame(step);
    };

    const known = new Set<HTMLElement>();
    // Parts that stream in later (the GitHub panel sits behind Suspense) join the build as they arrive.
    const mutations = new MutationObserver(records => {
      const added: HTMLElement[] = [];
      records.forEach(record => record.addedNodes.forEach(node => {
        if (!(node instanceof HTMLElement)) return;
        if (node.matches('[data-c]')) added.push(node);
        added.push(...node.querySelectorAll<HTMLElement>('[data-c]'));
      }));
      const fresh = added.filter(el => !known.has(el) && !el.hasAttribute('data-cdone'));
      if (!fresh.length) return;
      fresh.forEach(el => known.add(el));
      fresh.filter(el => el.dataset.c === 'V').forEach(el => observer ? observer.observe(el) : build(el));
      const intro = fresh.filter(el => el.dataset.c !== 'V' && el.dataset.c !== 'W')
        .sort((a, b) => (Number((a.dataset.c ?? '').slice(1)) || 0) - (Number((b.dataset.c ?? '').slice(1)) || 0));
      if (!intro.length) return;
      if (introLeft > 0) { introLeft++; waiting.push({ list: intro, intro: true }); kick(); } else intro.forEach(build);
    });

    const stop = () => {
      cancelAnimationFrame(raf); raf = 0;
      mutations.disconnect();
      observer?.disconnect(); observer = null;
      deferred?.disconnect(); deferred = null;
      kits.forEach(hideKit);
      jobs = []; waiting = [];
    };
    const revealAll = () => {
      document.querySelectorAll<HTMLElement>('[data-c]').forEach(build);
      html.classList.remove('cb-intro');
      masks.clear(); sheet?.remove(); sheet = null;
    };
    const skipAll = () => { stop(); revealAll(); finishIntro(); };
    skipRef.current = skipAll;

    const start = () => {
      if (disposed) return;
      const groups = new Map<string, HTMLElement[]>();
      const later = new Map<HTMLElement, HTMLElement[]>();
      document.querySelectorAll<HTMLElement>('[data-c]').forEach(el => {
        known.add(el);
        const key = (el.dataset.c ?? 'W').charAt(0);
        groups.set(key, [...(groups.get(key) ?? []), el]);
      });
      groups.forEach((list, key) => {
        if (key === 'W') return;
        if (key === 'V') {
          observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting || !observer) return;
            const target = entry.target as HTMLElement;
            observer.unobserve(target);
            const kids = Array.from(target.querySelectorAll<HTMLElement>('[data-c="W"]')).filter(w => w.parentElement?.closest('[data-c="V"]') === target);
            waiting.push({ list: [target, ...kids], intro: false });
            kick();
          }), { threshold: 0.3 });
          list.forEach(el => observer!.observe(el));
          return;
        }
        list.sort((a, b) => (Number((a.dataset.c ?? '').slice(1)) || 0) - (Number((b.dataset.c ?? '').slice(1)) || 0));
        // A group that starts below the fold (most of the page on a phone) is built when it scrolls in.
        if (list[0].getBoundingClientRect().top > window.innerHeight * 0.85) {
          deferred ??= new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting || !deferred) return;
            deferred.unobserve(entry.target);
            const group = later.get(entry.target as HTMLElement);
            if (group) { waiting.push({ list: group, intro: false }); kick(); }
          }), { threshold: 0.25 });
          later.set(list[0], list);
          list.forEach(el => deferredEls.add(el));
          deferred.observe(list[0]);
          return;
        }
        introLeft++;
        waiting.push({ list, intro: true });
      });
      if (!introLeft) setTimeout(finishIntro, 0);
      mutations.observe(document.body, { childList: true, subtree: true });
      setRunning(true);
      kick();
    };

    // Never leave the page half-built: whatever is still pending after 12s just appears.
    const watchdog = window.setTimeout(() => { if (introLeft > 0) { jobs.filter(j => j.intro).forEach(j => { j.list.forEach(build); hideKit(j.kit); }); jobs = jobs.filter(j => !j.intro); waiting = waiting.filter(w => !w.intro); finishIntro(); } }, 12000);
    document.fonts.ready.then(start, start);

    return () => {
      disposed = true;
      window.clearTimeout(watchdog);
      stop();
      pendingTeardown = window.setTimeout(revealAll, 60);
    };
  }, []);

  return <>
    <div ref={layerRef} className="cb-layer" aria-hidden="true">
      {CURSORS.map(c => <div key={c.name} data-ckit="" className="cb-kit" style={{ '--cb': c.color } as CSSProperties}>
        <div data-csel="" className="cb-sel"><i /><i /><i /><i /><span data-clabel="" className="cb-label">Frame</span></div>
        <span data-ccaret="" className="cb-caret" />
        <span data-cripple="" className="cb-ripple" />
        <div data-cptr="" className="cb-ptr">
          <svg data-carrow="" className="cb-arrow" width="22" height="24" viewBox="0 0 22 24"><path d="M1 1 L1 19 L6 14.4 L9.4 22 L12.6 20.6 L9.3 13.2 L16 13.2 Z" fill={c.color} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          <svg data-cbeam="" className="cb-beam" width="14" height="24" viewBox="0 0 14 24"><path d="M3 2 Q7 2 7 5 Q7 2 11 2 M7 5 V19 M3 22 Q7 22 7 19 Q7 22 11 22" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M3 2 Q7 2 7 5 Q7 2 11 2 M7 5 V19 M3 22 Q7 22 7 19 Q7 22 11 22" fill="none" stroke={c.color} strokeWidth="1.8" strokeLinecap="round" /></svg>
          <span className="cb-name">{c.name}</span>
        </div>
      </div>)}
    </div>
    {running && <button type="button" className="cb-skip" onClick={() => skipRef.current()}>Skip intro →</button>}
  </>;
}
