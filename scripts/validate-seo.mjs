#!/usr/bin/env node
/**
 * Strict SEO, JSON-LD, Link-Floor, Registry & Content Validator (Section H).
 * Runs against the served local production build (default http://127.0.0.1:3000).
 * Fails on ANY of the Round 2 Section H criteria.
 */
import fs from 'fs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000';
const STRICT_META = process.argv.includes('--strict-meta');

const site = JSON.parse(fs.readFileSync('src/data/site.json', 'utf8'));
const publishedArticles = site.articles.filter((a) => !a.draft);
const draftArticles = site.articles.filter((a) => Boolean(a.draft));
const draftSlugs = new Set(draftArticles.map((a) => a.slug));
const publishedSlugs = new Set(publishedArticles.map((a) => a.slug));

// Forbidden stale phrases from Sections B & C
const FORBIDDEN_PHRASES = [
  'Pricing is current as of June 2026',
  'Researched June 2026',
  'Prices as listed in June 2026',
  '(Checked October 2026)',
  'Pricing is current as of October 2026',
  'Researched October 2026',
  '(June 2026)',
  'Pricing is current as of November 2026',
  '(Checked November 2026)',
  'All processing runs 100% locally on your computer without cloud uploads',
  'Subject Mask, Denoise',
  'You buy it once and own it.',
  'Free trial with no time limit (capped at a few clients)',
  'No-time-limit free trial',
  'No built-in native scheduler (requires external Calendly sync)',
  'In testing, the path from',
  'over at The Photo Testers',
  'How this was assessed. we track',
  'hands-on-test-protocol',
  '(upcoming)',
  'hardware.Published',
  '$14$14.99',
  'May be an affiliate link',
  'Culling Pro',
  '$179.88',
  '$0/month billed annually',
];

