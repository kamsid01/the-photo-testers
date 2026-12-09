export type CurrencyCode = 'USD' | 'GBP' | 'EUR';

export interface VendorPlan {
  id: string;
  name: string;
  monthly?: number;
  annualPerMonth?: number;
  annualTotal?: number;
  perpetual?: number;
  perPhoto?: number;
  currency: CurrencyCode;
  notes?: string;
  sourceUrl: string;
}

export interface VendorFactItem {
  key: string;
  value: string;
  sourceUrl: string;
  confirmed: boolean;
}

export interface Vendor {
  id: string;
  /** Canonical name used consistently across every page (Phase 5 step 8). */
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
  trial?: { summary: string; sourceUrl: string };
  processing?: {
    where: 'local' | 'cloud' | 'mixed';
    detail: string;
    sourceUrl: string;
  };
  platforms?: string[];
  integrations?: string[];
  addOnTools?: Array<{ name: string; priceNote: string }>;
  facts?: VendorFactItem[];
  /** ISO date of the last check against the vendor's official pages. */
  checkedOn: string;
}
