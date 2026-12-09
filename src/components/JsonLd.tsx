import React from 'react';
import type { JsonLdNode } from '@/lib/schema';

export function JsonLd({ graph }: { graph: JsonLdNode[] }) {
  const payload = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
