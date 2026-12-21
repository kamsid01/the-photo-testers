import { vendors, type VendorPlan } from '@/data/vendors';

export interface HoneyBookPlanComparison {
  id: string;
  name: string;
  monthlyRate: number;
  annualPerMonth: number;
  standardAnnualTotal: number;
  monthlyTwelveMonthTotal: number;
  annualSavings: number;
  advertisedAnnualPerMonth?: number;
  advertisedAnnualTotal?: number;
}

export interface HoneyBookCostScenario {
  label: string;
  sublabel: string;
  annualRevenue: number;
  paymentCount: number;
  subscriptionAnnual: number;
  achFee: number;
  achTotal: number;
  cardFee: number;
  cardTotal: number;
  cardGap: number;
}

export type HoneyBookPaymentMethod =
  | 'ach'
  | 'visa_mastercard'
  | 'amex'
  | 'discover'
  | 'card_on_file';

/**
 * Official HoneyBook US payment processing rates.
 * Source: https://www.honeybook.com/blog/honeybook-payment-fees (verified 2026-12-21)
 */
export const HONEYBOOK_US_PAYMENT_FEES = {
  achPercent: 0.015,
  achPerTransactionUsd: 0,
  visaMastercardPercent: 0.029,
  visaMastercardPerTransactionUsd: 0.25,
  amexPercent: 0.034,
  amexPerTransactionUsd: 0.09,
  discoverPercent: 0.034,
  discoverPerTransactionUsd: 0.09,
  cardOnFilePercent: 0.034,
  cardOnFilePerTransactionUsd: 0.09,
  sourceUrl: 'https://www.honeybook.com/blog/honeybook-payment-fees',
} as const;

export function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

/**
 * Calculates the HoneyBook US payment processing fee (in USD, rounded to cents)
 * for a single payment of `amountUsd` using the specified payment method.
 */
export function calculateHoneyBookPaymentFee(
  amountUsd: number,
  method: HoneyBookPaymentMethod
): number {
  let pct = 0;
  let fixed = 0;
  switch (method) {
    case 'ach':
      pct = HONEYBOOK_US_PAYMENT_FEES.achPercent;
      fixed = HONEYBOOK_US_PAYMENT_FEES.achPerTransactionUsd;
      break;
    case 'visa_mastercard':
      pct = HONEYBOOK_US_PAYMENT_FEES.visaMastercardPercent;
      fixed = HONEYBOOK_US_PAYMENT_FEES.visaMastercardPerTransactionUsd;
      break;
    case 'amex':
      pct = HONEYBOOK_US_PAYMENT_FEES.amexPercent;
      fixed = HONEYBOOK_US_PAYMENT_FEES.amexPerTransactionUsd;
      break;
    case 'discover':
      pct = HONEYBOOK_US_PAYMENT_FEES.discoverPercent;
      fixed = HONEYBOOK_US_PAYMENT_FEES.discoverPerTransactionUsd;
      break;
    case 'card_on_file':
      pct = HONEYBOOK_US_PAYMENT_FEES.cardOnFilePercent;
      fixed = HONEYBOOK_US_PAYMENT_FEES.cardOnFilePerTransactionUsd;
      break;
  }
  return Math.round((amountUsd * pct + fixed) * 100) / 100;
}

function getHoneyBookPlan(planId: 'starter' | 'essentials' | 'premium'): VendorPlan {
  const hb = vendors.honeybook;
  const plan = hb.plans.find((p) => p.id === planId);
  if (!plan || plan.monthly === undefined || plan.annualPerMonth === undefined || plan.annualTotal === undefined) {
    throw new Error(`Missing required HoneyBook plan fields in vendor registry for "${planId}"`);
  }
  return plan;
}

