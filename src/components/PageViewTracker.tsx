'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { clearMeasurementState, trackEvent } from '@/lib/analytics';
import {
  applyRemoteConsentSync,
  CONSENT_CHANGE_EVENT,
  CONSENT_SYNC_CHANNEL,
  CONSENT_TAB_ID,
  ConsentChoice,
  hasMeasurementConsent,
} from '@/lib/consent';

export function PageViewTracker() {
  const pathname = usePathname();
  const lastRecordedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/embed')) return;
    if (!hasMeasurementConsent()) return;
    if (lastRecordedPathRef.current === pathname) return;

    lastRecordedPathRef.current = pathname;
    trackEvent('page_view', { page: pathname });
  }, [pathname]);

  useEffect(() => {
    const onConsentChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ choice?: ConsentChoice; source?: 'local' | 'remote' }>).detail;
      const choice = detail?.choice;
      if (choice === 'decline') {
        lastRecordedPathRef.current = null;
        clearMeasurementState();
        return;
      }
      if (choice === 'allow' && detail?.source === 'local') {
        const current = window.location.pathname || '/';
        if (current.startsWith('/embed')) return;
        if (lastRecordedPathRef.current === current) return;
        lastRecordedPathRef.current = current;
        trackEvent('page_view', { page: current });
      }
    };

    window.addEventListener(CONSENT_CHANGE_EVENT, onConsentChange);

    // Synchronize withdrawal/acceptance across open tabs immediately
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(CONSENT_SYNC_CHANNEL);
        channel.onmessage = (ev: MessageEvent) => {
          const data = ev.data as {
            type?: string;
            choice?: ConsentChoice;
            senderTabId?: string;
          } | null;
          if (data?.senderTabId && data.senderTabId === CONSENT_TAB_ID) return;
          if (data?.type === 'consent' && (data.choice === 'allow' || data.choice === 'decline')) {
            if (data.choice === 'decline') {
              lastRecordedPathRef.current = null;
              clearMeasurementState();
            }
            applyRemoteConsentSync(data.choice);
          }
        };
      } catch {}
    }

    return () => {
      window.removeEventListener(CONSENT_CHANGE_EVENT, onConsentChange);
      try {
        channel?.close();
      } catch {}
    };
  }, []);

  return null;
}
