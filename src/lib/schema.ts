import { SITE_NAME, SITE_URL } from '@/lib/metadata';

export const ORG_ID = `${SITE_URL}/#org`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export type JsonLdNode = Record<string, unknown>;

export function fullUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path === '/' || path === '') return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function organization(): JsonLdNode {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo.png`,
      width: 512,
      height: 512,
    },
    publishingPrinciples: `${SITE_URL}/how-we-review`,
  };
}

export function website(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    publisher: { '@id': ORG_ID },
  };
}

export function webPage(p: {
  path: string;
  name: string;
  description?: string;
  type?: 'WebPage' | 'AboutPage' | 'CollectionPage' | 'ContactPage';
}): JsonLdNode {
  const url = fullUrl(p.path);
  return {
    '@type': p.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: p.name,
    ...(p.description ? { description: p.description } : {}),
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    breadcrumb: { '@id': `${url}#breadcrumb` },
  };
}

export function breadcrumbs(
  path: string,
  items: Array<{ name: string; path?: string }>
): JsonLdNode {
  const url = fullUrl(path);
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      ...(item.path ? { item: fullUrl(item.path) } : { item: url }),
    })),
  };
}

export function softwareApplication(p: {
  name: string;
  url: string;
  applicationCategory?: string;
  operatingSystem?: string;
  price?: number;
  priceCurrency?: string;
}): JsonLdNode {
  return {
    '@type': 'SoftwareApplication',
    name: p.name,
    url: p.url,
    applicationCategory: p.applicationCategory ?? 'MultimediaApplication',
    operatingSystem: p.operatingSystem ?? 'macOS, Windows',
    ...(typeof p.price === 'number'
      ? {
          offers: {
            '@type': 'Offer',
            price: String(p.price),
            priceCurrency: p.priceCurrency ?? 'USD',
          },
        }
      : {}),
  };
}

export function article(p: {
  path: string;
  headline: string;
  description: string;
  section: string;
  wordCount: number;
  datePublished: string;
  dateModified: string;
  image?: string;
  about?: JsonLdNode;
  mentions?: JsonLdNode[];
}): JsonLdNode {
  const url = fullUrl(p.path);
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    headline: p.headline,
    description: p.description,
    articleSection: p.section,
    wordCount: p.wordCount,
    inLanguage: 'en',
    image: p.image ?? `${url}/opengraph-image`,
    datePublished: p.datePublished,
    dateModified: p.dateModified,
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    ...(p.about ? { about: p.about } : {}),
    ...(p.mentions && p.mentions.length > 0 ? { mentions: p.mentions } : {}),
  };
}

export function faqPage(
  path: string,
  items: Array<{ question: string; answer: string }>
): JsonLdNode {
  const url = fullUrl(path);
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function itemList(
  path: string,
  name: string,
  items: Array<{ name: string; url: string }>
): JsonLdNode {
  const url = fullUrl(path);
  return {
    '@type': 'ItemList',
    '@id': `${url}#itemlist`,
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: fullUrl(item.url),
    })),
  };
}

export function webApplication(p: {
  path: string;
  name: string;
  description: string;
  featureList: string[];
}): JsonLdNode {
  const url = fullUrl(p.path);
  return {
    '@type': 'WebApplication',
    '@id': `${url}#webapp`,
    name: p.name,
    url,
    description: p.description,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: p.featureList,
    publisher: { '@id': ORG_ID },
  };
}

export function basePageGraph(p: {
  path: string;
  name: string;
  description?: string;
  type?: 'WebPage' | 'AboutPage' | 'CollectionPage' | 'ContactPage';
  crumbs: Array<{ name: string; path?: string }>;
  extra?: Array<JsonLdNode | null | undefined>;
}): JsonLdNode[] {
  const extras = (p.extra ?? []).filter((n): n is JsonLdNode => Boolean(n));
  return [
    organization(),
    website(),
    webPage({ path: p.path, name: p.name, description: p.description, type: p.type }),
    breadcrumbs(p.path, p.crumbs),
    ...extras,
  ];
}
