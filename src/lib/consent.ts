export type ConsentChoice = 'allow' | 'decline';

export const CONSENT_COOKIE_NAME = 'tpt_privacy_choice';
export const CONSENT_VERSION = 'v1';
export const CONSENT_MAX_AGE_SECONDS = 180 * 24 * 60 * 60; // 180 days

export const CONSENT_CHANGE_EVENT = 'tpt-consent-change';
export const OPEN_COOKIE_SETTINGS_EVENT = 'tpt-open-cookie-settings';
export const CONSENT_SYNC_CHANNEL = 'tpt_privacy_sync';
export const CONSENT_TAB_ID =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `tab_${Math.random().toString(36).slice(2)}`;
const SESSION_DECLINE_OVERRIDE_KEY = 'tpt_privacy_session_override';

export type ConsentOpenerKind = 'banner' | 'footer' | 'page' | 'other';

export interface SaveConsentResult {
  choice: ConsentChoice;
  persisted: boolean;
}

// Session-scoped kill switch: if a reader declines when cookie writes fail silently
// (leaving an older v1:allow cookie readable), measurement stays OFF across full reloads
// in this tab session until a fresh explicit opt-in succeeds.
let sessionDeclinedOverride = false;

function isSessionDeclinedOverride(): boolean {
  if (sessionDeclinedOverride) return true;
  if (typeof window === 'undefined') return false;
  try {
    if (window.sessionStorage.getItem(SESSION_DECLINE_OVERRIDE_KEY) === 'decline') {
      sessionDeclinedOverride = true;
      return true;
    }
  } catch {}
  return false;
}

function setSessionDeclinedOverride(active: boolean, persistInSessionStorage: boolean): void {
  sessionDeclinedOverride = active;
  if (typeof window === 'undefined') return;
  try {
    if (active && persistInSessionStorage) {
      window.sessionStorage.setItem(SESSION_DECLINE_OVERRIDE_KEY, 'decline');
    } else {
      window.sessionStorage.removeItem(SESSION_DECLINE_OVERRIDE_KEY);
    }
  } catch {}
}

let syncChannel: BroadcastChannel | null = null;
function getSyncChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  if (!syncChannel) {
    try {
      syncChannel = new BroadcastChannel(CONSENT_SYNC_CHANNEL);
    } catch {
      return null;
    }
  }
  return syncChannel;
}

/**
 * Parses the versioned consent cookie value.
 * Missing, expired, malformed, or unknown-version values return null (measurement OFF).
 */
export function parseConsentCookieValue(raw?: string | null): ConsentChoice | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed === `${CONSENT_VERSION}:allow`) return 'allow';
  if (trimmed === `${CONSENT_VERSION}:decline`) return 'decline';
  return null;
}

/**
 * Reads the raw persisted tpt_privacy_choice cookie directly from document.cookie.
 */
export function readPersistedConsentCookie(): ConsentChoice | null {
  if (typeof document === 'undefined') return null;
  try {
    const cookies = document.cookie ? document.cookie.split(';') : [];
    for (const part of cookies) {
      const idx = part.indexOf('=');
      if (idx === -1) continue;
      const name = part.slice(0, idx).trim();
      if (name === CONSENT_COOKIE_NAME) {
        const value = decodeURIComponent(part.slice(idx + 1).trim());
        return parseConsentCookieValue(value);
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Reads the effective consent state in this tab, honoring the session decline override
 * even if the browser rejected overwriting an older v1:allow cookie.
 */
export function readConsentState(): ConsentChoice | null {
  if (isSessionDeclinedOverride()) return 'decline';
  return readPersistedConsentCookie();
}

/**
 * True only when the reader has an active, valid v1:allow preference AND has not
 * declined in this session.
 */
export function hasMeasurementConsent(): boolean {
  if (isSessionDeclinedOverride()) return false;
  return readPersistedConsentCookie() === 'allow';
}

/**
 * Applies a remote-tab consent update inside the current tab without writing cookies again.
 */
export function applyRemoteConsentSync(choice: ConsentChoice): void {
  if (choice === 'decline') {
    const staleAllowCookie = readPersistedConsentCookie() === 'allow';
    setSessionDeclinedOverride(true, staleAllowCookie);
  } else if (readPersistedConsentCookie() === 'allow') {
    setSessionDeclinedOverride(false, false);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<{ choice: ConsentChoice; source: 'remote' }>(CONSENT_CHANGE_EVENT, {
        detail: { choice, source: 'remote' },
      })
    );
  }
}

/**
 * Saves an explicit allow or decline choice in the first-party host-only cookie
 * with a 180-day lifetime, Path=/, SameSite=Lax, and Secure on HTTPS.
 * Verifies whether the cookie actually persisted and syncs other open tabs.
 */
export function saveConsentChoice(choice: ConsentChoice): SaveConsentResult {
  if (typeof document === 'undefined') {
    return { choice, persisted: false };
  }

  // Immediately enforce decline in-memory before touching cookies
  if (choice === 'decline') {
    sessionDeclinedOverride = true;
  }

  const encoded = `${CONSENT_VERSION}:${choice}`;
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const attrs = [
    `${CONSENT_COOKIE_NAME}=${encoded}`,
    `Max-Age=${CONSENT_MAX_AGE_SECONDS}`,
    'Path=/',
    'SameSite=Lax',
    ...(isHttps ? ['Secure'] : []),
  ];

  let persisted = false;
  try {
    document.cookie = attrs.join('; ');
    persisted = readPersistedConsentCookie() === choice;

    // If declining failed to overwrite an existing v1:allow cookie, also attempt deletion
    if (choice === 'decline' && !persisted) {
      document.cookie = `${CONSENT_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax${isHttps ? '; Secure' : ''}`;
    }
  } catch {
    persisted = false;
  }

  if (choice === 'decline') {
    if (persisted) {
      // Cookie itself reflects decline (or removal of allow), so no fallback storage key is needed
      setSessionDeclinedOverride(false, false);
    } else {
      // Cookie overwrite failed while an older v1:allow remains readable: preserve withdrawal across reloads
      setSessionDeclinedOverride(true, true);
    }
  } else if (choice === 'allow') {
    if (persisted) {
      setSessionDeclinedOverride(false, false);
    } else {
      // Blocked cookie write on allow: keep measurement OFF
      setSessionDeclinedOverride(true, readPersistedConsentCookie() === 'allow');
    }
  }

  // Broadcast to other open tabs in the same origin
  try {
    const ch = getSyncChannel();
    if (ch) {
      ch.postMessage({
        type: 'consent',
        choice: choice === 'allow' && !persisted ? 'decline' : choice,
        senderTabId: CONSENT_TAB_ID,
      });
    }
  } catch {}

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<{ choice: ConsentChoice; persisted: boolean; source: 'local' }>(
        CONSENT_CHANGE_EVENT,
        {
          detail: { choice, persisted, source: 'local' },
        }
      )
    );
  }

  return { choice, persisted };
}

/**
 * Requests the ConsentManager dialog to open, recording opener kind so keyboard focus
 * returns accurately even if the first-visit banner unmounts while the dialog is open.
 */
export function openCookieSettings(
  opener?: HTMLElement | null,
  openerKind: ConsentOpenerKind = 'other'
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ opener: HTMLElement | null; openerKind: ConsentOpenerKind }>(
      OPEN_COOKIE_SETTINGS_EVENT,
      {
        detail: { opener: opener ?? null, openerKind },
      }
    )
  );
}
