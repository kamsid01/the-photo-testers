import { hasMeasurementConsent } from '@/lib/consent';
import {
  normalizePublicPagePath,
  sanitizePartnerCode,
  sanitizeReferrerHost,
} from '@/lib/public-routes';

export type TrackEventName =
  | 'page_view'
  | 'pricing_estimate_used'
  | 'comparison_estimate_used'
  | 'share_link_copied'
  | 'widget_referral'
  | 'outbound_click';

export interface TrackPayload {
  event: TrackEventName;
  page: string;
  ref?: string;
  partner?: string;
}

const ALLOWED_EVENTS = new Set<TrackEventName>([
  'page_view',
  'pricing_estimate_used',
  'comparison_estimate_used',
  'share_link_copied',
  'widget_referral',
  'outbound_click',
]);

// In-memory guard against React StrictMode / rapid re-render double firing
const firedInMemory = new Set<string>();
let lastPageViewPath: string | null = null;
let lastPageViewTime = 0;

/**
 * Clears this site's optional measurement flags (pt_evt:*) and in-memory state
 * in the current tab while preserving all unrelated browser storage.
 */
export function clearMeasurementState(): void {
  firedInMemory.clear();
  lastPageViewPath = null;
  lastPageViewTime = 0;

  if (typeof window === 'undefined') return;

  try {
    const w = window as unknown as { __ptEvents?: TrackPayload[] };
    if (Array.isArray(w.__ptEvents)) {
      w.__ptEvents = [];
    }
  } catch {}

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i++) {
      const k = window.sessionStorage.key(i);
      if (k && k.startsWith('pt_evt:')) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.sessionStorage.removeItem(k);
    }
  } catch {}
}

function sendPayload(payload: TrackPayload) {
  if (typeof window === 'undefined') return;
  if (!hasMeasurementConsent()) return;

  const body = JSON.stringify(payload);

  // Expose lightweight debug queue on window for transparent QA verification
  try {
    const w = window as unknown as { __ptEvents?: TrackPayload[] };
    if (!w.__ptEvents) w.__ptEvents = [];
    w.__ptEvents.push(payload);
  } catch {}

  // Use fetch with keepalive + referrerPolicy: 'no-referrer' (instead of sendBeacon)
  // so private paths or queries never leak into the HTTP Referer header on /api/track.
  try {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'same-origin',
      referrerPolicy: 'no-referrer',
    }).catch(() => {});
  } catch {}
}

/**
 * Sends a first-party, opt-in measurement event only when valid consent is present.
 * Maps unrecognized paths to "/404", extracts only referrer hostnames, validates partner codes,
 * and lets the server generate timestamps.
 */
export function trackEvent(
  event: TrackEventName,
  opts?: { page?: string; ref?: string | null; partner?: string | null }
) {
  if (typeof window === 'undefined') return;
  if (!ALLOWED_EVENTS.has(event)) return;

  const rawCurrent = (window.location.pathname || '/').split('?')[0].split('#')[0];
  const rawPage = (opts?.page || rawCurrent).split('?')[0].split('#')[0];

  // Keep optional measurement off inside third-party calculator embeds
  if (rawCurrent.startsWith('/embed') || rawPage.startsWith('/embed')) {
    return;
  }

  // Require valid opt-in consent before any tracking work
  if (!hasMeasurementConsent()) {
    return;
  }

  // Allowlist known public paths; map unknown/404 paths to fixed "/404" label
  const page = normalizePublicPagePath(rawPage);

  if (event === 'page_view') {
    const now = Date.now();
    if (lastPageViewPath === page && now - lastPageViewTime < 1500) {
      return;
    }
    lastPageViewPath = page;
    lastPageViewTime = now;
  }

  let ref = sanitizeReferrerHost(opts?.ref);
  if (!ref && document.referrer) {
    try {
      const u = new URL(document.referrer);
      if (u.origin !== window.location.origin) {
        ref = sanitizeReferrerHost(u.hostname);
      }
    } catch {}
  }

  const partner = sanitizePartnerCode(opts?.partner);

  const payload: TrackPayload = {
    event,
    page,
    ...(ref ? { ref } : {}),
    ...(partner ? { partner } : {}),
  };

  sendPayload(payload);
}

/**
 * Counts an interaction at most once per tab session for a given (event, page) pair,
 * strictly gated on active opt-in consent before reading or writing sessionStorage.
 */
export function trackOncePerSession(
  event: Exclude<TrackEventName, 'page_view'>,
  opts?: { page?: string; ref?: string | null; partner?: string | null }
) {
  if (typeof window === 'undefined') return;

  const rawCurrent = (window.location.pathname || '/').split('?')[0].split('#')[0];
  const rawPage = (opts?.page || rawCurrent).split('?')[0].split('#')[0];

  // Keep optional measurement off inside third-party calculator embeds
  if (rawCurrent.startsWith('/embed') || rawPage.startsWith('/embed')) {
    return;
  }

  // Gate strictly before touching sessionStorage or firedInMemory
  if (!hasMeasurementConsent()) {
    return;
  }

  const page = normalizePublicPagePath(rawPage);
  const partner = sanitizePartnerCode(opts?.partner);
  const key = `pt_evt:${event}:${page}${partner ? `:${partner}` : ''}`;

  if (firedInMemory.has(key)) return;
  try {
    if (window.sessionStorage.getItem(key) === '1') {
      firedInMemory.add(key);
      return;
    }
    window.sessionStorage.setItem(key, '1');
  } catch {}

  firedInMemory.add(key);
  trackEvent(event, { ...opts, page, partner });
}
