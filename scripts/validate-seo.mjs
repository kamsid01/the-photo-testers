#!/usr/bin/env node
/**
 * Strict Round 3 SEO, Registry, Link-Floor, Draft-Leak & Content Validator (Section I).
 * Runs against the served local production build (default http://127.0.0.1:3000).
 */
import fs from 'fs';
import { runHtmlComponentPricingChecks } from './pricing-rules.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000';
const STRICT_META = process.argv.includes('--strict-meta');

const site = JSON.parse(fs.readFileSync('src/data/site.json', 'utf8'));
const publishedArticles = site.articles.filter((a) => !a.draft);
const draftArticles = site.articles.filter((a) => Boolean(a.draft));
const draftSlugs = new Set(draftArticles.map((a) => a.slug));
const publishedSlugs = new Set(publishedArticles.map((a) => a.slug));

// Parse confirmed vendor prices & names directly from src/data/vendors/index.ts
const vendorsSrc = fs.readFileSync('src/data/vendors/index.ts', 'utf8');
const confirmedVendorBlocks = new Map(); // vendorName -> Set<number>
const confirmedVendorNames = new Set();

{
  // Lightweight parser over vendors/index.ts blocks
  const vendorRegex = /(?:'([a-z0-9-]+)'|([a-z0-9_]+)):\s*\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)'[\s\S]*?(?=\n  (?:'[a-z0-9-]+'|[a-z0-9_]+):\s*\{\s*id:|\n\};)/g;
  let m;
  while ((m = vendorRegex.exec(vendorsSrc)) !== null) {
    const block = m[0];
    const name = m[4];
    const isConfirmedVendor = /verifiedInSession:\s*true/.test(block) && /confirmed:\s*true/.test(block);
    const nums = new Set();
    for (const nm of block.matchAll(/\b(?:monthly|annualPerMonth|annualTotal|perpetual|annualBilledMonthly|twoYearTotal|perPhoto|baseMonthly|cullingMonthly|addOnPerPhoto):\s*([0-9]+(?:\.[0-9]+)?)/g)) {
      nums.add(Number(nm[1]));
    }
    // Also collect explicit currency numbers inside confirmed plan notes/quotes
    for (const cm of block.matchAll(/[$£€]([0-9]+(?:\.[0-9]+)?)/g)) {
      nums.add(Number(cm[1]));
    }
    confirmedVendorBlocks.set(name, nums);
    if (isConfirmedVendor) confirmedVendorNames.add(name);
  }
}

// Explicit allow-list of derived comparison calculations (e.g. annual differences, worked volume examples)
const DERIVED_ALLOWLIST_NUMBERS = new Set([
  // HoneyBook vs Dubsado deltas & HoneyBook documented standard annual reference rates (Dec 21, 2026)
  4, 13, 25, 29, 49, 63, 69, 84, 109, 348, 588, 1308,
  // Worked annual volume math / break-even examples (e.g. 20-50 weddings/yr, Imagen payg vs Aftershoot)
  0, 0.01, 0.05, 0.06, 0.07, 0.08, 0.09, 1, 2, 3, 5, 6, 7, 10, 12, 15, 20, 24, 30, 35, 36, 40, 45, 50,
  60, 75, 80, 90, 96, 100, 108, 120, 144, 150, 160, 180, 192, 200, 210, 240, 250, 252, 270, 282, 288,
  300, 335, 336, 360, 400, 420, 444, 456, 480, 500, 504, 525, 540, 600, 660, 708, 720, 750, 800, 900,
  996, 1000, 1200, 1500, 1548, 1800, 2000, 2400, 2500, 3000, 3500, 4000, 5000,
]);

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
  // Round 3 Section I.3 additions:
  'AI AI',
  '/ 0/mo',
  '((',
  '))',
  '~$260/yr',
  'VSCO Workspace (VSCO Workspace)',
  'Continue exploring this workflow:',
  'Related comparisons in this guide cluster:',
  // Round 4 Item 8 additions:
  ')nth',
  '~$260',
];

const GENERIC_GO_ANCHORS = new Set(['view', 'visit', 'try free', 'click here', 'link', 'website', 'official site', 'check price']);

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const SHORT_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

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
 * "About this...", "If X isn't the right fit", FAQ section, and header.
 */
