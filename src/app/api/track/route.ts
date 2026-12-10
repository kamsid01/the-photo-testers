import { NextRequest, NextResponse } from 'next/server';
import { CONSENT_COOKIE_NAME, parseConsentCookieValue } from '@/lib/consent';
import {
  normalizePublicPagePath,
  sanitizePartnerCode,
  sanitizeReferrerHost,
} from '@/lib/public-routes';

const ALLOWED_EVENTS = new Set([
  'page_view',
  'pricing_estimate_used',
  'comparison_estimate_used',
  'share_link_copied',
  'widget_referral',
  'outbound_click',
]);

export async function POST(req: NextRequest) {
  // Server-side consent gate: independently ignore requests without a valid allow preference
  const cookieRaw = req.cookies.get(CONSENT_COOKIE_NAME)?.value;
  if (parseConsentCookieValue(cookieRaw) !== 'allow') {
    return NextResponse.json({ ok: true, ignored: true, reason: 'consent_required' }, { status: 202 });
  }

  try {
    const raw = await req.json();
    const event = typeof raw?.event === 'string' ? raw.event : '';
    const rawPage = typeof raw?.page === 'string' ? raw.page.split('?')[0].split('#')[0] : '';

    if (!ALLOWED_EVENTS.has(event) || !rawPage || !rawPage.startsWith('/')) {
      return NextResponse.json({ ok: false, error: 'Invalid event payload' }, { status: 400 });
    }

    // Never accept optional measurement events from embedded widget routes
    if (rawPage.startsWith('/embed')) {
      return NextResponse.json({ ok: true, ignored: true }, { status: 202 });
    }

    // Allowlist known public page paths only; map any unknown path to fixed "/404"
    const page = normalizePublicPagePath(rawPage);
    // Extract only hostname from referrer URLs; discard malformed partner codes
    const ref = sanitizeReferrerHost(raw?.ref);
    const partner = sanitizePartnerCode(raw?.partner);

    // Always generate timestamp on the server; never log client-supplied ts, financials, or PII
    const cleanPayload = {
      event,
      page,
      ...(ref ? { ref } : {}),
      ...(partner ? { partner } : {}),
      ts: new Date().toISOString(),
    };

    console.info('[pt-measure]', JSON.stringify(cleanPayload));

    return NextResponse.json({ ok: true, accepted: cleanPayload }, { status: 202 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Malformed JSON' }, { status: 400 });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    mode: 'first-party-opt-in',
    allowedEvents: Array.from(ALLOWED_EVENTS),
  });
}
