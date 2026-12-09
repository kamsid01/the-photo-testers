import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/metadata';
import { basePageGraph } from '@/lib/schema';
import { JsonLd } from '@/components/JsonLd';
import { HomeHero, HomeInside } from '@/components/home/HomeTop';
import { HomeWorkflow, HomeGuides } from '@/components/home/HomeMiddle';
import {
  HomeCompare,
  HomeTools,
  HomeMethod,
  HomeLatest,
  HomeNewsletter,
} from '@/components/home/HomeBottom';

export const metadata: Metadata = buildMetadata({
  path: '/',
  title: 'Photography Software Reviews & Guides | The Photo Testers',
  description:
    'Independent reviews, practical comparisons, and useful tools for choosing the software that fits your photography business.',
});

export default function HomePage() {
  const graph = basePageGraph({
    path: '/',
    name: 'Photography Software Reviews & Guides | The Photo Testers',
    description:
      'Independent reviews, practical comparisons, and useful tools for choosing photography software.',
    crumbs: [{ name: 'Home', path: '/' }],
  });

  return (
    <div style={{ background: '#FAF9F6' }}>
      <JsonLd graph={graph} />
      <HomeHero />
      <HomeInside />
      <HomeWorkflow />
      <HomeGuides />
      <HomeCompare />
      <HomeTools />
      <HomeMethod />
      <HomeLatest />
      <HomeNewsletter />
    </div>
  );
}