function decodeHtml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function stripTags(html) {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts article body HTML excluding nav, breadcrumbs, TOC, Related reading,
 * "About this...", "If X isn't the right fit", and FAQ section.
 */
function extractArticleBodyHtml(html) {
  const artMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  if (!artMatch) return '';
  let body = artMatch[1];
  // Remove aside (TOC sidebar), nav (breadcrumbs), mobile TOC <details>, FAQ section, Related reading, About this, If X isn't right fit
  body = body.replace(/<aside[\s\S]*?<\/aside>/gi, ' ');
  body = body.replace(/<nav[\s\S]*?<\/nav>/gi, ' ');
  body = body.replace(/<details[\s\S]*?<\/details>/gi, ' ');
  body = body.replace(/<section[^>]*aria-labelledby="(?:faq-h|related-h|alts-h|about-h|disclosure-h)"[\s\S]*?<\/section>/gi, ' ');
  body = body.replace(/<section[^>]*id="faq"[\s\S]*?<\/section>/gi, ' ');
  // Remove header (title/byline/disclosure)
  body = body.replace(/<header[\s\S]*?<\/header>/gi, ' ');
  return body;
}

const failures = [];
const titles = new Map();
const descs = new Map();
const pageIds = new Map(); // path -> Set<id>
const inboundFromArticles = new Map(); // targetSlug -> Set<sourceSlug>
const outboundFromArticles = new Map(); // sourceSlug -> Set<targetSlug>
const bodyWordCounts = new Map();

for (const a of publishedArticles) {
  inboundFromArticles.set(a.slug, new Set());
  outboundFromArticles.set(a.slug, new Set());
}

// 1. Check sitemap.xml
const smRes = await fetch(`${BASE}/sitemap.xml`);
if (smRes.status !== 200) {
  console.error(`sitemap.xml returned HTTP ${smRes.status}`);
  process.exit(1);
}
const smXml = await smRes.text();
const locs = [...smXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

// Ensure no draft appears in sitemap, feed.xml, or llms.txt
for (const slug of draftSlugs) {
  if (smXml.includes(`/${slug}</loc>`)) {
    failures.push(`sitemap.xml contains draft /${slug}`);
  }
}

const feedRes = await fetch(`${BASE}/feed.xml`);
const feedXml = await feedRes.text();
if (feedRes.status !== 200) failures.push(`/feed.xml returned HTTP ${feedRes.status}`);
for (const slug of draftSlugs) {
  if (feedXml.includes(`/${slug}<`)) failures.push(`/feed.xml contains draft /${slug}`);
}

const llmsRes = await fetch(`${BASE}/llms.txt`);
const llmsTxt = await llmsRes.text();
if (llmsRes.status !== 200) failures.push(`/llms.txt returned HTTP ${llmsRes.status}`);
for (const slug of draftSlugs) {
  if (llmsTxt.includes(`/${slug})`)) failures.push(`/llms.txt contains draft /${slug}`);
}

const htmlCache = new Map();

// 2. Crawl every sitemap URL
for (const loc of locs) {
  const path = loc.replace('https://www.thephototesters.com', '') || '/';
  const res = await fetch(`${BASE}${path}`, { redirect: 'manual' });
  if (res.status !== 200) {
    failures.push(`${path}: HTTP ${res.status} (expected 200)`);
    continue;
  }
  const html = await res.text();
  htmlCache.set(path, html);

  // Collect all id="..." on the page for anchor verification
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/gi)].map((m) => m[1]));
  pageIds.set(path, ids);

  // Canonical check
  const canonMatch = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
  const norm = (u) => (u ? u.replace(/\/$/, '') : '');
  if (!canonMatch || norm(canonMatch[1]) !== norm(loc)) {
    failures.push(`${path}: canonical mismatch (got ${canonMatch?.[1]}, expected ${loc})`);
  }

  // RSS alternate link check (D1 & H)
  if (!/<link[^>]+rel="alternate"[^>]+type="application\/rss\+xml"/i.test(html) &&
      !/<link[^>]+type="application\/rss\+xml"[^>]+rel="alternate"/i.test(html)) {
    failures.push(`${path}: missing RSS <link rel="alternate" type="application/rss+xml">`);
  }

  // Title & meta description checks
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const title = titleMatch ? decodeHtml(titleMatch[1]).trim() : '';
  const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
  const desc = descMatch ? decodeHtml(descMatch[1]).trim() : '';
  if (STRICT_META) {
    if (!title || title.length > 60) failures.push(`${path}: title length ${title.length} > 60 ("${title}")`);
    if (!desc || desc.length < 120 || desc.length > 160) failures.push(`${path}: description length ${desc.length} outside 120..160`);
    if (titles.has(title)) failures.push(`${path}: duplicate title with ${titles.get(title)}`);
    titles.set(title, path);
    if (descs.has(desc)) failures.push(`${path}: duplicate description with ${descs.get(desc)}`);
    descs.set(desc, path);
  }

  // Forbidden stale phrases (B & C)
  const plainText = stripTags(html);
  for (const phrase of FORBIDDEN_PHRASES) {
    if (plainText.includes(phrase) || html.includes(phrase)) {
      failures.push(`${path}: forbidden phrase found -> "${phrase}"`);
    }
  }

  // Every rel="sponsored" link must start with /go/
  const sponsoredAnchors = [...html.matchAll(/<a\b[^>]*rel="[^"]*sponsored[^"]*"[^>]*>/gi)].map((m) => m[0]);
  for (const aTag of sponsoredAnchors) {
    const hrefM = aTag.match(/\bhref="([^"]+)"/i);
    const href = hrefM ? hrefM[1] : '';
    if (!href.startsWith('/go/')) {
      failures.push(`${path}: rel="sponsored" link does not start with /go/ (href="${href}")`);
    }
  }

  // No link to any draft slug
  const allHrefs = [...html.matchAll(/\bhref="(\/[^"#?]*)(#[^"]*)?"/gi)];
  for (const [, targetPath] of allHrefs) {
    const seg = targetPath.replace(/^\//, '');
    if (draftSlugs.has(seg)) {
      failures.push(`${path}: links to draft article /${seg}`);
    }
  }

  // JSON-LD @graph validation
  const ldMatches = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldMatches.length !== 1) {
    failures.push(`${path}: expected 1 JSON-LD script, found ${ldMatches.length}`);
  } else {
    try {
      const parsed = JSON.parse(ldMatches[0][1]);
      const graph = parsed['@graph'];
      if (!Array.isArray(graph)) {
        failures.push(`${path}: JSON-LD missing @graph`);
      } else {
        const types = new Set(graph.map((n) => n['@type']));
        for (const reqType of ['Organization', 'WebSite', 'BreadcrumbList']) {
          if (!types.has(reqType)) failures.push(`${path}: JSON-LD missing ${reqType}`);
        }
        if (JSON.stringify(parsed).includes('reviewRating') || JSON.stringify(parsed).includes('aggregateRating')) {
          failures.push(`${path}: forbidden rating markup found in JSON-LD`);
        }
        // D5: Buying guides and alternatives must have ItemList
        const slug = path.replace(/^\//, '');
        const artMeta = publishedArticles.find((a) => a.slug === slug);
        if (artMeta && (artMeta.type === 'guide' || artMeta.type === 'alternatives')) {
          if (!types.has('ItemList')) {
            failures.push(`${path}: buying guide/alternatives missing ItemList JSON-LD node`);
          }
        }
        if (artMeta && artMeta.type !== 'editorial') {
          const artNode = graph.find((n) => n['@type'] === 'Article');
          if (!artNode?.mentions && !artNode?.about) {
            failures.push(`${path}: Article JSON-LD missing mentions/about SoftwareApplication node`);
          }
        }
      }
    } catch (e) {
      failures.push(`${path}: invalid JSON-LD (${e.message})`);
    }
  }

  // Img checks
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  for (const tag of imgs) {
    if (!/\balt="/i.test(tag)) failures.push(`${path}: <img> missing alt`);
    if (!/\bwidth="/i.test(tag) || !/\bheight="/i.test(tag)) failures.push(`${path}: <img> missing width/height`);
  }

  // Article-specific checks
  const slug = path.replace(/^\//, '');
  const artMeta = publishedArticles.find((a) => a.slug === slug);
  if (artMeta) {
    // Review must have a /go/ link inside its verdict box
    if (artMeta.type === 'review') {
      const verdictM = html.match(/<section[^>]*aria-labelledby="verdict-h"[\s\S]*?<\/section>/i);
      if (!verdictM || !/href="\/go\//i.test(verdictM[0])) {
        failures.push(`${path}: review page missing /go/ vendor link inside verdict box`);
      }
    }

    // Body word count (>= 800 words excluding nav, TOC, FAQ, Related, About, Header)
    const bodyHtml = extractArticleBodyHtml(html);
    const bodyWords = stripTags(bodyHtml).split(/\s+/).filter(Boolean).length;
    bodyWordCounts.set(slug, bodyWords);
    if (bodyWords < 800) {
      failures.push(`${path}: published article body word count ${bodyWords} < 800`);
    }

    // In-body links to other published articles (F2)
    const bodyHrefs = [...bodyHtml.matchAll(/\bhref="\/([a-z0-9-]+)(?:#[^"]*)?"/gi)].map((m) => m[1]);
    for (const targetSlug of bodyHrefs) {
      if (targetSlug !== slug && publishedSlugs.has(targetSlug)) {
        inboundFromArticles.get(targetSlug).add(slug);
        outboundFromArticles.get(slug).add(targetSlug);
      }
    }
  }
}

// 3. Check in-body inbound link floor (>= 5 from other published articles)
for (const a of publishedArticles) {
  const count = inboundFromArticles.get(a.slug)?.size ?? 0;
  if (count < 5) {
    failures.push(`/${a.slug}: only ${count} in-body inbound links from other articles (floor is 5)`);
  }
}

// 4. Check missing same-site anchors (#id)
for (const [path, html] of htmlCache.entries()) {
  const anchorLinks = [...html.matchAll(/\bhref="(\/[^"#?]*)#([a-zA-Z0-9_-]+)"/gi)];
  for (const [, targetPath, anchorId] of anchorLinks) {
    const cleanTarget = targetPath || '/';
    if (cleanTarget === '/tools/pricing-calculator' && anchorId.startsWith('example=')) continue;
    const ids = pageIds.get(cleanTarget);
    if (ids && !ids.has(anchorId)) {
      failures.push(`${path}: broken anchor link to ${cleanTarget}#${anchorId}`);
    }
  }
}

console.log(`Checked ${locs.length} sitemap URLs (${publishedArticles.length} published articles, ${draftArticles.length} drafts).`);
if (failures.length > 0) {
  console.error(`VALIDATION FAILED (${failures.length} issues):`);
  for (const f of failures.slice(0, 80)) console.error(' -', f);
  if (failures.length > 80) console.error(` ... and ${failures.length - 80} more issues.`);
  process.exit(1);
}

console.log(`ALL ${locs.length} SITEMAP URLs PASSED STRICT ROUND 2 VALIDATION (0 issues).`);
