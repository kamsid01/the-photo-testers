import fs from 'node:fs';
import { vendors } from '../src/data/vendors';
import {
  formatUsd,
  getHoneyBookPlanComparisons,
  getHoneyBookAnnualCostScenarios,
} from '../src/lib/honeybook-pricing';
import { buildArticlePageData } from '../src/lib/site-data';
import { faqPage as faqPageNode } from '../src/lib/schema';

function runsToText(runs: Array<{ t: string }> = []): string {
  return runs.map((r) => r.t).join('');
}

function tableCellText(table: any, rowIdx: number, colIdx: number): string {
  return runsToText(table.rows[rowIdx].cells[colIdx].runs);
}

function extractSnapshot() {
  const plans = getHoneyBookPlanComparisons();
  const { scenarios } = getHoneyBookAnnualCostScenarios('essentials');
  const [s20k, s60k, s120k] = scenarios;

  // 1. /honeybook-pricing
  const hbp = buildArticlePageData('honeybook-pricing')!;
  const hbpTables = hbp.blocks.filter((b: any) => b.isTable);
  const hbpQuickAnswer = hbp.boxBlocks
    .filter((b: any) => b.isP)
    .map((b: any) => runsToText(b.runs))
    .join(' ');
  const hbpSavingsTable = hbpTables.find((t: any) => /Potential Annual Saving/i.test(t.head.map((h: any) => h.text).join(' ')));
  const hbpUpgradePara = hbp.blocks.find((b: any) => b.isP && /upgrade needs to save approximately/i.test(runsToText(b.runs)));
  const hbpUpgradeTable = hbpTables.find((t: any) => /Weddings Per Year/i.test(t.head.map((h: any) => h.text).join(' ')));
  const hbp20kTable = hbpTables.find((t: any) => /\$20,000/i.test(t.label));
  const hbp60kTable = hbpTables.find((t: any) => /\$60,000/i.test(t.label));
  const hbp120kTable = hbpTables.find((t: any) => /\$120,000/i.test(t.label));
  const hbpGalleryTable = hbpTables.find((t: any) => /separate gallery subscription/i.test(t.label));
  const hbpDubTable = hbpTables.find((t: any) => /HoneyBook vs Dubsado standard monthly/i.test(t.label));
  const hbpDubDiffPara = hbp.blocks.find((b: any) => b.isP && /At documented standard annual pricing, .*Starter/i.test(runsToText(b.runs)));
  const hbpDubDiffTable = hbpTables.find((t: any) => /HoneyBook Essentials vs Dubsado Premier annual and monthly/i.test(t.label));

  const hbpFaqJsonLd = faqPageNode(
    '/honeybook-pricing',
    hbp.faq.map((f) => ({ question: f.q, answer: runsToText(f.runs) }))
  ) as any;
  const hbpCostFaq = hbpFaqJsonLd.mainEntity[0]?.acceptedAnswer?.text || '';
  const hbpCheapestFaq =
    hbpFaqJsonLd.mainEntity.find((q: any) => /cheapest HoneyBook plan/i.test(q.name))?.acceptedAnswer?.text || '';

  // 2. /dubsado-vs-honeybook
  const dvh = buildArticlePageData('dubsado-vs-honeybook')!;
  const dvhQuickAnswer = dvh.decisionParas.map((p: any) => runsToText(p.runs)).join(' ');
  const dvhTable0 = dvh.blocks.find((b: any) => b.isTable);
  const dvhStartsAtRow = tableCellText(dvhTable0, 6, 1);
  const dvhMonthlyParas = dvh.blocks
    .filter((b: any) => b.isP && /On monthly billing, Dubsado Premier costs \$55 compared with HoneyBook Essentials/i.test(runsToText(b.runs)))
    .map((b: any) => runsToText(b.runs));
  const dvhFaqJsonLd = faqPageNode(
    '/dubsado-vs-honeybook',
    dvh.faq.map((f) => ({ question: f.q, answer: runsToText(f.runs) }))
  ) as any;
  const dvhCheaperFaq =
    dvhFaqJsonLd.mainEntity.find((q: any) => /Is Dubsado cheaper than HoneyBook/i.test(q.name))?.acceptedAnswer?.text || '';

  // 3. /best-crm-for-photographers
  const bcfp = buildArticlePageData('best-crm-for-photographers')!;
  const bcfpTable0 = bcfp.blocks.find((b: any) => b.isTable);
  const bcfpHbPriceCell = tableCellText(bcfpTable0, 0, 3);
  const bcfpUl = bcfp.blocks.find((b: any) => b.isUl && b.items?.some((it: any) => /head-to-head/i.test(runsToText(it.runs))));
  const bcfpHeadToHeadBullet = bcfpUl ? runsToText(bcfpUl.items[1].runs) : '';
  const bcfpFaqJsonLd = faqPageNode(
    '/best-crm-for-photographers',
    bcfp.faq.map((f) => ({ question: f.q, answer: runsToText(f.runs) }))
  ) as any;
  const bcfpCheaperFaq =
    bcfpFaqJsonLd.mainEntity.find((q: any) => /Is Dubsado cheaper than HoneyBook/i.test(q.name))?.acceptedAnswer?.text || '';

  // 4. /photography-crm-vat-gdpr-europe
  const eu = buildArticlePageData('photography-crm-vat-gdpr-europe')!;
  const euHbPricingPara = eu.blocks.find(
    (b: any) => (b.isP || b.isPricing) && /US documented standard annual rates are/i.test(runsToText(b.runs))
  );

  return {
    charts: {
      starterAnnual: plans.find((p) => p.id === 'starter')!.standardAnnualTotal,
      starterSavings: plans.find((p) => p.id === 'starter')!.annualSavings,
      essentialsAnnual: plans.find((p) => p.id === 'essentials')!.standardAnnualTotal,
      essentialsSavings: plans.find((p) => p.id === 'essentials')!.annualSavings,
      s20kAchTotal: s20k.achTotal,
      s20kCardTotal: s20k.cardTotal,
      s60kAchTotal: s60k.achTotal,
      s60kCardTotal: s60k.cardTotal,
      s120kAchTotal: s120k.achTotal,
      s120kCardTotal: s120k.cardTotal,
    },
    hbp: {
      quickAnswer: hbpQuickAnswer,
      starterSavingCell: tableCellText(hbpSavingsTable, 0, 3),
      essentialsSavingCell: tableCellText(hbpSavingsTable, 1, 3),
      upgradePara: runsToText(hbpUpgradePara.runs),
      upgrade10: tableCellText(hbpUpgradeTable, 0, 1),
      upgrade20: tableCellText(hbpUpgradeTable, 1, 1),
      upgrade30: tableCellText(hbpUpgradeTable, 2, 1),
      upgrade40: tableCellText(hbpUpgradeTable, 3, 1),
      upgrade50: tableCellText(hbpUpgradeTable, 4, 1),
      t20kAchTotal: tableCellText(hbp20kTable, 2, 1),
      t20kCardTotal: tableCellText(hbp20kTable, 2, 2),
      t60kAchTotal: tableCellText(hbp60kTable, 2, 1),
      t60kCardTotal: tableCellText(hbp60kTable, 2, 2),
      t120kAchTotal: tableCellText(hbp120kTable, 2, 1),
      t120kCardTotal: tableCellText(hbp120kTable, 2, 2),
      galleryCombined: tableCellText(hbpGalleryTable, 2, 1),
      dubTableStarterMo: tableCellText(hbpDubTable, 0, 1),
      dubTableEssentialsMo: tableCellText(hbpDubTable, 2, 1),
      dubDiffPara: runsToText(hbpDubDiffPara.runs),
      dubDiffStdCell: tableCellText(hbpDubDiffTable, 0, 1),
      dubDiffAdvCell: tableCellText(hbpDubDiffTable, 1, 1),
      dubDiffMoLabel: tableCellText(hbpDubDiffTable, 2, 0),
      dubDiffMoCell: tableCellText(hbpDubDiffTable, 2, 1),
      costFaq: hbpCostFaq,
      cheapestFaq: hbpCheapestFaq,
    },
    dvh: {
      quickAnswer: dvhQuickAnswer,
      startsAtRow: dvhStartsAtRow,
      monthlyParas: dvhMonthlyParas,
      cheaperFaq: dvhCheaperFaq,
    },
    bcfp: {
      hbPriceCell: bcfpHbPriceCell,
      headToHeadBullet: bcfpHeadToHeadBullet,
      cheaperFaq: bcfpCheaperFaq,
    },
    eu: {
      hbPricingPara: runsToText(euHbPricingPara.runs),
    },
  };
}

