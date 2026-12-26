import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { headers } from 'next/headers';
import { BRAND_CONFIG, resolveBrandSlug } from '@/lib/brand';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const hdrs = await headers();
  const host = hdrs.get('x-forwarded-host') || hdrs.get('host');
  const slug = resolveBrandSlug(host);
  const brand = BRAND_CONFIG[slug];

  return {
    title: {
      default: `${brand.name} — ${brand.heroTitle}`,
      template: `%s | ${brand.name}`,
    },
    description: brand.heroSubtitle,
    manifest: '/manifest.webmanifest',
    icons: {
      icon: '/favicon.png',
      apple: '/icon-192.png',
    },
    openGraph: {
      type: 'website',
      siteName: brand.name,
      title: `${brand.name} — ${brand.heroTitle}`,
      description: brand.heroSubtitle,
      images: [{ url: '/brand/agora-hero-emblem.webp', width: 960, height: 720, alt: brand.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${brand.name} — ${brand.heroTitle}`,
      description: brand.heroSubtitle,
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#050D1C',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${spaceGrotesk.variable} ${inter.variable} ${mono.variable}`}>
      <body className="antialiased overflow-x-hidden">{children}</body>
    </html>
  );
}
