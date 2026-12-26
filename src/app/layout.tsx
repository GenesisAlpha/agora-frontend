import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { headers } from 'next/headers';
import { BRAND_CONFIG, resolveBrandSlug } from '@/lib/brand';
import './globals.css';

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', variable: '--font-serif', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const hdrs = await headers();
  const host = hdrs.get('x-forwarded-host') || hdrs.get('host');
  const slug = resolveBrandSlug(host);
  const brand = BRAND_CONFIG[slug];

  return {
    title: {
      default: `${brand.name} — ${brand.heroTitle.slice(0, 60)}`,
      template: `%s | ${brand.name}`,
    },
    description: brand.heroSubtitle,
    manifest: '/manifest.webmanifest',
    openGraph: {
      type: 'website',
      siteName: brand.name,
      title: `${brand.name} — Plataforma AGORA`,
      description: brand.heroSubtitle,
    },
    twitter: {
      card: 'summary_large_image',
      title: brand.name,
      description: brand.heroSubtitle,
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#090D16',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
