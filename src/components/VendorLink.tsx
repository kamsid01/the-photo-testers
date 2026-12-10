'use client';

import React from 'react';
import { vendors } from '@/data/vendors';
import { trackEvent } from '@/lib/analytics';

export interface VendorLinkProps {
  vendor: string;
  to?: 'pricing' | 'trial';
  position?: 'verdict' | 'table' | 'body' | 'footer';
  children: React.ReactNode;
  variant?: 'button' | 'inline';
  showCaption?: boolean;
}

export function VendorLink({
  vendor,
  to,
  position = 'body',
  children,
  variant = 'button',
  showCaption = true,
}: VendorLinkProps) {
  const v = vendors[vendor.toLowerCase()];
  if (!v) return null;

  const href = `/go/${v.id}${to ? `?to=${to}` : ''}`;
  const isAffiliate = Boolean(v.affiliateUrl);

  const handleClick = () => {
    trackEvent('outbound_click', {
      partner: v.id,
      ref: position,
    });
  };

  if (variant === 'inline') {
    return (
      <a
        href={href}
        rel="sponsored nofollow noopener"
        target="_blank"
        onClick={handleClick}
        className="text-[#3159D7] font-medium underline underline-offset-2 hover:text-[#20221F]"
      >
        {children}
      </a>
    );
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <a
        href={href}
        rel="sponsored nofollow noopener"
        target="_blank"
        onClick={handleClick}
        className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-[#20221F] text-white text-[15px] font-semibold no-underline hover:bg-[#3159D7] transition-colors"
      >
        {children}
      </a>
      {showCaption && (
        <span className="text-[12.5px] text-[#60645F]">
          {isAffiliate ? 'Affiliate link' : 'Vendor site'}
        </span>
      )}
    </span>
  );
}
