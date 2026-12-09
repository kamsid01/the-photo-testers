#!/usr/bin/env node
/**
 * Submits URLs modified within the last 48 hours from the live sitemap.xml to IndexNow.
 * Used by .github/workflows/indexnow.yml after production deployments (Phase 1, Fix 1.7).
 */
const host = 'www.thephototesters.com';
const key = process.env.INDEXNOW_KEY;

if (!key) {
  console.log('INDEXNOW_KEY not set; skipping IndexNow submission.');
  process.exit(0);
}

const xmlRes = await fetch(`https://${host}/sitemap.xml`);
if (!xmlRes.ok) {
  console.error(`Failed to fetch sitemap.xml: HTTP ${xmlRes.status}`);
  process.exit(1);
}

const xml = await xmlRes.text();
const since = Date.now() - 2 * 86400000;
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g)]
  .filter(([, , modified]) => Date.parse(modified) >= since)
  .map(([, loc]) => loc);

if (urlList.length === 0) {
  console.log('IndexNow: no URLs modified in the last 48 hours.');
  process.exit(0);
}

const keyCheck = await fetch(`https://${host}/${key}.txt`);
const keyBody = keyCheck.ok ? await keyCheck.text() : '';
if (!keyCheck.ok || keyBody !== key) {
  console.error('IndexNow key file verification failed; aborting submission.');
  process.exit(1);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList,
  }),
});

console.log('IndexNow', res.status, urlList);
if (res.status !== 200 && res.status !== 202) {
  process.exit(1);
}
