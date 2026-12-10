import { NextResponse } from 'next/server';
import { vendors } from '@/data/vendors';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ vendor: string }> }
) {
  const { vendor } = await params;
  const v = vendors[vendor.toLowerCase()];
  if (!v) {
    return new NextResponse('Not found', { status: 404 });
  }

  const to = new URL(req.url).searchParams.get('to');
  const direct =
    to === 'pricing' ? v.pricingUrl : to === 'trial' ? v.trialUrl : undefined;

  // Destination comes exclusively from the vetted vendor registry (never from request parameters)
  const destination = v.affiliateUrl ?? direct ?? v.url;
  const res = NextResponse.redirect(destination, 302);
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}
