import type { Metadata } from 'next';
import { Inter_Tight, Instrument_Serif } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import MetaPixel from '@/components/MetaPixel';
import SiteShell from '@/components/layout/SiteShell';
import MotionProvider from '@/components/motion/MotionProvider';

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-sans',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-serif',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.adspeek.in'),
  title: 'adspeek — Shopify Development & Growth Studio, Gurugram',
  description:
    'Custom Shopify storefronts, migrations, and growth systems built for ambitious direct-to-consumer brands.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    title: 'adspeek — Shopify Development & Growth Studio, Gurugram',
    description:
      'Custom Shopify storefronts, migrations, and growth systems built for ambitious direct-to-consumer brands.',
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
    <html lang="en" className={`${interTight.variable} ${instrumentSerif.variable}`}>
      <head>
        {/* Hero no-flash script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    document.documentElement.classList.add('js-motion');
                    setTimeout(function() {
                      if (!document.documentElement.hasAttribute('data-hero-ready')) {
                        document.documentElement.classList.remove('js-motion');
                      }
                    }, 3000);
                  }
                } catch(e) {}
              })();
            `,
          }}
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
      <body className="font-sans bg-paper text-ink min-h-screen flex flex-col">
        <MetaPixel />
        <MotionProvider>
          <SiteShell>{children}</SiteShell>
        </MotionProvider>
      </body>
    </html>
  );
}
