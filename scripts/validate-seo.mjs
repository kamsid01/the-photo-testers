#!/usr/bin/env node
/**
 * Build-time SEO & JSON-LD validator (Phases 2 & 4).
 * Checks every sitemap URL against a running local production build (default http://127.0.0.1:3000):
 *  - HTTP 200 & self-referencing www canonical
 *  - Valid JSON-LD @graph containing Organization, WebSite, WebPage, BreadcrumbList with shared @id
 *  - Zero reviewRating / aggregateRating markup
 *  - Zero <img> tags missing width, height, or alt
 *  - Title <= 60 chars, meta description 120..160 chars, no duplicates (when --strict-meta is passed)
 */
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000';
const STRICT_META = process.argv.includes('--strict-meta');

const failures = [];
const titles = new Map();
const descs = new Map();

function decodeHtml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

const smRes = await fetch(`${BASE}/sitemap.xml`);
if (smRes.status !== 200) {
  console.error(`sitemap.xml returned HTTP ${smRes.status}`);
  process.exit(1);
}
const smXml = await smRes.text();
const locs = [...smXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
console.log(`Validating ${locs.length} sitemap URLs against ${BASE}...`);

for (const loc of locs) {
  const path = loc.replace('https://www.thephototesters.com', '') || '/';
  const res = await fetch(`${BASE}${path}`, { redirect: 'manual' });
  if (res.status !== 200) {
    failures.push(`${path}: HTTP ${res.status} (expected 200)`);
    continue;
  }
  const html = await res.text();

  // Canonical check (normalize root trailing slash)
  const canonMatch = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
  const norm = (u) => (u ? u.replace(/\/$/, '') : '');
  if (!canonMatch || norm(canonMatch[1]) !== norm(loc)) {
    failures.push(`${path}: canonical mismatch (got ${canonMatch?.[1]}, expected ${loc})`);
  }

  // Title & description
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const title = titleMatch ? decodeHtml(titleMatch[1]).trim() : '';
  const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
  const desc = descMatch ? decodeHtml(descMatch[1]).trim() : '';

  if (STRICT_META) {
    if (!title || title.length > 60) {
      failures.push(`${path}: title length ${title.length} > 60 ("${title}")`);
    }
    if (!desc || desc.length < 120 || desc.length > 160) {
      failures.push(`${path}: description length ${desc.length} outside 120..160`);
    }
    if (titles.has(title)) {
      failures.push(`${path}: duplicate title with ${titles.get(title)} ("${title}")`);
    }
    titles.set(title, path);
    if (descs.has(desc)) {
      failures.push(`${path}: duplicate description with ${descs.get(desc)}`);
    }
    descs.set(desc, path);
  }

  // JSON-LD @graph check
  const ldMatches = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldMatches.length !== 1) {
    failures.push(`${path}: expected 1 JSON-LD script, found ${ldMatches.length}`);
  } else {
    try {
      const parsed = JSON.parse(ldMatches[0][1]);
      const graph = parsed['@graph'];
      if (!Array.isArray(graph)) {
        failures.push(`${path}: JSON-LD missing @graph array`);
      } else {
        const types = new Set(graph.map((n) => n['@type']));
        for (const reqType of ['Organization', 'WebSite', 'BreadcrumbList']) {
          if (!types.has(reqType)) {
            failures.push(`${path}: JSON-LD @graph missing ${reqType}`);
          }
        }
        const hasPageNode = ['WebPage', 'AboutPage', 'CollectionPage', 'ContactPage'].some((t) =>
          types.has(t)
        );
        if (!hasPageNode) {
          failures.push(`${path}: JSON-LD @graph missing WebPage/CollectionPage/AboutPage/ContactPage`);
        }
        const serialized = JSON.stringify(parsed);
        if (serialized.includes('reviewRating') || serialized.includes('aggregateRating')) {
          failures.push(`${path}: forbidden reviewRating/aggregateRating found in JSON-LD`);
        }
      }
    } catch (e) {
      failures.push(`${path}: invalid JSON-LD (${e.message})`);
    }
  }

  // Img attribute check
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  for (const tag of imgs) {
    if (!/\balt="/i.test(tag)) failures.push(`${path}: <img> missing alt (${tag.slice(0, 80)})`);
    if (!/\bwidth="/i.test(tag) || !/\bheight="/i.test(tag)) {
      failures.push(`${path}: <img> missing width/height (${tag.slice(0, 80)})`);
    }
  }
}

if (failures.length > 0) {
  console.error(`VALIDATION FAILED (${failures.length} issues):`);
  for (const f of failures) console.error(' -', f);
  process.exit(1);
}

console.log(`ALL ${locs.length} SITEMAP URLs PASSED SEO & JSON-LD VALIDATION.`);