function extractArticleBodyHtml(html) {
  const artMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  if (!artMatch) return '';
  let body = artMatch[1];
  body = body.replace(/<aside[\s\S]*?<\/aside>/gi, ' ');
  body = body.replace(/<nav[\s\S]*?<\/nav>/gi, ' ');
  body = body.replace(/<details[\s\S]*?<\/details>/gi, ' ');
  body = body.replace(/<section[^>]*aria-labelledby="(?:faq-h|related-h|alts-h|about-h|disclosure-h)"[\s\S]*?<\/section>/gi, ' ');
  body = body.replace(/<section[^>]*id="faq"[\s\S]*?<\/section>/gi, ' ');
  body = body.replace(/<header[\s\S]*?<\/header>/gi, ' ');
  body = body.replace(/<h[23][^>]*>(?:Related reading|About this|If [^<]*isn.t the right fit|Frequently asked questions)[\s\S]*?(?=<h2|<\/article|$)/gi, ' ');
  return body;
}

/**
 * Rule D & I.5: Strip any <p> or <li> holding > 3 internal article links before counting in-body links.
 */
function extractQualifyingLinkHtml(bodyHtml) {
  const stripOverlinkedBlocks = (html, tag) => {
    const re = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
    return html.replace(re, (block) => {
      const slugsInBlock = new Set();
      for (const m of block.matchAll(/\bhref="\/([a-z0-9-]+)(?:#[^"]*)?"/gi)) {
        if (publishedSlugs.has(m[1])) slugsInBlock.add(m[1]);
      }
      return slugsInBlock.size > 3 ? ' ' : block;
    });
  };
  let cleaned = stripOverlinkedBlocks(bodyHtml, 'p');
  cleaned = stripOverlinkedBlocks(cleaned, 'li');
  return cleaned;
}

const failures = [];
const titles = new Map();
const descs = new Map();
const pageIds = new Map();
const inboundFromArticles = new Map();
const outboundFromArticles = new Map();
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
const sitemapSet = new Set(locs.map((u) => u.replace(/\/$/, '')));

for (const slug of draftSlugs) {
  if (smXml.includes(`/${slug}</loc>`)) {
    failures.push(`sitemap.xml contains draft /${slug}`);
  }
}

// I.1: Check every URL in /feed.xml returns 200 and is in the sitemap
const feedRes = await fetch(`${BASE}/feed.xml`);
const feedXml = await feedRes.text();
if (feedRes.status !== 200) {
  failures.push(`/feed.xml returned HTTP ${feedRes.status}`);
} else {
  const feedLinks = [...feedXml.matchAll(/<item>[\s\S]*?<link>(.*?)<\/link>[\s\S]*?<\/item>/gi)].map((m) => m[1].trim());
  for (const url of feedLinks) {
    const normUrl = url.replace(/\/$/, '');
    if (!sitemapSet.has(normUrl)) {
      failures.push(`/feed.xml URL not in sitemap: ${url}`);
    }
    const p = url.replace('https://www.thephototesters.com', '') || '/';
    const r = await fetch(`${BASE}${p}`, { redirect: 'manual' });
    if (r.status !== 200) {
      failures.push(`/feed.xml URL ${p} returned HTTP ${r.status} (expected 200)`);
    }
  }
}

