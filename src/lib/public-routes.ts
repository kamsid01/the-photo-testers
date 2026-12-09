import siteRaw from '@/data/site.json';

const STATIC_PUBLIC_PATHS = [
  '/',
  '/about',
  '/how-we-review',
  '/affiliate-disclosure',
  '/privacy',
  '/terms',
  '/cookies',
  '/legal',
  '/contact',
  '/blog',
  '/tools',
  '/tools/pricing-calculator',
  '/tools/culling-tool-finder',
  '/tools/gallery-cost-calculator',
];

const KNOWN_PUBLIC_PATHS: ReadonlySet<string> = (() => {
  const set = new Set<string>(STATIC_PUBLIC_PATHS);
  const articles = (siteRaw as { articles?: Array<{ slug?: string }> }).articles || [];
  for (const a of articles) {
    if (a.slug) set.add(`/${a.slug}`);
  }
  const categories = (siteRaw as { categories?: Array<{ slug?: string }> }).categories || [];
  for (const c of categories) {
    if (c.slug) set.add(`/category/${c.slug}`);
  }
  return set;
})();

/**
 * Strips query/hash, normalizes trailing slashes, and maps any unknown/unrecognized
 * route (such as a 404 containing personal or private URL text) to the fixed "/404" label.
 */
export function normalizePublicPagePath(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '/404';
  const base = raw.split('?')[0].split('#')[0].trim();
  if (!base.startsWith('/')) return '/404';
  const normalized = base.length > 1 && base.endsWith('/') ? base.slice(0, -1) : base;
  return KNOWN_PUBLIC_PATHS.has(normalized) ? normalized : '/404';
}

const HOSTNAME_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const INTERNAL_REF_TOKENS = new Set(['embed', 'custom_hash', 'named_example', 'verdict', 'table', 'body', 'footer']);

/**
 * Extracts only a valid lowercase hostname from a referrer URL (or accepts a small
 * set of known internal non-PII ref tokens). Discards emails, paths, queries, and malformed strings.
 */
export function sanitizeReferrerHost(raw?: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return undefined;

  if (INTERNAL_REF_TOKENS.has(trimmed)) {
    return trimmed;
  }

  let candidate = trimmed.toLowerCase();
  if (/^https?:\/\//i.test(candidate)) {
    try {
      const parsed = new URL(candidate);
      if (parsed.username || parsed.password) return undefined;
      candidate = parsed.hostname.toLowerCase();
    } catch {
      return undefined;
    }
  }

  if (HOSTNAME_RE.test(candidate)) {
    return candidate.slice(0, 120);
  }
  return undefined;
}

const PARTNER_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,47}$/;

/**
 * Accepts only clean alphanumeric/hyphen/underscore partner identifiers.
 * Discards URLs, domains, emails, paths, and malformed tokens.
 */
export function sanitizePartnerCode(raw?: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!PARTNER_RE.test(trimmed)) return undefined;
  return trimmed;
}
