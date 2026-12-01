import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Archivo } from 'next/font/google';
import 'lenis/dist/lenis.css';
import './globals.css';
import { SmoothScroll } from '@/components/SmoothScroll';

// Archivo is variable in width too: the condensed headlines use font-stretch on the same file.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
const mono = localFont({ src: './fonts/jetbrains-mono.woff2', variable: '--font-code', display: 'swap', weight: '100 800' });

export const metadata: Metadata = {
  metadataBase: new URL('https://vikrant.sbs'),
  title: { default: 'Vikrant Kumar — Backend-focused full-stack developer', template: '%s — Vikrant Kumar' },
  description: 'Vikrant Kumar builds web, Android and iOS apps, AI automations and the cloud they run on, from the database up.',
};
export const viewport: Viewport = { themeColor: '#0d0d0d', colorScheme: 'dark' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${archivo.variable} ${mono.variable}`}><body><SmoothScroll /><a href="#main-content" className="skip-link">Skip to content</a>{children}</body></html>;
}
