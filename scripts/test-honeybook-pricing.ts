import fs from 'node:fs';
import {
  HONEYBOOK_US_PAYMENT_FEES,
  calculateHoneyBookPaymentFee,
  getHoneyBookPlanComparisons,
  getHoneyBookAnnualCostScenarios,
  getHoneyBookRegistryTokens,
  resolveHoneyBookRegistryText,
} from '../src/lib/honeybook-pricing';

const checks: Array<{ id: string; group: string; expected: unknown; actual: unknown; pass: boolean }> = [];

function check(id: string, group: string, actual: unknown, expected: unknown) {
  const pass = actual === expected;
  checks.push({ id, group, expected, actual, pass });
  if (!pass) {
    console.error(`FAIL [${id}]: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

// 1. Official US payment processing fee configuration (honeybook.com/blog/honeybook-payment-fees)
check('fee_cfg_ach_pct', 'payment_fee_config', HONEYBOOK_US_PAYMENT_FEES.achPercent, 0.015);
check('fee_cfg_vm_pct', 'payment_fee_config', HONEYBOOK_US_PAYMENT_FEES.visaMastercardPercent, 0.029);
check('fee_cfg_vm_fixed', 'payment_fee_config', HONEYBOOK_US_PAYMENT_FEES.visaMastercardPerTransactionUsd, 0.25);
check('fee_cfg_amex_pct', 'payment_fee_config', HONEYBOOK_US_PAYMENT_FEES.amexPercent, 0.034);
check('fee_cfg_amex_fixed', 'payment_fee_config', HONEYBOOK_US_PAYMENT_FEES.amexPerTransactionUsd, 0.09);
check('fee_cfg_discover_pct', 'payment_fee_config', HONEYBOOK_US_PAYMENT_FEES.discoverPercent, 0.034);
check('fee_cfg_discover_fixed', 'payment_fee_config', HONEYBOOK_US_PAYMENT_FEES.discoverPerTransactionUsd, 0.09);
check('fee_cfg_cof_pct', 'payment_fee_config', HONEYBOOK_US_PAYMENT_FEES.cardOnFilePercent, 0.034);
check('fee_cfg_cof_fixed', 'payment_fee_config', HONEYBOOK_US_PAYMENT_FEES.cardOnFilePerTransactionUsd, 0.09);

// 2. Single $3,000 payment fee tests directly against production helper
check('pay_3000_ach', 'single_3000_payment', calculateHoneyBookPaymentFee(3000, 'ach'), 45.0);
check('pay_3000_visa_mc', 'single_3000_payment', calculateHoneyBookPaymentFee(3000, 'visa_mastercard'), 87.25);
check('pay_3000_amex', 'single_3000_payment', calculateHoneyBookPaymentFee(3000, 'amex'), 102.09);
check('pay_3000_discover', 'single_3000_payment', calculateHoneyBookPaymentFee(3000, 'discover'), 102.09);
check('pay_3000_card_on_file', 'single_3000_payment', calculateHoneyBookPaymentFee(3000, 'card_on_file'), 102.09);

// 3. Plan comparisons directly from production helper (derived from vendors.honeybook)
const plans = getHoneyBookPlanComparisons();
const starter = plans.find((p) => p.id === 'starter')!;
const essentials = plans.find((p) => p.id === 'essentials')!;
const premium = plans.find((p) => p.id === 'premium')!;

check('starter_std_annual', 'subscription_plans', starter.standardAnnualTotal, 348);
check('starter_12mo_monthly', 'subscription_plans', starter.monthlyTwelveMonthTotal, 432);
check('starter_annual_savings', 'subscription_plans', starter.annualSavings, 84);
check('starter_adv_annual', 'subscription_plans', starter.advertisedAnnualTotal, 360);

check('essentials_std_annual', 'subscription_plans', essentials.standardAnnualTotal, 588);
check('essentials_12mo_monthly', 'subscription_plans', essentials.monthlyTwelveMonthTotal, 708);
check('essentials_annual_savings', 'subscription_plans', essentials.annualSavings, 120);
check('essentials_adv_annual', 'subscription_plans', essentials.advertisedAnnualTotal, 456);

check('premium_std_annual', 'subscription_plans', premium.standardAnnualTotal, 1308);
check('premium_12mo_monthly', 'subscription_plans', premium.monthlyTwelveMonthTotal, 1548);
check('premium_annual_savings', 'subscription_plans', premium.annualSavings, 240);
check('premium_adv_annual', 'subscription_plans', premium.advertisedAnnualTotal, 996);

// 4. Annual cost chart scenarios ($20k, $60k, $120k @ $1,000 avg payment on Essentials)
const { scenarios } = getHoneyBookAnnualCostScenarios('essentials');
check('scen_20k_ach_fee', 'annual_cost_scenarios', scenarios[0].achFee, 300);
check('scen_20k_ach_total', 'annual_cost_scenarios', scenarios[0].achTotal, 888);
check('scen_20k_card_fee', 'annual_cost_scenarios', scenarios[0].cardFee, 585);
check('scen_20k_card_total', 'annual_cost_scenarios', scenarios[0].cardTotal, 1173);
check('scen_20k_card_gap', 'annual_cost_scenarios', scenarios[0].cardGap, 285);

check('scen_60k_ach_fee', 'annual_cost_scenarios', scenarios[1].achFee, 900);
check('scen_60k_ach_total', 'annual_cost_scenarios', scenarios[1].achTotal, 1488);
check('scen_60k_card_fee', 'annual_cost_scenarios', scenarios[1].cardFee, 1755);
check('scen_60k_card_total', 'annual_cost_scenarios', scenarios[1].cardTotal, 2343);
check('scen_60k_card_gap', 'annual_cost_scenarios', scenarios[1].cardGap, 855);

check('scen_120k_ach_fee', 'annual_cost_scenarios', scenarios[2].achFee, 1800);
check('scen_120k_ach_total', 'annual_cost_scenarios', scenarios[2].achTotal, 2388);
check('scen_120k_card_fee', 'annual_cost_scenarios', scenarios[2].cardFee, 3510);
check('scen_120k_card_total', 'annual_cost_scenarios', scenarios[2].cardTotal, 4098);
check('scen_120k_card_gap', 'annual_cost_scenarios', scenarios[2].cardGap, 1710);

// 5. Competitor comparison differences & registry token resolution
const tokens = getHoneyBookRegistryTokens();
check('diff_dub_starter_vs_hb_starter_std', 'competitor_comparisons', tokens.diff_dub_starter_vs_hb_starter_std, '$13');
check('diff_dub_starter_vs_hb_starter_adv', 'competitor_comparisons', tokens.diff_dub_starter_vs_hb_starter_adv, '$25');
check('diff_dub_premier_vs_hb_essentials_std', 'competitor_comparisons', tokens.diff_dub_premier_vs_hb_essentials_std, '$63');
check('diff_hb_essentials_adv_vs_dub_premier', 'competitor_comparisons', tokens.diff_hb_essentials_adv_vs_dub_premier, '$69');
check('diff_dub_premier_vs_hb_essentials_mo', 'competitor_comparisons', tokens.diff_dub_premier_vs_hb_essentials_mo, '$4');
check(
  'token_resolution_smoke',
  'registry_tokens',
  resolveHoneyBookRegistryText('Starter {{hb:compact_starter}} / {{hb:starter_mo}} monthly'),
  'Starter $29/mo ($348/yr) [adv. $30/mo] / $36 monthly'
);

// 6. Payment processing $5,000 wedding & $100,000 studio checks
check('pay_5000_ach', 'wedding_examples', calculateHoneyBookPaymentFee(5000, 'ach'), 75.0);
check('pay_5000_visa_mc', 'wedding_examples', calculateHoneyBookPaymentFee(5000, 'visa_mastercard'), 145.25);
check('pay_5000_amex', 'wedding_examples', calculateHoneyBookPaymentFee(5000, 'amex'), 170.09);

const passed = checks.filter((c) => c.pass).length;
const report = {
  generatedAt: new Date().toISOString(),
  helperSource: 'src/lib/honeybook-pricing.ts',
  officialFeeSource: HONEYBOOK_US_PAYMENT_FEES.sourceUrl,
  totalChecks: checks.length,
  passedChecks: passed,
  failedChecks: checks.length - passed,
  allPassed: passed === checks.length,
  checks,
};

const outPath = process.argv[2];
if (outPath) {
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
}
console.log(`Production pricing helper verified: ${passed}/${checks.length} PASSED.`);
if (!report.allPassed) process.exit(1);