const hbStarter = vendors.honeybook.plans.find((p) => p.id === 'starter')!;
const hbEssentials = vendors.honeybook.plans.find((p) => p.id === 'essentials')!;

const origStarter = {
  annualPerMonth: hbStarter.annualPerMonth,
  annualTotal: hbStarter.annualTotal,
  monthly: hbStarter.monthly,
  advertisedAnnualPerMonth: hbStarter.advertisedAnnualPerMonth,
  advertisedAnnualTotal: hbStarter.advertisedAnnualTotal,
};
const origEssentials = {
  annualPerMonth: hbEssentials.annualPerMonth,
  annualTotal: hbEssentials.annualTotal,
  monthly: hbEssentials.monthly,
  advertisedAnnualPerMonth: hbEssentials.advertisedAnnualPerMonth,
  advertisedAnnualTotal: hbEssentials.advertisedAnnualTotal,
};

const baseline = extractSnapshot();

// Mutation 1: Starter $29/$348/$36 (adv $30/$360) -> $31/$372/$39 (adv $32/$384)
//             Essentials $49/$588/$59 (adv $38/$456) -> $52/$624/$62 (adv $41/$492)
hbStarter.annualPerMonth = 31;
hbStarter.annualTotal = 372;
hbStarter.monthly = 39;
hbStarter.advertisedAnnualPerMonth = 32;
hbStarter.advertisedAnnualTotal = 384;
hbEssentials.annualPerMonth = 52;
hbEssentials.annualTotal = 624;
hbEssentials.monthly = 62;
hbEssentials.advertisedAnnualPerMonth = 41;
hbEssentials.advertisedAnnualTotal = 492;

