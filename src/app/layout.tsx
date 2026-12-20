import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Reem_Kufi, IBM_Plex_Sans_Arabic } from 'next/font/google';
import localFont from 'next/font/local';
import { PROFILE } from '@/lib/profile';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

// Only the terminal and a few labels use mono: no preload, it swaps in when needed.
const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});

// Arabic faces load only the Arabic subset (unicode-range), so they sit first in the font stacks
// and Latin text falls through to Inter / the pixel font. No metric fallback, so nothing shadows Latin.
// Not preloaded: English visitors never download them (unicode-range), Arabic ones fetch them on first use.
const arabicDisplay = Reem_Kufi({
  subsets: ['arabic'],
  weight: ['600', '700'],
  variable: '--font-arabic-display',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: [],
});

const arabicBody = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600'],
  variable: '--font-arabic',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: [],
});

const pixel = localFont({
  src: '../../public/fonts/PixelAE-Bold.woff2',
  variable: '--font-pixel',
  weight: '700',
  display: 'swap',
});

// schema.org Person, so search engines can show a profile card. Only facts already on the site.
const PERSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: PROFILE.name,
  alternateName: PROFILE.nameAr,
  jobTitle: 'Embedded Systems Engineer',
  url: `${PROFILE.siteUrl.replace(/\/+$/, '')}/`,
  email: `mailto:${PROFILE.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Bouira', addressCountry: 'DZ' },
  knowsAbout: ['Embedded systems', 'ESP32', 'Robotics', 'Raspberry Pi', 'IoT'],
  sameAs: [PROFILE.github, PROFILE.linkedin].filter(Boolean),
};
const personJson = JSON.stringify(PERSON_LD).replace(/</g, '\\u003c');

const description =
  'Portfolio of Khoumari Adam — embedded systems engineer (ESP32, robotics, Raspberry Pi AI home lab) — built as a playable Windows 98-style desktop. English & Arabic.';

export const metadata: Metadata = {
  metadataBase: new URL(`${PROFILE.siteUrl}/`),
  title: {
    default: 'Khoumari Adam — Embedded Systems Engineer | Adam OS',
    template: '%s | Khoumari Adam',
  },
  description,
  alternates: { canonical: './' },
  authors: [{ name: PROFILE.name }],
  keywords: ['Khoumari Adam', 'embedded systems', 'ESP32', 'robotics', 'portfolio', 'Bouira', 'Algeria', 'Raspberry Pi'],
  openGraph: {
    type: 'website',
    url: './',
    siteName: 'Adam OS',
    title: 'Khoumari Adam — Adam OS',
    description,
    locale: 'en_US',
    alternateLocale: ['ar_DZ'],
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Adam OS — Khoumari Adam portfolio' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Khoumari Adam — Adam OS',
    description,
    images: ['/og-image.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B0B10',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Sets lang/dir before first paint so Arabic visitors don't see an English, left-to-right flash.
            Mirrors LanguageContext (saved choice, then browser language) and the saved theme. /resume stays English and dark. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(location.pathname.indexOf('/resume')<0){var l=localStorage.getItem('adam_os_lang');if(l!=='en'&&l!=='ar')l=(navigator.language||'').indexOf('ar')===0?'ar':'en';if(l==='ar'){document.documentElement.lang='ar';document.documentElement.dir='rtl'}var s=JSON.parse(localStorage.getItem('adam_os_settings')||'{}');if(s&&s.theme==='classic')document.documentElement.dataset.theme='classic'}}catch(e){}`,
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJson }} />
      </head>
      <body className={`${inter.variable} ${mono.variable} ${pixel.variable} ${arabicDisplay.variable} ${arabicBody.variable} antialiased bg-base text-text`}>
        {children}
      </body>
    </html>
  );
}