export function getHoneyBookPlanComparisons(): HoneyBookPlanComparison[] {
  const planIds: Array<'starter' | 'essentials' | 'premium'> = ['starter', 'essentials', 'premium'];
  return planIds.map((id) => {
    const plan = getHoneyBookPlan(id);
    const monthlyRate = plan.monthly as number;
    const annualPerMonth = plan.annualPerMonth as number;
    const standardAnnualTotal = plan.annualTotal as number;
    const monthlyTwelveMonthTotal = monthlyRate * 12;
    const annualSavings = monthlyTwelveMonthTotal - standardAnnualTotal;

    return {
      id: plan.id,
      name: plan.name,
      monthlyRate,
      annualPerMonth,
      standardAnnualTotal,
      monthlyTwelveMonthTotal,
      annualSavings,
      advertisedAnnualPerMonth: plan.advertisedAnnualPerMonth,
      advertisedAnnualTotal: plan.advertisedAnnualTotal,
    };
  });
}

export function getHoneyBookAnnualCostScenarios(
  planId: 'starter' | 'essentials' | 'premium' = 'essentials'
): { plan: HoneyBookPlanComparison; scenarios: HoneyBookCostScenario[] } {
  const comparisons = getHoneyBookPlanComparisons();
  const plan = comparisons.find((p) => p.id === planId);
  if (!plan) {
    throw new Error(`Unknown HoneyBook plan "${planId}"`);
  }

  const baseScenarios = [
    { label: '$20,000 / year', sublabel: 'Part-Time (20 payments)', annualRevenue: 20000, paymentCount: 20 },
    { label: '$60,000 / year', sublabel: 'Full-Time (60 payments)', annualRevenue: 60000, paymentCount: 60 },
    { label: '$120,000 / year', sublabel: 'Studio (120 payments)', annualRevenue: 120000, paymentCount: 120 },
  ];

  const scenarios: HoneyBookCostScenario[] = baseScenarios.map((s) => {
    const avgPayment = s.annualRevenue / s.paymentCount;
    const achFee = Math.round(calculateHoneyBookPaymentFee(avgPayment, 'ach') * s.paymentCount);
    const cardFee = Math.round(calculateHoneyBookPaymentFee(avgPayment, 'visa_mastercard') * s.paymentCount);
    const achTotal = plan.standardAnnualTotal + achFee;
    const cardTotal = plan.standardAnnualTotal + cardFee;
    const cardGap = cardTotal - achTotal;

    return {
      ...s,
      subscriptionAnnual: plan.standardAnnualTotal,
      achFee,
      achTotal,
      cardFee,
      cardTotal,
      cardGap,
    };
  });

  return { plan, scenarios };
}

/**
 * Shared registry-driven token map for HoneyBook & Dubsado comparisons.
 * Every HoneyBook price in articles, tables, mobile cards, and FAQPage JSON-LD
 * is derived directly from `vendors.honeybook` and `vendors.dubsado`.
 */