const mutated1 = extractSnapshot();

// Mutation 2: Reversed cheaper-vendor test (HoneyBook Essentials $480/yr < Dubsado Premier $525/yr; $50/mo < $55/mo)
hbEssentials.annualPerMonth = 40;
hbEssentials.annualTotal = 480;
hbEssentials.monthly = 50;

const mutated2 = extractSnapshot();

// Mutation 3: Equal-price test (Essentials $525/yr standard & advertised, $55/mo; Starter $335/yr)
hbStarter.annualTotal = 335;
hbStarter.advertisedAnnualTotal = 335;
hbEssentials.annualTotal = 525;
hbEssentials.advertisedAnnualTotal = 525;
hbEssentials.monthly = 55;

const mutated3 = extractSnapshot();

// Restore approved production values immediately
Object.assign(hbStarter, origStarter);
Object.assign(hbEssentials, origEssentials);

const restored = extractSnapshot();

const assertions = [
  // Block 5: Monthly Starter price updates $36 -> $39
  { name: 'hbp_block5_starter_mo', pass: mutated1.hbp.quickAnswer.includes('or $39 when billed monthly') },
  // Block 24: Starter savings = 39*12 - 372 = $96 (matches chart savings)
  { name: 'hbp_block24_starter_save_96', pass: mutated1.hbp.starterSavingCell === '$96' && mutated1.charts.starterSavings === 96 },
  { name: 'hbp_block24_essentials_save_120', pass: mutated1.hbp.essentialsSavingCell === '$120' && mutated1.charts.essentialsSavings === 120 },
  // Blocks 47-48: Essentials upgrade difference ($252) & per-wedding costs
  { name: 'hbp_block47_upgrade_para', pass: mutated1.hbp.upgradePara.includes('$252 more than Starter') && mutated1.hbp.upgradePara.includes('$8.40 per wedding') && mutated1.hbp.upgradePara.includes('10.1 minutes') },
  { name: 'hbp_block48_per_wedding_table', pass: mutated1.hbp.upgrade10 === '$25.20' && mutated1.hbp.upgrade20 === '$12.60' && mutated1.hbp.upgrade30 === '$8.40' && mutated1.hbp.upgrade40 === '$6.30' && mutated1.hbp.upgrade50 === '$5.04' },
  // Blocks 66, 68, 70: Annual cost tables ALWAYS match chart totals
  { name: 'hbp_block66_20k_matches_chart', pass: mutated1.hbp.t20kAchTotal === formatUsd(mutated1.charts.s20kAchTotal) && mutated1.hbp.t20kCardTotal === formatUsd(mutated1.charts.s20kCardTotal) && mutated1.hbp.t20kAchTotal === '$924' && mutated1.hbp.t20kCardTotal === '$1,209' },
  { name: 'hbp_block68_60k_matches_chart', pass: mutated1.hbp.t60kAchTotal === formatUsd(mutated1.charts.s60kAchTotal) && mutated1.hbp.t60kCardTotal === formatUsd(mutated1.charts.s60kCardTotal) && mutated1.hbp.t60kAchTotal === '$1,524' && mutated1.hbp.t60kCardTotal === '$2,379' },
  { name: 'hbp_block70_120k_matches_chart', pass: mutated1.hbp.t120kAchTotal === formatUsd(mutated1.charts.s120kAchTotal) && mutated1.hbp.t120kCardTotal === formatUsd(mutated1.charts.s120kCardTotal) && mutated1.hbp.t120kAchTotal === '$2,424' && mutated1.hbp.t120kCardTotal === '$4,134' },
  // Block 81: Starter ($372) + $240 gallery = $612
  { name: 'hbp_block81_gallery_bundle_612', pass: mutated1.hbp.galleryCombined === '$612' },
  // Blocks 99-101: Monthly plan prices & comparison differences
  { name: 'hbp_block99_monthly_prices', pass: mutated1.hbp.dubTableStarterMo === '$39' && mutated1.hbp.dubTableEssentialsMo === '$62' },
  { name: 'hbp_block100_diff_para', pass: mutated1.hbp.dubDiffPara.includes('$37 less per year') && mutated1.hbp.dubDiffPara.includes('$49 less than') && mutated1.hbp.dubDiffPara.includes('$99 less per year') && mutated1.hbp.dubDiffPara.includes('$33 less than Dubsado Premier') },
  { name: 'hbp_block101_diff_table', pass: mutated1.hbp.dubDiffStdCell === 'Dubsado saves $99/year' && mutated1.hbp.dubDiffAdvCell === 'HoneyBook saves $33/year' && mutated1.hbp.dubDiffMoLabel.includes('($62)') && mutated1.hbp.dubDiffMoCell === 'Dubsado saves $7/month' },
  // Block 126 + FAQ #0: Starter FAQ monthly price updates $36 -> $39 in FAQPage JSON-LD
  { name: 'hbp_block126_cheapest_faq_39', pass: mutated1.hbp.cheapestFaq.includes('or $39 when billed monthly') },
  { name: 'hbp_faq0_cost_faq_39_62', pass: mutated1.hbp.costFaq.includes('$39 for Starter') && mutated1.hbp.costFaq.includes('$62 for Essentials') },
  // /dubsado-vs-honeybook Blocks 0, 19, 30: $59 -> $62 & $4 -> $7
  { name: 'dvh_block0_quick_answer_62', pass: mutated1.dvh.quickAnswer.includes('$7/month cheaper ($55 vs $62)') && !mutated1.dvh.quickAnswer.includes('$59') },
  { name: 'dvh_blocks_19_30_monthly_62', pass: mutated1.dvh.monthlyParas.length === 2 && mutated1.dvh.monthlyParas.every((p) => p.includes('HoneyBook Essentials at $62.') && !p.includes('$59')) },
  { name: 'dvh_table_and_faq_mutated', pass: mutated1.dvh.startsAtRow.includes('$31/mo ($372/yr)') && mutated1.dvh.cheaperFaq.includes('$99/year cheaper') },
  // /best-crm-for-photographers table & FAQPage JSON-LD
  { name: 'bcfp_table_and_faq_mutated', pass: mutated1.bcfp.hbPriceCell.includes('$31/mo ($372/yr)') && mutated1.bcfp.cheaperFaq.includes('$99/yr cheaper') },
  // /photography-crm-vat-gdpr-europe Block 57: advertised $30/$38 -> $32/$41
  { name: 'eu_block57_advertised_resolved', pass: mutated1.eu.hbPricingPara.includes('$32/$41/$83/mo') && mutated1.eu.hbPricingPara.includes('monthly: $39/$62/$129') },
  // Mutation 2 — Reversed cheaper-vendor wording across tables, paragraphs, Quick Answers, visible FAQs & FAQPage JSON-LD
  { name: 'm2_hbp_table_flips_to_honeybook', pass: mutated2.hbp.dubDiffStdCell === 'HoneyBook saves $45/year' && mutated2.hbp.dubDiffMoCell === 'HoneyBook saves $5/month' },
  { name: 'm2_hbp_block100_flips_to_honeybook', pass: mutated2.hbp.dubDiffPara.includes('HoneyBook Essentials costs $45 less per year than Dubsado Premier ($480 vs $525)') && !mutated2.hbp.dubDiffPara.includes('Dubsado Premier costs') },
  { name: 'm2_dvh_quick_answer_flips_to_honeybook', pass: mutated2.dvh.quickAnswer.includes('HoneyBook Essentials is $45/year cheaper than Dubsado Premier ($480 vs $525)') && mutated2.dvh.quickAnswer.includes('HoneyBook Essentials is $5/month cheaper ($50 vs $55)') },
  { name: 'm2_dvh_body_blocks_19_30_flip_to_honeybook', pass: mutated2.dvh.monthlyParas.length === 2 && mutated2.dvh.monthlyParas.every((p) => p.includes('HoneyBook Essentials costs $480 per year, making it $45 cheaper than Dubsado Premier at $525 per year')) },
  { name: 'm2_dvh_faq_jsonld_flips_to_honeybook', pass: mutated2.dvh.cheaperFaq.includes('HoneyBook Essentials ($480/year) is $45/year cheaper than Dubsado Premier ($525/year)') },
  { name: 'm2_bcfp_bullet_and_faq_flip_to_honeybook', pass: mutated2.bcfp.headToHeadBullet.includes('HoneyBook Essentials ($480/yr standard) is $45/yr cheaper than Dubsado Premier ($525/yr)') && mutated2.bcfp.headToHeadBullet.includes('HoneyBook Essentials ($50/mo) is $5/mo cheaper than Dubsado Premier ($55/mo)') && mutated2.bcfp.cheaperFaq.includes('HoneyBook Essentials ($480/yr standard) is $45/yr cheaper than Dubsado Premier ($525/yr)') && mutated2.bcfp.cheaperFaq.includes('HoneyBook Essentials ($50/mo) is $5/mo cheaper than Dubsado Premier ($55/mo)') },
  // Mutation 3 — Equal prices handled cleanly across all 3 articles (no "$0 cheaper" / "saves $0")
  { name: 'm3_equal_hbp_table_and_block100', pass: mutated3.hbp.dubDiffStdCell === 'Same price ($525/year)' && mutated3.hbp.dubDiffAdvCell === 'Same price ($525/year)' && mutated3.hbp.dubDiffMoCell === 'Same price ($55/month)' && mutated3.hbp.dubDiffPara.includes('cost the same per year ($525 vs $525)') && mutated3.hbp.dubDiffPara.includes('cost the same as Dubsado Premier ($525/year)') && !mutated3.hbp.dubDiffPara.includes('$0') },
  { name: 'm3_equal_dvh_qa_body_faq', pass: mutated3.dvh.quickAnswer.includes('cost the same ($525/year)') && mutated3.dvh.quickAnswer.includes('cost the same ($55/month)') && mutated3.dvh.monthlyParas.every((p) => p.includes('cost the same at $525 per year')) && mutated3.dvh.cheaperFaq.includes('cost the same at $525/year') && mutated3.dvh.cheaperFaq.includes('cost the same at $335/year') && !mutated3.dvh.cheaperFaq.includes('$0') },
  { name: 'm3_equal_bcfp_bullet_and_faq', pass: mutated3.bcfp.headToHeadBullet.includes('cost the same at $525/yr') && mutated3.bcfp.headToHeadBullet.includes('cost the same at $55/mo') && mutated3.bcfp.cheaperFaq.includes('cost the same at $525/yr') && mutated3.bcfp.cheaperFaq.includes('cost the same at $55/mo') && !mutated3.bcfp.cheaperFaq.includes('$0') },
  // Baseline & restored parity + baseline table===chart invariant
  { name: 'baseline_tables_match_charts', pass: baseline.hbp.t20kAchTotal === formatUsd(baseline.charts.s20kAchTotal) && baseline.hbp.t60kAchTotal === formatUsd(baseline.charts.s60kAchTotal) && baseline.hbp.t120kAchTotal === formatUsd(baseline.charts.s120kAchTotal) },
  { name: 'restored_matches_baseline_exact', pass: JSON.stringify(restored) === JSON.stringify(baseline) },
];

