import type { Metadata } from 'next';
import { Space_Grotesk, Inter, Caveat } from 'next/font/google';
import './globals.css';
import MetaPixel from '@/components/MetaPixel';
import SiteShell from '@/components/layout/SiteShell';
import SmoothScroll from '@/components/layout/SmoothScroll';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-space-grotesk',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
  variable: '--font-caveat',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.adspeek.in'),
  title: 'adspeek — Shopify, Apps, Marketing & Automation Studio',
  description:
    'Stores that sell, apps people keep, ads that stop thumbs and automation that saves hours — from one fun, very nerdy team in India.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    title: 'adspeek — Shopify, Apps, Marketing & Automation Studio',
    description:
      'Stores that sell, apps people keep, ads that stop thumbs and automation that saves hours — from one fun, very nerdy team in India.',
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
      className={`${spaceGrotesk.variable} ${inter.variable} ${caveat.variable}`}
    >
      <head>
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
      <body className="font-body bg-brand-ground text-brand-navy min-h-screen flex flex-col">
        <MetaPixel />
        <SmoothScroll />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
