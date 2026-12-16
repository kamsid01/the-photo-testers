import type { Metadata } from "next";
import { preload } from "react-dom";
import "./globals.css";
import { SiteChrome } from "@/components/SiteChrome";
import { Footer } from "@/components/Footer";
import { PageViewTracker } from "@/components/PageViewTracker";

export const metadata: Metadata = {
  metadataBase: new URL('https://www.thephototesters.com'),
  title: 'Photography Software Reviews & Guides | The Photo Testers',
  description:
    'Independent reviews of photography CRMs, client galleries, AI culling tools, schedulers, portfolio platforms and more.',
  alternates: {
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },
  openGraph: {
    title: 'Photography Software Reviews & Guides | The Photo Testers',
    description:
      'Independent reviews of photography CRMs, client galleries, AI culling tools, schedulers, portfolio platforms and more.',
    url: '/',
    siteName: 'The Photo Testers',
    type: 'website',
    images: [
      {
        url: '/og/default.jpg',
        width: 1200,
        height: 630,
        alt: 'The Photo Testers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Photography Software Reviews & Guides | The Photo Testers',
    description:
      'Independent reviews of photography CRMs, client galleries, AI culling tools, schedulers, portfolio platforms and more.',
    images: ['/og/default.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  preload('/fonts/2da0d432-7faf-4eac-90d8-d804fcb5ad52.woff2', {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  });
  preload('/fonts/bd08ea00-8ed2-4ad2-adfb-39dacf0ce791.woff2', {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  });

  return (
    <html lang="en">
      <body
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          background: '#FAF9F6',
          color: '#20221F',
          fontFamily: "'Instrument Sans', system-ui, sans-serif",
          fontSize: '17px',
          lineHeight: 1.6,
          margin: 0,
        }}
      >
        <PageViewTracker />
        <SiteChrome footer={<Footer />}>{children}</SiteChrome>
      </body>
    </html>
  );
}
