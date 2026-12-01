import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import 'lenis/dist/lenis.css';
import './globals.css';
import { SmoothScroll } from '@/components/SmoothScroll';

const sans = localFont({ src: '../../public/fonts/GeneralSans-Variable.ttf', variable: '--font-general', display: 'swap', weight: '200 700' });
const cookie = localFont({ src: '../../public/fonts/Cookie-Regular.ttf', variable: '--font-cookie', display: 'swap', weight: '400' });
const mono = localFont({ src: './fonts/jetbrains-mono.woff2', variable: '--font-code', display: 'swap', weight: '100 800' });
export const metadata: Metadata = {
  metadataBase: new URL('https://vikrant.sbs'),
  title: { default: 'Vikrant Kumar — Building from the backend up.', template: '%s — Vikrant Kumar' },
  description: 'Backend-focused full-stack developer and founder of MiidayStudio. Building web applications, databases and systems that work.',
};
export const viewport: Viewport = { themeColor: '#121314', colorScheme: 'dark' };
// Runs before first paint: on the first home-page visit of a session (desktop, motion allowed)
// hide the parts the cursors will build, so nothing flashes before <CursorBuild /> starts.
const INTRO_SCRIPT = `try{if((location.pathname==='/'||location.pathname==='/index.html')&&!sessionStorage.getItem('cb-seen')&&innerWidth>760&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('cb-intro')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${cookie.variable}`}><head><script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} /></head><body><SmoothScroll /><a href="#main-content" className="skip-link">Skip to content</a>{children}</body></html>;
}
