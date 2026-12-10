import React from 'react';
import type { Metadata } from 'next';
import { LibraryView } from '@/components/LibraryView';
import { buildMetadata } from '@/lib/metadata';
import { basePageGraph, itemList as itemListNode } from '@/lib/schema';
import { JsonLd } from '@/components/JsonLd';
import { getSiteData } from '@/lib/site-data';

export const metadata: Metadata = buildMetadata({
  path: '/blog',
  title: 'All Reviews, Comparisons & Guides | The Photo Testers',
  description:
    'Every review, comparison, and buying guide we have published, with the date it was published and what its findings are based on.',
});

export default function BlogPage() {
  const site = getSiteData();
  const graph = basePageGraph({
    path: '/blog',
    type: 'CollectionPage',
    name: 'All Reviews, Comparisons & Guides | The Photo Testers',
    description:
      'Every review, comparison, and buying guide we have published, with the date it was published and what its findings are based on.',
    crumbs: [
      { name: 'Home', path: '/' },
      { name: 'Reviews & Guides', path: '/blog' },
    ],
    extra: [
      itemListNode(
        '/blog',
        'All Reviews, Comparisons & Guides',
        site.articles.map((a) => ({ name: a.title, url: `/${a.slug}` }))
      ),
    ],
  });

  return (
    <>
      <JsonLd graph={graph} />
      <LibraryView />
    </>
  );
}