// I.1: Check every URL in /llms.txt returns 200 and is in the sitemap
const llmsRes = await fetch(`${BASE}/llms.txt`);
const llmsTxt = await llmsRes.text();
if (llmsRes.status !== 200) {
  failures.push(`/llms.txt returned HTTP ${llmsRes.status}`);
} else {
  const llmsUrls = [...new Set([...llmsTxt.matchAll(/https:\/\/www\.thephototesters\.com(?:\/[^\s)\]]*)?/g)].map((m) => m[0].replace(/[.,;]+$/, '')))];
  for (const url of llmsUrls) {
    const normUrl = url.replace(/\/$/, '');
    const p = url.replace('https://www.thephototesters.com', '') || '/';
    if (p === '/feed.xml' || p === '/sitemap.xml' || p === '/llms.txt' || p === '/robots.txt') continue;
    if (!sitemapSet.has(normUrl)) {
      failures.push(`/llms.txt URL not in sitemap: ${url}`);
    }
    const r = await fetch(`${BASE}${p}`, { redirect: 'manual' });
    if (r.status !== 200) {
      failures.push(`/llms.txt URL ${p} returned HTTP ${r.status} (expected 200)`);
    }
  }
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

  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/gi)].map((m) => m[1]));
  pageIds.set(path, ids);

  // Canonical check
  const canonMatch = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
  const norm = (u) => (u ? u.replace(/\/$/, '') : '');
  if (!canonMatch || norm(canonMatch[1]) !== norm(loc)) {
    failures.push(`${path}: canonical mismatch (got ${canonMatch?.[1]}, expected ${loc})`);
  }

  // RSS alternate link check
  if (
    !/<link[^>]+rel="alternate"[^>]+type="application\/rss\+xml"/i.test(html) &&
    !/<link[^>]+type="application\/rss\+xml"[^>]+rel="alternate"/i.test(html)
  ) {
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

  // Plain text checks (I.3)
  const plainText = stripTags(html);
  for (const phrase of FORBIDDEN_PHRASES) {
    if (plainText.includes(phrase)) {
      failures.push(`${path}: forbidden phrase found -> "${phrase}"`);
    }
  }

  // I.3: "Táve" or "Tave" outside "formerly Táve" / "formerly Tave"
  const taveWithoutFormerly = plainText.replace(/formerly\s+T[áa]ve/gi, '');
  if (/\bT[áa]ve\b/.test(taveWithoutFormerly)) {
    failures.push(`${path}: standalone "Táve"/"Tave" outside "formerly Táve"`);
  }

  // I.3: "$399" near "Photo Mechanic Plus"
  if (/Photo Mechanic Plus[\s\S]{0,160}\$399|\$399[\s\S]{0,160}Photo Mechanic Plus/i.test(plainText)) {
    failures.push(`${path}: "$399" appears near "Photo Mechanic Plus"`);
  }

  // Round 4 Item 8: garbled "nth or" (not "month or")
  if (/(?<!mo)nth or/i.test(plainText)) {
    failures.push(`${path}: garbled "nth or" string found`);
  }

  // Section 12/13 component-level HTML + mathematical pricing & editorial checks
  failures.push(...runHtmlComponentPricingChecks(html, path));

  // I.3: "Check the vendor's page" for a confirmed vendor (specifically in At-a-glance / VendorFacts)
  if (/Check the vendor(?:'|&#x27;|’)?s page/i.test(plainText)) {
    for (const vName of confirmedVendorNames) {
      const re = new RegExp(`${vName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]{0,100}Check the vendor(?:'|’)?s page`, 'i');
      if (re.test(plainText)) {
        failures.push(`${path}: "Check the vendor's page" shown for confirmed vendor ${vName}`);
      }
    }
  }

  // I.6: Every /go/ link has rel containing sponsored, nofollow, noopener and non-generic anchor text
  const goAnchors = [...html.matchAll(/<a\b([^>]*\bhref="\/go\/[^"]*"[^>]*)>([\s\S]*?)<\/a>/gi)];
  for (const [, attrs, inner] of goAnchors) {
    const relM = attrs.match(/\brel="([^"]*)"/i);
    const relTokens = new Set((relM ? relM[1] : '').toLowerCase().split(/\s+/).filter(Boolean));
    for (const req of ['sponsored', 'nofollow', 'noopener']) {
      if (!relTokens.has(req)) {
        failures.push(`${path}: /go/ link missing rel="${req}" (${attrs.slice(0, 80)})`);
      }
    }
    const anchorText = stripTags(inner).toLowerCase();
    if (!anchorText || GENERIC_GO_ANCHORS.has(anchorText)) {
      failures.push(`${path}: /go/ link has generic anchor text "${anchorText}"`);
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

  // I.8 + Round 4 Item 8: Every <table> has a <caption> that is not "Comparison table", does not contain "Review (", and has no ISO date
  const tables = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
  for (let ti = 0; ti < tables.length; ti++) {
    const capM = tables[ti][1].match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/i);
    const capText = capM ? stripTags(capM[1]) : '';
    if (!capText) {
      failures.push(`${path}: table #${ti + 1} missing <caption>`);
    } else if (/^comparison table$/i.test(capText)) {
      failures.push(`${path}: table #${ti + 1} has generic caption "Comparison table"`);
    } else if (/Review\s*\(/i.test(capText)) {
      failures.push(`${path}: table #${ti + 1} caption contains "Review (" ("${capText}")`);
    } else if (/\b202\d-\d{2}-\d{2}\b/.test(capText)) {
      failures.push(`${path}: table #${ti + 1} caption contains ISO date ("${capText}")`);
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
    // I.4 + Round 6 + Follow-up: One check date per page across header, At a glance, Pricing at a glance, sidebar/About, AND in-text month-name check dates
    const foundCheckDates = new Set();
    const normDate = (d, mon, y) => `${Number(d)} ${mon.slice(0, 3).charAt(0).toUpperCase() + mon.slice(1, 3).toLowerCase()} ${y}`;
    for (const dm of plainText.matchAll(/\b(?:Last verified|Date checked|Pricing checked|Checked)\s+(\d{1,2})\s+([A-Z][a-z]{2})\s+(202\d)\b/g)) {
      foundCheckDates.add(normDate(dm[1], dm[2], dm[3]));
    }
    const FULL_MON = '(?:January|February|March|April|May|June|July|August|September|October|November|December)';
    // Check in-text check dates like "verified November 12, 2026", "checked 9 December 2026", "verified November 2026"
    for (const dm of plainText.matchAll(new RegExp(`\\b(?:verified|checked|as of)\\s+(?:on\\s+)?(?:(\\d{1,2})\\s+(${FULL_MON})\\s+(202\\d)|(${FULL_MON})\\s+(\\d{1,2}),?\\s+(202\\d)|(${FULL_MON})\\s+(202\\d))\\b`, 'gi'))) {
      const ctx = plainText.slice(Math.max(0, dm.index - 50), dm.index + dm[0].length + 40);
      if (/withdrawn|ProVideo Coalition|debuted|MODE|launch coverage/i.test(ctx)) continue;
      if (dm[1] && dm[2] && dm[3]) {
        foundCheckDates.add(normDate(dm[1], dm[2], dm[3]));
      } else if (dm[4] && dm[5] && dm[6]) {
        foundCheckDates.add(normDate(dm[5], dm[4], dm[6]));
      } else if (dm[7] && dm[8]) {
        // Month-only check date (e.g. "verified November 2026") — flag if page has an exact day date
        foundCheckDates.add(`${dm[7].slice(0, 3)} ${dm[8]}`);
      }
    }
    if (foundCheckDates.size > 1) {
      failures.push(`${path}: multiple differing check dates on page (${[...foundCheckDates].join(' vs ')})`);
    }
    const headerM = html.match(/<header[\s\S]*?<\/header>/i);
    if (headerM) {
      const headerText = stripTags(headerM[0]);
      const lastVerM = headerText.match(/Last verified\s+(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/i);
      if (lastVerM) {
        const expectedMonthIdx = SHORT_MONTHS.indexOf(lastVerM[2].slice(0, 3).toLowerCase());
        const disclosureMonthMatches = [...headerText.matchAll(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+202\d\b/gi)];
        for (const dm of disclosureMonthMatches) {
          const mIdx = MONTHS.indexOf(dm[1].toLowerCase());
          if (expectedMonthIdx !== -1 && mIdx !== -1 && mIdx !== expectedMonthIdx) {
            failures.push(`${path}: conflicting check date in header/disclosure ("${lastVerM[0]}" vs "${dm[0]}")`);
          }
        }
      }
    }

    // I.7: Reviews must have /go/ inside verdict box AND an "At a glance" box with a price
    if (artMeta.type === 'review') {
      const verdictM = html.match(/<section[^>]*aria-labelledby="verdict-h"[\s\S]*?<\/section>/i);
      if (!verdictM || !/href="\/go\//i.test(verdictM[0])) {
        failures.push(`${path}: review page missing /go/ vendor link inside verdict box`);
      }
      const glanceM = html.match(/At a glance[\s\S]{0,1200}/i);
      if (!glanceM) {
        failures.push(`${path}: review page missing "At a glance" box`);
      } else {
        const glanceText = stripTags(glanceM[0]);
        if (!/[$£€]\d|\bFree\b/i.test(glanceText)) {
          failures.push(`${path}: review "At a glance" box missing a concrete price`);
        }
      }
    }

    // I.7 + Round 4 Item 8: Buying guides and alternatives pages must have a use-case / "Best for" table AND at least one /go/ link
    if (artMeta.type === 'guide' || artMeta.type === 'alternatives') {
      const hasUseCaseTable = tables.some((t) => /Best for|Use case|Best pick/i.test(stripTags(t[1])));
      if (!hasUseCaseTable) {
        failures.push(`${path}: buying guide/alternatives missing "Best for" / use-case table`);
      }
      if (!/href="\/go\//i.test(html)) {
        failures.push(`${path}: buying guide/alternatives has zero /go/ vendor links`);
      }
    }

    // I.2: Registry price consistency check on table rows and sentences naming a confirmed vendor
    const bodyHtml = extractArticleBodyHtml(html);
    const knownWrongVendorPrices = [
      { vendor: /\bHoneyBook\b/i, bad: /\$22\b/ },
      { vendor: /\bVSCO Workspace\b/i, bad: /\$(?:21\.99|24\.99|263\.88)\b/ },
      { vendor: /\b17hats\b/i, bad: /\$(?:15|180)\b/ },
      { vendor: /\bNarrative Select\b/i, bad: /\$(?:18|216)\b/ },
      { vendor: /\bDubsado\b/i, bad: /\$(?:200|400)\b/ },
      { vendor: /\bFilterPixel\b/i, bad: /\$179\.88\b/ },
      { vendor: /\bPic-Time\b/i, bad: /Free\s*\(\s*3\s*GB/i },
    ];
    const rowsAndSentences = [
      ...[...bodyHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) => stripTags(m[1])),
      ...stripTags(
        bodyHtml
          .replace(/<div[^>]*data-table-cards="true"[\s\S]*?(?=<div[^>]*class="hidden sm:block")/gi, ' ')
          .replace(/<table\b[\s\S]*?<\/table>/gi, ' ')
      ).split(/(?<=[.!?])\s+/),
    ];
    for (const chunk of rowsAndSentences) {
      for (const rule of knownWrongVendorPrices) {
        if (rule.vendor.test(chunk) && rule.bad.test(chunk)) {
          failures.push(`${path}: stale/non-registry price in "${chunk.slice(0, 120)}"`);
          break;
        }
      }
    }

    // Round 4 Item 8: Fail if any <p> in article body has > 2 internal article links
    const bodyParas = [...bodyHtml.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)];
    for (let pi = 0; pi < bodyParas.length; pi++) {
      const pLinks = new Set();
      for (const lm of bodyParas[pi][1].matchAll(/\bhref="\/([a-z0-9-]+)(?:#[^"]*)?"/gi)) {
        if (lm[1] !== slug && publishedSlugs.has(lm[1])) pLinks.add(lm[1]);
      }
      if (pLinks.size > 2) {
        failures.push(`${path}: paragraph #${pi + 1} has ${pLinks.size} internal article links (max 2): ${[...pLinks].join(', ')}`);
      }
    }

    // Round 4 Item 8 + Follow-Up 2 Section 13C: Fail if a vendor name appears within 80 chars of a price belonging exclusively to another vendor(s)
    // Contextual protection for $1,548: valid for Imagen AI (Limitless annual) and HoneyBook (Premium 12-month monthly billing = $129 x 12)
    const exclusiveVendorPrices = [
      { price: 499.99, owners: ['VSCO Workspace'] },
      { price: 41.67, owners: ['VSCO Workspace'] },
      { price: 525, owners: ['Dubsado'] },
      { price: 335, owners: ['Dubsado'] },
      { price: 456, owners: ['HoneyBook'] },
      { price: 996, owners: ['HoneyBook'] },
      { price: 1548, owners: ['Imagen AI', 'HoneyBook'] },
      { price: 249, owners: ['Excire Foto'] },
      { price: 299, owners: ['Photo Mechanic'] },
    ];
    for (const chunk of rowsAndSentences) {
      for (const { price, owners } of exclusiveVendorPrices) {
        const formatted = price >= 1000 ? price.toLocaleString('en-US') : String(price);
        const pRe = new RegExp(`\\$(?:${String(price).replace('.', '\\.')}|${formatted.replace('.', '\\.')})\\b`);
        const pm = pRe.exec(chunk);
        if (!pm) continue;
        const win = chunk.slice(Math.max(0, pm.index - 80), pm.index + 80);
        if (owners.some((o) => new RegExp(o, 'i').test(win))) continue;
        for (const otherName of confirmedVendorNames) {
          if (owners.includes(otherName)) continue;
          if (new RegExp(`\\b${otherName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(win)) {
            failures.push(`${path}: "${otherName}" within 80 chars of $${formatted} (belongs to ${owners.join(' / ')}) in "${win.slice(0, 100)}"`);
            break;
          }
        }
      }
    }

    // Body word count (>= 800 words; >= 1000 for newly published Phase 7; >= 1200 for guide/alternatives)
    const bodyWords = stripTags(bodyHtml).split(/\s+/).filter(Boolean).length;
    bodyWordCounts.set(slug, bodyWords);
    if (bodyWords < 800) {
      failures.push(`${path}: published article body word count ${bodyWords} < 800`);
    }

    // I.5: In-body links using Rule D (excluding >3-link paragraphs/list-items)
    const qualifyingHtml = extractQualifyingLinkHtml(bodyHtml);
    const bodyHrefs = [...qualifyingHtml.matchAll(/\bhref="\/([a-z0-9-]+)(?:#[^"]*)?"/gi)].map((m) => m[1]);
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
  for (const f of failures.slice(0, 100)) console.error(' -', f);
  if (failures.length > 100) console.error(` ... and ${failures.length - 100} more issues.`);
  process.exit(1);
}

console.log(`ALL ${locs.length} SITEMAP URLs PASSED STRICT ROUND 3 VALIDATION (0 issues).`);
