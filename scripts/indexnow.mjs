#!/usr/bin/env node

/**
 * scripts/indexnow.mjs
 *
 * Submits changed canonical URLs (or --all sitemap URLs) to IndexNow.
 * Protocol reference: https://www.indexnow.org/documentation
 *
 * Usage:
 *   npm run indexnow -- https://www.thephototesters.com/filterpixel-alternatives
 *   node scripts/indexnow.mjs https://www.thephototesters.com/filterpixel-alternatives
 *   node scripts/indexnow.mjs --all
 */

const HOST = 'www.thephototesters.com';
const KEY = '91de477695d340d9a5507098928c96ab';
const KEY_BYTES = Buffer.from(KEY, 'utf8');
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const KEY_FETCH_URL = process.env.INDEXNOW_KEY_URL || KEY_LOCATION;
const SITEMAP_URL = process.env.SITEMAP_URL || `https://${HOST}/sitemap.xml`;
const ENDPOINT = process.env.INDEXNOW_ENDPOINT || 'https://api.indexnow.org/indexnow';
const USAGE = 'Usage: node scripts/indexnow.mjs <canonical-url...> | --all';

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

async function fetchSitemapUrls(sitemapUrl) {
  console.log(`Fetching sitemap from: ${sitemapUrl}`);
  const response = await fetch(sitemapUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch sitemap (${response.status} ${response.statusText})`);
  }
  const xml = await response.text();
  const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/gs)];
  if (!matches.length) {
    throw new Error(`No <loc> entries found in sitemap at ${sitemapUrl}`);
  }
  return Array.from(new Set(matches.map((m) => decodeXmlEntities(m[1].trim())).filter(Boolean)));
}

async function verifyKeyFile() {
  console.log(`Verifying key file at: ${KEY_FETCH_URL}`);
  const res = await fetch(KEY_FETCH_URL, { redirect: 'manual' });
  const downloadedBytes = Buffer.from(await res.arrayBuffer());
  if (res.status === 200 && downloadedBytes.equals(KEY_BYTES)) {
    console.log(`✓ Key file verified byte-for-byte (HTTP 200, exact ${downloadedBytes.length} UTF-8 bytes)`);
    return true;
  }
  console.error(
    `✗ Key file verification failed: HTTP ${res.status}, received ${downloadedBytes.length} bytes (expected exact ${KEY_BYTES.length} UTF-8 bytes)`
  );
  return false;
}

function validateUrls(urls) {
  const valid = [];
  for (const raw of urls) {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' || parsed.host !== HOST) {
      throw new Error(`URL host mismatch: "${raw}" must use https://${HOST}`);
    }
    valid.push(parsed.href);
  }
  return Array.from(new Set(valid));
}

async function submitUrls(urls) {
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  };

  console.log(`Submitting ${urls.length} URL(s) to ${ENDPOINT}`);
  console.log(`Request payload: ${JSON.stringify(payload)}`);

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'User-Agent': 'ThePhotoTesters-IndexNow/1.0 (+https://www.thephototesters.com)',
    },
    body: JSON.stringify(payload),
  });

  const bodyText = await response.text();
  console.log(`Response: HTTP ${response.status} ${response.statusText}${bodyText ? ` — ${bodyText}` : ''}`);

  if (response.status !== 200 && response.status !== 202) {
    process.exit(1);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const flags = args.filter((a) => a.startsWith('--'));
  const unknownFlags = flags.filter((f) => f !== '--all');
  const useAll = flags.includes('--all');
  const cliUrls = args.filter((a) => !a.startsWith('--'));

  if (unknownFlags.length > 0 || (useAll && cliUrls.length > 0) || (!useAll && cliUrls.length === 0)) {
    console.error(USAGE);
    process.exit(1);
  }

  const keyOk = await verifyKeyFile();
  if (!keyOk) process.exit(1);

  const rawUrls = useAll ? await fetchSitemapUrls(SITEMAP_URL) : cliUrls;
  const urls = validateUrls(rawUrls);
  await submitUrls(urls);
}

main().catch((err) => {
  console.error('Fatal error:', err.message || err);
  process.exit(1);
});
