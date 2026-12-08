'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { clearMeasurementState } from '@/lib/analytics';
import {
  CONSENT_CHANGE_EVENT,
  ConsentChoice,
  ConsentOpenerKind,
  OPEN_COOKIE_SETTINGS_EVENT,
  readConsentState,
  saveConsentChoice,
} from '@/lib/consent';

export function ConsentManager() {
  const [hydrated, setHydrated] = useState(false);
  const [savedChoice, setSavedChoice] = useState<ConsentChoice | null>(null);
  const [dismissedForSession, setDismissedForSession] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftAllow, setDraftAllow] = useState(false);
  const [userTouchedSwitch, setUserTouchedSwitch] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [useInFlowBanner, setUseInFlowBanner] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const bannerRef = useRef<HTMLElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const openerKindRef = useRef<ConsentOpenerKind>('other');

  useEffect(() => {
    const syncViewportMode = () => {
      // Use in-flow banner on short (e.g. 568x320 landscape) or narrow (<= 480px) screens
      // so the banner never overlaps the sticky header or blocks footer controls.
      setUseInFlowBanner(window.innerHeight <= 520 || window.innerWidth <= 480);
    };

    const initial = readConsentState();
    setSavedChoice(initial);
    setDraftAllow(initial === 'allow');
    syncViewportMode();
    setHydrated(true);

    const onOpenSettings = (ev: Event) => {
      const detail = (
        ev as CustomEvent<{ opener?: HTMLElement | null; openerKind?: ConsentOpenerKind }>
      ).detail;
      openerRef.current = detail?.opener ?? (document.activeElement as HTMLElement | null);
      openerKindRef.current = detail?.openerKind ?? 'other';
      const current = readConsentState();
      setSavedChoice(current);
      setDraftAllow(current === 'allow');
      setUserTouchedSwitch(false);
      setSettingsOpen(true);
    };

    const onConsentChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ choice?: ConsentChoice; source?: 'local' | 'remote' }>)
        .detail;
      const choice = detail?.choice;
      if (choice === 'allow' || choice === 'decline') {
        setSavedChoice(choice);
        setDraftAllow(choice === 'allow');
        setUserTouchedSwitch(false);
        if (choice === 'decline') {
          clearMeasurementState();
        }
      }
    };

    // Re-sync live cookie state on tab focus / visibilitychange (handles browsers without BroadcastChannel)
    const onTabFocus = () => {
      const live = readConsentState();
      if (live === 'decline') {
        clearMeasurementState();
        setSavedChoice('decline');
        setDraftAllow(false);
        setUserTouchedSwitch(false);
      } else if (live === 'allow') {
        setSavedChoice('allow');
      }
    };

    window.addEventListener('resize', syncViewportMode);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
    window.addEventListener(CONSENT_CHANGE_EVENT, onConsentChange);
    window.addEventListener('focus', onTabFocus);
    document.addEventListener('visibilitychange', onTabFocus);
    return () => {
      window.removeEventListener('resize', syncViewportMode);
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
      window.removeEventListener(CONSENT_CHANGE_EVENT, onConsentChange);
      window.removeEventListener('focus', onTabFocus);
      document.removeEventListener('visibilitychange', onTabFocus);
    };
  }, []);

  const restoreFocusAfterClose = useCallback(
    (didSave: boolean) => {
      const opener = openerRef.current;
      const kind = openerKindRef.current;
      openerRef.current = null;
      openerKindRef.current = 'other';

      setTimeout(() => {
        if (!didSave && kind === 'banner') {
          // Banner remounts when closing without saving; return focus to its Cookie settings button
          const bannerBtn = document.querySelector<HTMLElement>('[data-testid="banner-settings"]');
          if (bannerBtn) {
            bannerBtn.focus();
            return;
          }
        }
        if (didSave && kind === 'banner') {
          // Saving removes the banner; move focus to a logical, persistent control
          const persistent =
            document.querySelector<HTMLElement>('[data-testid="page-cookie-settings"]') ||
            document.querySelector<HTMLElement>('[data-testid="footer-cookie-settings"]') ||
            document.getElementById('main-content');
          if (persistent) {
            persistent.focus({ preventScroll: true });
            return;
          }
        }
        if (opener && typeof opener.focus === 'function' && document.contains(opener)) {
          opener.focus();
        }
      }, 0);
    },
    []
  );

  const closeWithoutSaving = useCallback(() => {
    const live = readConsentState();
    setSettingsOpen(false);
    setSavedChoice(live);
    setDraftAllow(live === 'allow');
    setUserTouchedSwitch(false);
    restoreFocusAfterClose(false);
  }, [restoreFocusAfterClose]);

  const applyChoice = useCallback(
    (requestedChoice: ConsentChoice, isSaveButton = false) => {
      // Stale-save guard: if another tab withdrew consent while this dialog stayed open,
      // clicking Save choices without freshly toggling the switch must NOT re-enable measurement.
      const liveNow = readConsentState();
      let effectiveChoice: ConsentChoice = requestedChoice;
      if (isSaveButton && requestedChoice === 'allow' && liveNow !== 'allow' && !userTouchedSwitch) {
        effectiveChoice = 'decline';
      }

      if (effectiveChoice === 'decline') {
        clearMeasurementState();
      }

      const result = saveConsentChoice(effectiveChoice);
      setDismissedForSession(true);
      setSettingsOpen(false);
      setUserTouchedSwitch(false);

      if (!result.persisted) {
        if (effectiveChoice === 'decline') {
          setSavedChoice('decline');
          setDraftAllow(false);
          setStatusNotice(
            'Optional measurement is off for this session, but this browser could not save your cookie preference for future visits.'
          );
        } else {
          setSavedChoice('decline');
          setDraftAllow(false);
          setStatusNotice(
            'This browser could not save your cookie preference, so optional measurement stays off.'
          );
        }
      } else {
        setSavedChoice(effectiveChoice);
        setDraftAllow(effectiveChoice === 'allow');
        setStatusNotice(null);
      }

      restoreFocusAfterClose(true);
    },
    [restoreFocusAfterClose, userTouchedSwitch]
  );

  // Focus management, focus trap, and Escape handling for settings dialog
  useEffect(() => {
    if (!settingsOpen) return;

    const dialog = dialogRef.current;
    const getFocusables = () =>
      dialog
        ? Array.from(
            dialog.querySelectorAll<HTMLElement>(
              'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          )
        : [];

    const initialFocusables = getFocusables();
    if (initialFocusables.length > 0) {
      initialFocusables[0].focus();
    } else if (dialog) {
      dialog.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeWithoutSaving();
        return;
      }
      if (e.key === 'Tab') {
        const list = getFocusables();
        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen, closeWithoutSaving]);

  const showBanner = hydrated && savedChoice === null && !dismissedForSession && !settingsOpen;

  // Only add body bottom padding when the banner is fixed (desktop/tablet)
  useEffect(() => {
    if (!showBanner || useInFlowBanner) {
      document.body.style.paddingBottom = '';
      return;
    }
    const syncPadding = () => {
      const h = bannerRef.current?.offsetHeight || 0;
      document.body.style.paddingBottom = h > 0 ? `${h + 16}px` : '';
    };
    syncPadding();
    window.addEventListener('resize', syncPadding);
    return () => {
      window.removeEventListener('resize', syncPadding);
      document.body.style.paddingBottom = '';
    };
  }, [showBanner, useInFlowBanner]);

  if (!hydrated) return null;

  return (
    <>
      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          data-testid="consent-storage-notice"
          className="border-b border-[#E7D9BC] bg-[#FBF7EF] text-[#4F3A12]"
        >
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 md:px-10 py-2.5 flex items-center justify-between gap-3 text-[14px] leading-[1.45]">
            <p className="m-0">{statusNotice}</p>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              aria-label="Dismiss privacy notice"
              className="shrink-0 px-2 py-1 text-[13px] font-semibold text-[#4F3A12] bg-transparent border border-[#D8C59E] rounded cursor-pointer hover:bg-[#F3E9D4]"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {showBanner && (
        <aside
          ref={bannerRef}
          role="region"
          aria-label="Cookie preference banner"
          data-testid="cookie-banner"
          data-banner-mode={useInFlowBanner ? 'in-flow' : 'fixed'}
          className={
            useInFlowBanner
              ? 'relative z-20 border-b border-[#D6D9D1] bg-[#FAF9F6]'
              : 'fixed bottom-0 left-0 right-0 z-40 border-t border-[#D6D9D1] bg-[#FAF9F6] shadow-[0_-6px_24px_rgba(32,34,31,0.08)]'
          }
        >
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 md:px-10 py-3 sm:py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="min-w-0 max-w-[680px]">
              <h2 className="m-0 mb-1 font-serif font-medium text-[19px] sm:text-[20px] leading-[1.2] text-[#20221F]">
                May we measure site use?
              </h2>
              <p className="m-0 text-[14px] sm:text-[14.5px] leading-[1.48] text-[#4A4E49]">
                With your permission, we count page visits and tool use to see which guides and
                calculators readers find useful. We leave the figures you enter out of these events.
                You can use the whole site either way.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap items-stretch sm:items-center gap-2 shrink-0">
              <div className="grid grid-cols-1 sm:flex gap-2">
                <button
                  type="button"
                  data-testid="banner-accept"
                  onClick={() => applyChoice('allow', false)}
                  className="h-11 px-4 rounded border border-[#20221F] bg-[#20221F] text-[#FAF9F6] font-semibold text-[14.5px] cursor-pointer hover:bg-[#3159D7] hover:border-[#3159D7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3159D7] transition-colors whitespace-nowrap"
                >
                  Accept measurement
                </button>
                <button
                  type="button"
                  data-testid="banner-decline"
                  onClick={() => applyChoice('decline', false)}
                  className="h-11 px-4 rounded border border-[#20221F] bg-[#20221F] text-[#FAF9F6] font-semibold text-[14.5px] cursor-pointer hover:bg-[#3159D7] hover:border-[#3159D7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3159D7] transition-colors whitespace-nowrap"
                >
                  Decline measurement
                </button>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-3 pt-0.5 sm:pt-0 sm:pl-1">
                <button
                  type="button"
                  data-testid="banner-settings"
                  onClick={(e) => {
                    openerRef.current = e.currentTarget;
                    openerKindRef.current = 'banner';
                    setDraftAllow(false);
                    setUserTouchedSwitch(false);
                    setSettingsOpen(true);
                  }}
                  className="bg-transparent border-0 p-1 text-[14.5px] font-medium text-[#20221F] underline cursor-pointer hover:text-[#3159D7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3159D7] whitespace-nowrap"
                >
                  Cookie settings
                </button>
                <Link
                  href="/cookies"
                  className="p-1 text-[14.5px] font-medium text-[#3159D7] underline hover:text-[#20221F] whitespace-nowrap"
                >
                  Cookie Policy
                </Link>
              </div>
            </div>
          </div>
        </aside>
      )}

      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#20221F]/45 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeWithoutSaving();
            }
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-settings-title"
            tabIndex={-1}
            data-testid="cookie-settings-dialog"
            className="w-full max-w-[540px] max-h-[92vh] overflow-y-auto bg-[#FAF9F6] border border-[#D6D9D1] rounded-md p-5 sm:p-7 shadow-xl outline-none"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <h2
                id="cookie-settings-title"
                className="m-0 font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]"
              >
                Cookie settings
              </h2>
              <button
                type="button"
                aria-label="Close cookie settings"
                data-testid="settings-close"
                onClick={closeWithoutSaving}
                className="h-9 w-9 flex items-center justify-center rounded border border-[#DFE2DB] bg-white text-[#20221F] text-[20px] leading-none cursor-pointer hover:border-[#20221F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3159D7]"
              >
                ×
              </button>
            </div>

            <div className="space-y-3.5 mb-6">
              <div className="p-4 bg-white border border-[#DFE2DB] rounded">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span className="font-semibold text-[15.5px] text-[#20221F]">
                    Required preference
                  </span>
                  <span className="text-[13px] font-semibold text-[#60645F]">Always active</span>
                </div>
                <p className="m-0 text-[14.5px] leading-[1.5] text-[#4A4E49]">
                  Remembers the choice you save in this browser for up to 180 days.
                </p>
              </div>

              <div className="p-4 bg-white border border-[#DFE2DB] rounded">
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <label
                    htmlFor="tpt-optional-measurement-switch"
                    className="font-semibold text-[15.5px] text-[#20221F] cursor-pointer"
                  >
                    Optional site measurement
                  </label>
                  <button
                    id="tpt-optional-measurement-switch"
                    type="button"
                    role="switch"
                    aria-checked={draftAllow}
                    data-testid="settings-measurement-switch"
                    onClick={() => {
                      setDraftAllow((prev) => !prev);
                      setUserTouchedSwitch(true);
                    }}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3159D7] ${
                      draftAllow
                        ? 'bg-[#3159D7] border-[#3159D7]'
                        : 'bg-[#DFE2DB] border-[#B9BDB4]'
                    }`}
                  >
                    <span className="sr-only">Toggle optional site measurement</span>
                    <span
                      aria-hidden="true"
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        draftAllow ? 'translate-x-6' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
                <p className="m-0 text-[14.5px] leading-[1.5] text-[#4A4E49]">
                  Counts visits and selected tool actions. Some tools use a temporary flag to count
                  an action once per tab session.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <button
                type="button"
                data-testid="settings-save"
                onClick={() => applyChoice(draftAllow ? 'allow' : 'decline', true)}
                className="h-11 px-5 rounded border border-[#20221F] bg-[#20221F] text-[#FAF9F6] font-semibold text-[15px] cursor-pointer hover:bg-[#3159D7] hover:border-[#3159D7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3159D7] transition-colors"
              >
                Save choices
              </button>
              <button
                type="button"
                data-testid="settings-decline"
                onClick={() => applyChoice('decline', false)}
                className="h-11 px-5 rounded border border-[#20221F] bg-white text-[#20221F] font-semibold text-[15px] cursor-pointer hover:bg-[#F1EFE9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3159D7] transition-colors"
              >
                Decline measurement
              </button>
            </div>

            <p className="m-0 mt-4 text-[13.5px] text-[#60645F]">
              Read our{' '}
              <Link
                href="/cookies"
                onClick={closeWithoutSaving}
                className="text-[#3159D7] underline hover:text-[#20221F]"
              >
                Cookie Policy
              </Link>{' '}
              for full details.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
