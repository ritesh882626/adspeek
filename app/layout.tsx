import type { Metadata, Viewport } from 'next';
import { Anton, Inter_Tight, Inter, Yellowtail } from 'next/font/google';
import './globals.css';
import MetaPixel from '@/components/MetaPixel';
import SmoothScroll from '@/components/layout/SmoothScroll';

const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-display',
});

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-ui',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-body',
});

const yellowtail = Yellowtail({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-script',
});

export const viewport: Viewport = {
  themeColor: '#2540FF',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.adspeek.in'),
  title: 'adspeek — Growth Studio for Shopify, Apps, Ads & Automation',
  description:
    'Shopify stores, mobile apps, performance marketing and automation & tracking for growing brands in India and abroad.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    title: 'adspeek — Growth Studio for Shopify, Apps, Ads & Automation',
    description:
      'Shopify stores, mobile apps, performance marketing and automation & tracking for growing brands in India and abroad.',
    url: 'https://www.adspeek.in/',
    siteName: 'adspeek',
    images: [{ url: 'https://www.adspeek.in/og-image.jpg', width: 1200, height: 630 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${anton.variable} ${interTight.variable} ${inter.variable} ${yellowtail.variable}`}
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/v4/hero/hero-desktop-poster.jpg"
          media="(min-width: 701px)"
        />
        <link
          rel="preload"
          as="image"
          href="/v4/hero/hero-mobile-poster.jpg"
          media="(max-width: 700px)"
        />
        {/* Google Tag (gtag.js) */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WS7KK8PM" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
      </head>
      <body className="font-body bg-v4-off text-v4-ink min-h-screen flex flex-col">
        <MetaPixel />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
