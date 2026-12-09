import { getSiteData } from '@/lib/site-data';
import { SITE_NAME, SITE_URL } from '@/lib/metadata';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const site = getSiteData();
  const articles = [...site.articles].sort((a, b) => {
    const da = Date.parse(a.date || '2026-01-01');
    const db = Date.parse(b.date || '2026-01-01');
    return db - da;
  });

  const lastBuildDate = new Date(
    articles[0]?.updated || articles[0]?.date || '2026-12-09'
  ).toUTCString();

  const itemsXml = articles
    .map((a) => {
      const link = `${SITE_URL}/${a.slug}`;
      const pubDate = new Date(a.date || '2026-01-01').toUTCString();
      const desc = a.metaDescription || a.summary || '';
      return `    <item>
      <title>${escapeXml(a.metaTitle || a.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(desc)}</description>
      <category>${escapeXml(a.catName || 'Photography Software')}</category>
    </item>`;
    })
    .join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml('Independent reviews, practical comparisons, and free planning tools for photography business software.')}</description>
    <language>en-us</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  return new Response(rss, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
