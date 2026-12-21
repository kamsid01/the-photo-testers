import type { Metadata } from 'next';

export const SITE_URL = 'https://www.thephototesters.com';
export const SITE_NAME = 'The Photo Testers';
/** Single year constant for titles so the owner can update it after a price re-check (Rule 8). */
export const REVIEW_YEAR = 2026;

export interface BuildMetadataInput {
  path: string;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  article?: {
    published: string;
    modified: string;
    section: string;
  };
  index?: boolean;
  /** Set true on article routes where Next.js opengraph-image.tsx generates the OG PNG automatically. */
  useGeneratedOgImage?: boolean;
}

export function buildMetadata(p: BuildMetadataInput): Metadata {
  const normalizedPath = p.path === '/' ? '/' : p.path.startsWith('/') ? p.path : `/${p.path}`;
  const url = normalizedPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalizedPath}`;

  const defaultOgImages = p.useGeneratedOgImage
    ? undefined
    : [
        {
          url: `${SITE_URL}/og/default.jpg`,
          width: 1200,
          height: 630,
          alt: p.title,
        },
      ];

  return {
    title: p.title,
    description: p.description,
    alternates: {
      canonical: url,
      types: {
        'application/rss+xml': '/feed.xml',
      },
    },
    robots:
      p.index === false
        ? { index: false, follow: true }
        : {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
    openGraph: {
      type: p.article ? 'article' : 'website',
      siteName: SITE_NAME,
      url,
      title: p.ogTitle || p.title,
      description: p.ogDescription || p.description,
      ...(defaultOgImages ? { images: defaultOgImages } : {}),
      ...(p.article
        ? {
            publishedTime: p.article.published,
            modifiedTime: p.article.modified,
            section: p.article.section,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: p.ogTitle || p.title,
      description: p.ogDescription || p.description,
      ...(p.useGeneratedOgImage ? {} : { images: [`${SITE_URL}/og/default.jpg`] }),
    },
  };
}
