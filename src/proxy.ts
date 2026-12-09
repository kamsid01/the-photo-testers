import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SKIP_PREFIXES = ['/_next', '/assets', '/api', '/go', '/og', '/media', '/fonts', '/screenshots'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const lower = pathname.toLowerCase();
  if (pathname !== lower) {
    const url = request.nextUrl.clone();
    url.pathname = lower;
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|assets|api|go|og|media|fonts|screenshots).*)'],
};
