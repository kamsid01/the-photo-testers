'use client';

import React from 'react';
import { openCookieSettings } from '@/lib/consent';

interface CookieSettingsButtonProps {
  variant?: 'button' | 'footer-link' | 'inline-link';
  className?: string;
}

export function CookieSettingsButton({
  variant = 'button',
  className,
}: CookieSettingsButtonProps) {
  if (variant === 'footer-link') {
    return (
      <button
        type="button"
        data-testid="footer-cookie-settings"
        onClick={(e) => openCookieSettings(e.currentTarget, 'footer')}
        className={`pt-hover-blue pt-hover-light-underline ${className || ''}`}
        style={{
          background: 'none',
          border: 0,
          padding: 0,
          color: '#20221F',
          textDecoration: 'none',
          fontSize: '15px',
          fontFamily: 'inherit',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        Cookie settings
      </button>
    );
  }

  if (variant === 'inline-link') {
    return (
      <button
        type="button"
        onClick={(e) => openCookieSettings(e.currentTarget, 'page')}
        className={`bg-transparent border-0 p-0 text-[#3159D7] underline hover:text-[#20221F] cursor-pointer font-inherit text-[inherit] ${className || ''}`}
      >
        Cookie settings
      </button>
    );
  }

  return (
    <button
      type="button"
      data-testid="page-cookie-settings"
      onClick={(e) => openCookieSettings(e.currentTarget, 'page')}
      className={`h-11 px-5 rounded border border-[#20221F] bg-[#20221F] text-[#FAF9F6] font-semibold text-[15px] cursor-pointer hover:bg-[#3159D7] hover:border-[#3159D7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3159D7] transition-colors ${className || ''}`}
    >
      Cookie settings
    </button>
  );
}
