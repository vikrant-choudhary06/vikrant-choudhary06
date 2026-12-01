import Link from 'next/link';
export default function NotFound() {
  return <main id="main-content" className="detail-shell"><p className="eyebrow">404 / Not found</p><h1 className="cond" style={{ fontSize: 'clamp(64px, 16vw, 140px)', lineHeight: .9, margin: '12px 0' }}>Nothing<br /><span className="lime-text">here.</span></h1><p className="detail-summary">This page doesn’t exist. Let’s get you back to the portfolio.</p><div className="detail-links"><Link href="/">Back home ↗</Link></div></main>;
}