const passed = assertions.filter((a) => a.pass).length;
const report = {
  generatedAt: new Date().toISOString(),
  mutationsTested: {
    mutation1: 'Starter $29/$348/$36 (adv $30/$360) -> $31/$372/$39 (adv $32/$384); Essentials $49/$588/$59 (adv $38/$456) -> $52/$624/$62 (adv $41/$492)',
    mutation2: 'Reversed: Essentials $480/yr (< Dubsado Premier $525/yr) and $50/mo (< $55/mo)',
    mutation3: 'Equal prices: Essentials $525/yr (standard & advertised) and $55/mo; Starter $335/yr',
  },
  restoredToApproved: true,
  totalAssertions: assertions.length,
  passedAssertions: passed,
  allPassed: passed === assertions.length,
  assertions,
  baseline,
  mutated1,
  mutated2: {
    hbpBlock100: mutated2.hbp.dubDiffPara,
    hbpTable: { std: mutated2.hbp.dubDiffStdCell, mo: mutated2.hbp.dubDiffMoCell },
    dvhQuickAnswer: mutated2.dvh.quickAnswer,
    dvhBody19: mutated2.dvh.monthlyParas[0],
    dvhFaq: mutated2.dvh.cheaperFaq,
    bcfpBullet: mutated2.bcfp.headToHeadBullet,
    bcfpFaq: mutated2.bcfp.cheaperFaq,
  },
  mutated3: {
    hbpBlock100: mutated3.hbp.dubDiffPara,
    hbpTable: { std: mutated3.hbp.dubDiffStdCell, adv: mutated3.hbp.dubDiffAdvCell, mo: mutated3.hbp.dubDiffMoCell },
    dvhQuickAnswer: mutated3.dvh.quickAnswer,
    dvhFaq: mutated3.dvh.cheaperFaq,
    bcfpBullet: mutated3.bcfp.headToHeadBullet,
    bcfpFaq: mutated3.bcfp.cheaperFaq,
  },
  restored,
};

const outPath = process.argv[2];
if (outPath) {
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
}
console.log(`Expanded registry-mutation propagation test: ${passed}/${assertions.length} PASSED.`);
if (!report.allPassed) {
  console.error('FAILED:', assertions.filter((a) => !a.pass));
  process.exit(1);
}