export function getHoneyBookRegistryTokens(): Record<string, string> {
  const starter = getHoneyBookPlan('starter');
  const essentials = getHoneyBookPlan('essentials');
  const premium = getHoneyBookPlan('premium');
  const dubStarter = vendors.dubsado.plans.find((p) => p.id === 'starter');
  const dubPremier = vendors.dubsado.plans.find((p) => p.id === 'premier');

  const sStdMo = starter.annualPerMonth as number;
  const sStdYr = starter.annualTotal as number;
  const sAdvMo = starter.advertisedAnnualPerMonth ?? sStdMo;
  const sAdvYr = starter.advertisedAnnualTotal ?? sStdYr;
  const sMo = starter.monthly as number;

  const eStdMo = essentials.annualPerMonth as number;
  const eStdYr = essentials.annualTotal as number;
  const eAdvMo = essentials.advertisedAnnualPerMonth ?? eStdMo;
  const eAdvYr = essentials.advertisedAnnualTotal ?? eStdYr;
  const eMo = essentials.monthly as number;

  const pStdMo = premium.annualPerMonth as number;
  const pStdYr = premium.annualTotal as number;
  const pAdvMo = premium.advertisedAnnualPerMonth ?? pStdMo;
  const pAdvYr = premium.advertisedAnnualTotal ?? pStdYr;
  const pMo = premium.monthly as number;

  const dStartYr = dubStarter?.annualTotal ?? 335;
  const dPremYr = dubPremier?.annualTotal ?? 525;
  const dPremMo = dubPremier?.monthly ?? 55;

  const formatUsdExact = (n: number): string => {
    const rounded = Math.round(n * 100) / 100;
    return Number.isInteger(rounded)
      ? `$${rounded.toLocaleString('en-US')}`
      : `$${rounded.toFixed(2)}`;
  };

  const upgradeDiff = eStdYr - sStdYr;
  const { scenarios } = getHoneyBookAnnualCostScenarios('essentials');
  const [s20k, s60k, s120k] = scenarios;

  return {
    // Starter
    starter_std_mo: formatUsd(sStdMo),
    starter_std_yr: formatUsd(sStdYr),
    starter_adv_mo: formatUsd(sAdvMo),
    starter_adv_yr: formatUsd(sAdvYr),
    starter_mo: formatUsd(sMo),
    starter_12mo: formatUsd(sMo * 12),
    starter_save: formatUsd(sMo * 12 - sStdYr),
    starter_plus_240_gallery: formatUsd(sStdYr + 240),
    // Essentials
    essentials_std_mo: formatUsd(eStdMo),
    essentials_std_yr: formatUsd(eStdYr),
    essentials_adv_mo: formatUsd(eAdvMo),
    essentials_adv_yr: formatUsd(eAdvYr),
    essentials_mo: formatUsd(eMo),
    essentials_12mo: formatUsd(eMo * 12),
    essentials_save: formatUsd(eMo * 12 - eStdYr),
    // Essentials upgrade over Starter & per-wedding math
    essentials_upgrade_diff: formatUsd(upgradeDiff),
    upgrade_per_wedding_10: formatUsdExact(upgradeDiff / 10),
    upgrade_per_wedding_20: formatUsdExact(upgradeDiff / 20),
    upgrade_per_wedding_30: formatUsdExact(upgradeDiff / 30),
    upgrade_per_wedding_40: formatUsdExact(upgradeDiff / 40),
    upgrade_per_wedding_50: formatUsdExact(upgradeDiff / 50),
    upgrade_breakeven_mins_30: (((upgradeDiff / 30) / 50) * 60).toFixed(1),
    // Annual cost scenario tables (shared with HoneyBookAnnualCostChart)
    scen_20k_ach_fee: formatUsd(s20k.achFee),
    scen_20k_card_fee: formatUsd(s20k.cardFee),
    scen_20k_ach_total: formatUsd(s20k.achTotal),
    scen_20k_card_total: formatUsd(s20k.cardTotal),
    scen_60k_ach_fee: formatUsd(s60k.achFee),
    scen_60k_card_fee: formatUsd(s60k.cardFee),
    scen_60k_ach_total: formatUsd(s60k.achTotal),
    scen_60k_card_total: formatUsd(s60k.cardTotal),
    scen_120k_ach_fee: formatUsd(s120k.achFee),
    scen_120k_card_fee: formatUsd(s120k.cardFee),
    scen_120k_ach_total: formatUsd(s120k.achTotal),
    scen_120k_card_total: formatUsd(s120k.cardTotal),
    // Premium
    premium_std_mo: formatUsd(pStdMo),
    premium_std_yr: formatUsd(pStdYr),
    premium_adv_mo: formatUsd(pAdvMo),
    premium_adv_yr: formatUsd(pAdvYr),
    premium_mo: formatUsd(pMo),
    premium_12mo: formatUsd(pMo * 12),
    premium_save: formatUsd(pMo * 12 - pStdYr),
    // Dubsado vs HoneyBook computed differences & cheaper vendor labels
    diff_dub_starter_vs_hb_starter_std: formatUsd(Math.abs(sStdYr - dStartYr)),
    diff_dub_starter_vs_hb_starter_adv: formatUsd(Math.abs(sAdvYr - dStartYr)),
    diff_dub_premier_vs_hb_essentials_std: formatUsd(Math.abs(eStdYr - dPremYr)),
    diff_hb_essentials_adv_vs_dub_premier: formatUsd(Math.abs(dPremYr - eAdvYr)),
    diff_dub_premier_vs_hb_essentials_mo: formatUsd(Math.abs(eMo - dPremMo)),
    cheaper_vendor_essentials_std_vs_dub_premier: eStdYr > dPremYr ? 'Dubsado' : eStdYr < dPremYr ? 'HoneyBook' : 'Neither',
    cheaper_vendor_essentials_adv_vs_dub_premier: eAdvYr < dPremYr ? 'HoneyBook' : eAdvYr > dPremYr ? 'Dubsado' : 'Neither',
    cheaper_vendor_essentials_mo_vs_dub_premier: eMo > dPremMo ? 'Dubsado' : eMo < dPremMo ? 'HoneyBook' : 'Neither',
    // Dynamic comparison table cells (handles Dubsado cheaper, HoneyBook cheaper, and equal prices)
    tbl_diff_essentials_std_vs_dub_premier:
      eStdYr > dPremYr
        ? `Dubsado saves ${formatUsd(eStdYr - dPremYr)}/year`
        : eStdYr < dPremYr
        ? `HoneyBook saves ${formatUsd(dPremYr - eStdYr)}/year`
        : `Same price (${formatUsd(dPremYr)}/year)`,
    tbl_diff_essentials_adv_vs_dub_premier:
      eAdvYr < dPremYr
        ? `HoneyBook saves ${formatUsd(dPremYr - eAdvYr)}/year`
        : eAdvYr > dPremYr
        ? `Dubsado saves ${formatUsd(eAdvYr - dPremYr)}/year`
        : `Same price (${formatUsd(dPremYr)}/year)`,
    tbl_diff_essentials_mo_vs_dub_premier:
      eMo > dPremMo
        ? `Dubsado saves ${formatUsd(eMo - dPremMo)}/month`
        : eMo < dPremMo
        ? `HoneyBook saves ${formatUsd(dPremMo - eMo)}/month`
        : `Same price (${formatUsd(dPremMo)}/month)`,
    // Dynamic comparison prose & FAQ clauses (/honeybook-pricing block 100)
    cmp_hbp_starter_std:
      sStdYr > dStartYr
        ? `Dubsado Starter costs ${formatUsd(sStdYr - dStartYr)} less per year than HoneyBook Starter (${formatUsd(dStartYr)} vs ${formatUsd(sStdYr)}`
        : sStdYr < dStartYr
        ? `HoneyBook Starter costs ${formatUsd(dStartYr - sStdYr)} less per year than Dubsado Starter (${formatUsd(sStdYr)} vs ${formatUsd(dStartYr)}`
        : `Dubsado Starter and HoneyBook Starter cost the same per year (${formatUsd(dStartYr)} vs ${formatUsd(sStdYr)}`,
    cmp_hbp_starter_adv_clause:
      sAdvYr > dStartYr
        ? `or ${formatUsd(sAdvYr - dStartYr)} less than HoneyBook’s ${formatUsd(sAdvYr)} advertised rate)`
        : sAdvYr < dStartYr
        ? `while HoneyBook’s ${formatUsd(sAdvYr)} advertised rate is ${formatUsd(dStartYr - sAdvYr)} less than Dubsado Starter)`
        : `and equal to HoneyBook’s ${formatUsd(sAdvYr)} advertised rate)`,
    cmp_hbp_essentials_std:
      eStdYr > dPremYr
        ? `Dubsado Premier costs ${formatUsd(eStdYr - dPremYr)} less per year than HoneyBook Essentials (${formatUsd(dPremYr)} vs ${formatUsd(eStdYr)})`
        : eStdYr < dPremYr
        ? `HoneyBook Essentials costs ${formatUsd(dPremYr - eStdYr)} less per year than Dubsado Premier (${formatUsd(eStdYr)} vs ${formatUsd(dPremYr)})`
        : `HoneyBook Essentials and Dubsado Premier cost the same per year (${formatUsd(eStdYr)} vs ${formatUsd(dPremYr)})`,
    cmp_hbp_essentials_adv:
      eAdvYr < dPremYr
        ? `it would cost ${formatUsd(dPremYr - eAdvYr)} less than Dubsado Premier for that subscription period`
        : eAdvYr > dPremYr
        ? `Dubsado Premier would still cost ${formatUsd(eAdvYr - dPremYr)} less for that subscription period`
        : `it would cost the same as Dubsado Premier (${formatUsd(dPremYr)}/year) for that subscription period`,
    // Dynamic comparison clauses (/dubsado-vs-honeybook blocks 0, 19, 30, 37)
    cmp_dvh_qa_std:
      eStdYr > dPremYr
        ? `Dubsado Premier is ${formatUsd(eStdYr - dPremYr)}/year cheaper than HoneyBook Essentials (${formatUsd(dPremYr)} vs ${formatUsd(eStdYr)})`
        : eStdYr < dPremYr
        ? `HoneyBook Essentials is ${formatUsd(dPremYr - eStdYr)}/year cheaper than Dubsado Premier (${formatUsd(eStdYr)} vs ${formatUsd(dPremYr)})`
        : `Dubsado Premier and HoneyBook Essentials cost the same (${formatUsd(dPremYr)}/year)`,
    cmp_dvh_qa_adv:
      eAdvYr < dPremYr
        ? `HoneyBook is ${formatUsd(dPremYr - eAdvYr)}/year cheaper for that period`
        : eAdvYr > dPremYr
        ? `Dubsado Premier is ${formatUsd(eAdvYr - dPremYr)}/year cheaper for that period`
        : `both cost the same (${formatUsd(dPremYr)}/year) for that period`,
    cmp_dvh_qa_mo:
      eMo > dPremMo
        ? `Dubsado Premier is ${formatUsd(eMo - dPremMo)}/month cheaper (${formatUsd(dPremMo)} vs ${formatUsd(eMo)})`
        : eMo < dPremMo
        ? `HoneyBook Essentials is ${formatUsd(dPremMo - eMo)}/month cheaper (${formatUsd(eMo)} vs ${formatUsd(dPremMo)})`
        : `Dubsado Premier and HoneyBook Essentials cost the same (${formatUsd(dPremMo)}/month)`,
    cmp_dvh_body_std:
      eStdYr > dPremYr
        ? `Dubsado Premier costs ${formatUsd(dPremYr)} per year, making it ${formatUsd(eStdYr - dPremYr)} cheaper than HoneyBook Essentials at ${formatUsd(eStdYr)} per year`
        : eStdYr < dPremYr
        ? `HoneyBook Essentials costs ${formatUsd(eStdYr)} per year, making it ${formatUsd(dPremYr - eStdYr)} cheaper than Dubsado Premier at ${formatUsd(dPremYr)} per year`
        : `Dubsado Premier and HoneyBook Essentials cost the same at ${formatUsd(dPremYr)} per year`,
    cmp_dvh_body_adv:
      eAdvYr < dPremYr
        ? `making HoneyBook ${formatUsd(dPremYr - eAdvYr)} cheaper for that subscription period`
        : eAdvYr > dPremYr
        ? `leaving Dubsado Premier ${formatUsd(eAdvYr - dPremYr)} cheaper for that subscription period`
        : `matching Dubsado Premier at ${formatUsd(dPremYr)} per year for that subscription period`,
    cmp_dvh_faq_std:
      eStdYr > dPremYr
        ? `Dubsado Premier (${formatUsd(dPremYr)}/year) is ${formatUsd(eStdYr - dPremYr)}/year cheaper than HoneyBook Essentials (${formatUsd(eStdYr)}/year)`
        : eStdYr < dPremYr
        ? `HoneyBook Essentials (${formatUsd(eStdYr)}/year) is ${formatUsd(dPremYr - eStdYr)}/year cheaper than Dubsado Premier (${formatUsd(dPremYr)}/year)`
        : `Dubsado Premier and HoneyBook Essentials cost the same at ${formatUsd(dPremYr)}/year`,
    cmp_dvh_faq_starter:
      sStdYr > dStartYr
        ? `Dubsado Starter (${formatUsd(dStartYr)}/year) is ${formatUsd(sStdYr - dStartYr)}/year cheaper than HoneyBook Starter’s ${formatUsd(sStdYr)}/year standard reference rate`
        : sStdYr < dStartYr
        ? `HoneyBook Starter (${formatUsd(sStdYr)}/year standard) is ${formatUsd(dStartYr - sStdYr)}/year cheaper than Dubsado Starter (${formatUsd(dStartYr)}/year)`
        : `Dubsado Starter and HoneyBook Starter cost the same at ${formatUsd(dStartYr)}/year`,
    cmp_dvh_faq_starter_adv:
      sAdvYr > dStartYr
        ? `${formatUsd(sAdvYr - dStartYr)}/year cheaper than its ${formatUsd(sAdvYr)}/year advertised rate`
        : sAdvYr < dStartYr
        ? `while HoneyBook’s ${formatUsd(sAdvYr)}/year advertised rate is ${formatUsd(dStartYr - sAdvYr)}/year cheaper`
        : `and equal to its ${formatUsd(sAdvYr)}/year advertised rate`,
    // Dynamic comparison clauses (/best-crm-for-photographers blocks 9 & 30)
    cmp_bcfp_starter:
      sStdYr > dStartYr
        ? `Dubsado Starter (${formatUsd(dStartYr)}/yr) is ${formatUsd(sStdYr - dStartYr)}/yr cheaper than HoneyBook Starter (${formatUsd(sStdYr)}/yr standard`
        : sStdYr < dStartYr
        ? `HoneyBook Starter (${formatUsd(sStdYr)}/yr standard) is ${formatUsd(dStartYr - sStdYr)}/yr cheaper than Dubsado Starter (${formatUsd(dStartYr)}/yr`
        : `Dubsado Starter and HoneyBook Starter cost the same at ${formatUsd(dStartYr)}/yr (standard`,
    cmp_bcfp_b9_starter_adv:
      sAdvYr > dStartYr
        ? `${formatUsd(sAdvYr - dStartYr)}/yr cheaper than its ${formatUsd(sAdvYr)}/yr advertised rate`
        : sAdvYr < dStartYr
        ? `while HoneyBook’s ${formatUsd(sAdvYr)}/yr advertised rate is ${formatUsd(dStartYr - sAdvYr)}/yr cheaper`
        : `and equal to its ${formatUsd(sAdvYr)}/yr advertised rate`,
    cmp_bcfp_faq_starter_adv:
      sAdvYr > dStartYr
        ? `${formatUsd(sAdvYr - dStartYr)}/yr cheaper than HoneyBook’s ${formatUsd(sAdvYr)}/yr advertised rate`
        : sAdvYr < dStartYr
        ? `while HoneyBook’s ${formatUsd(sAdvYr)}/yr advertised rate is ${formatUsd(dStartYr - sAdvYr)}/yr cheaper`
        : `and equal to HoneyBook’s ${formatUsd(sAdvYr)}/yr advertised rate`,
    cmp_bcfp_b9_essentials_std:
      eStdYr > dPremYr
        ? `Dubsado Premier (${formatUsd(dPremYr)}/yr) is ${formatUsd(eStdYr - dPremYr)}/yr cheaper than HoneyBook Essentials at its documented standard annual rate (${formatUsd(eStdYr)}/yr)`
        : eStdYr < dPremYr
        ? `HoneyBook Essentials (${formatUsd(eStdYr)}/yr standard) is ${formatUsd(dPremYr - eStdYr)}/yr cheaper than Dubsado Premier (${formatUsd(dPremYr)}/yr)`
        : `Dubsado Premier and HoneyBook Essentials cost the same at ${formatUsd(dPremYr)}/yr on documented standard annual billing`,
    cmp_bcfp_b9_essentials_adv:
      eAdvYr < dPremYr
        ? `HoneyBook Essentials is ${formatUsd(dPremYr - eAdvYr)}/yr cheaper for that period`
        : eAdvYr > dPremYr
        ? `Dubsado Premier is ${formatUsd(eAdvYr - dPremYr)}/yr cheaper for that period`
        : `both cost the same (${formatUsd(dPremYr)}/yr) for that period`,
    cmp_bcfp_mo:
      eMo > dPremMo
        ? `Dubsado Premier (${formatUsd(dPremMo)}/mo) is ${formatUsd(eMo - dPremMo)}/mo cheaper than HoneyBook Essentials (${formatUsd(eMo)}/mo)`
        : eMo < dPremMo
        ? `HoneyBook Essentials (${formatUsd(eMo)}/mo) is ${formatUsd(dPremMo - eMo)}/mo cheaper than Dubsado Premier (${formatUsd(dPremMo)}/mo)`
        : `Dubsado Premier and HoneyBook Essentials cost the same at ${formatUsd(dPremMo)}/mo`,
    cmp_bcfp_faq_essentials_std:
      eStdYr > dPremYr
        ? `Dubsado Premier (${formatUsd(dPremYr)}/yr) is ${formatUsd(eStdYr - dPremYr)}/yr cheaper than HoneyBook Essentials (${formatUsd(eStdYr)}/yr standard)`
        : eStdYr < dPremYr
        ? `HoneyBook Essentials (${formatUsd(eStdYr)}/yr standard) is ${formatUsd(dPremYr - eStdYr)}/yr cheaper than Dubsado Premier (${formatUsd(dPremYr)}/yr)`
        : `Dubsado Premier and HoneyBook Essentials cost the same at ${formatUsd(dPremYr)}/yr`,
    cmp_bcfp_faq_essentials_adv:
      eAdvYr < dPremYr
        ? `HoneyBook is ${formatUsd(dPremYr - eAdvYr)}/yr cheaper for that period`
        : eAdvYr > dPremYr
        ? `Dubsado Premier is ${formatUsd(eAdvYr - dPremYr)}/yr cheaper for that period`
        : `both cost the same (${formatUsd(dPremYr)}/yr) for that period`,
    // Compact formatted strings
    compact_starter: `${formatUsd(sStdMo)}/mo (${formatUsd(sStdYr)}/yr) [adv. ${formatUsd(sAdvMo)}/mo]`,
    compact_essentials: `${formatUsd(eStdMo)}/mo (${formatUsd(eStdYr)}/yr) [adv. ${formatUsd(eAdvMo)}/mo]`,
    compact_premium: `${formatUsd(pStdMo)}/mo (${formatUsd(pStdYr)}/yr) [adv. ${formatUsd(pAdvMo)}/mo]`,
  };
}

/**
 * Resolves `{{hb:<token>}}` placeholders using live values from `vendors.honeybook`.
 */
export function resolveHoneyBookRegistryText(text: string): string {
  if (!text || !text.includes('{{hb:')) return text;
  const tokens = getHoneyBookRegistryTokens();
  return text.replace(/\{\{hb:([a-z0-9_]+)\}\}/g, (match, key) =>
    key in tokens ? tokens[key] : match
  );
}
