export type CurrencyCode = 'USD' | 'GBP' | 'EUR';

export interface EvidenceRecord {
  /** Exact verbatim text observed on the vendor's official page in this session. */
  quote: string;
  /** Exact URL opened in the browser. */
  url: string;
  /** ISO-8601 UTC timestamp of when the page was fetched. */
  fetchedAt: string;
}

export interface VendorPlan {
  id: string;
  name: string;
  monthly?: number;
  annualPerMonth?: number;
  annualTotal?: number;
  advertisedAnnualPerMonth?: number;
  advertisedAnnualTotal?: number;
  advertisedSourceUrl?: string;
  country?: string;
  annualBilledMonthly?: number;
  twoYearTotal?: number;
  perpetual?: number;
  perPhoto?: number;
  baseMonthly?: number;
  displaySummary?: string;
  currency: CurrencyCode;
  notes?: string;
  sourceUrl: string;
  confirmed: boolean;
  evidence?: EvidenceRecord;
}

export interface VendorFactItem {
  key: string;
  value: string;
  sourceUrl: string;
  confirmed: boolean;
  evidence?: EvidenceRecord;
}

export interface Vendor {
  id: string;
  /** Canonical name used consistently across every page. */
  name: string;
  /** Optional first-mention display name (e.g. "VSCO Workspace (formerly Táve)"). */
  firstMentionName?: string;
  url: string;
  pricingUrl?: string;
  trialUrl?: string;
  /** Populated by the site owner when joining affiliate programmes (Phase 8). */
  affiliateUrl?: string;
  applicationCategory?: string;
  plans: VendorPlan[];
  trial?: {
    summary: string;
    sourceUrl: string;
    confirmed: boolean;
    evidence?: EvidenceRecord;
  };
  processing?: {
    where: 'local' | 'cloud' | 'mixed';
    detail: string;
    sourceUrl: string;
    confirmed: boolean;
    evidence?: EvidenceRecord;
  };
  platforms?: string[];
  integrations?: string[];
  addOnTools?: Array<{ name: string; priceNote: string; confirmed: boolean }>;
  facts?: VendorFactItem[];
  /** ISO date of the last live browser check (only set to today when confirmed). */
  checkedOn: string;
  /** True only when core pricing/plan facts have live browser evidence from this session. */
  verifiedInSession: boolean;
}
