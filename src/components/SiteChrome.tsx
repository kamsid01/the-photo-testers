'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/Header';

const ConsentManager = dynamic(
  () => import('@/components/ConsentManager').then((m) => m.ConsentManager),
  { ssr: false }
);

export function SiteChrome({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const pathname = usePathname();
  const isEmbed = pathname?.startsWith('/embed');

  if (isEmbed) {
    return (
      <main id="main-content" tabIndex={-1} style={{ flex: 1, outline: 'none' }}>
        {children}
      </main>
    );
  }

  return (
    <>
      <Header />
      <ConsentManager />
      <main id="main-content" tabIndex={-1} style={{ flex: 1, outline: 'none' }}>
        {children}
      </main>
      {footer}
    </>
  );
}
