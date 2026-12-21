import React from 'react';
import {
  formatUsd,
  getHoneyBookAnnualCostScenarios,
  getHoneyBookPlanComparisons,
  HONEYBOOK_US_PAYMENT_FEES,
} from '@/lib/honeybook-pricing';

interface BarRowProps {
  label: string;
  sublabel?: string;
  badge?: string;
  seriesA: { name: string; value: number; formatted: string; color: string; max: number };
  seriesB: { name: string; value: number; formatted: string; color: string; max: number };
}

function GroupedBarRow({ label, sublabel, badge, seriesA, seriesB }: BarRowProps) {
  const pctA = Math.max(4, Math.round((seriesA.value / seriesA.max) * 1000) / 10);
  const pctB = Math.max(4, Math.round((seriesB.value / seriesB.max) * 1000) / 10);

  return (
    <div className="py-3.5 border-t border-[#E7E9E3] first:border-t-0 first:pt-1">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
        <div>
          <span className="font-sans text-[15px] font-semibold text-[#20221F]">{label}</span>
          {sublabel && <span className="ml-2 font-sans text-[13px] text-[#60645F]">{sublabel}</span>}
        </div>
        {badge && (
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E8F3EC] font-sans text-[13px] font-semibold text-[#1F6B3A]">
            {badge}
          </span>
        )}
      </div>

      <div className="space-y-2">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1 font-sans text-[13px]">
            <span className="text-[#4A4E49]">{seriesA.name}</span>
            <span className="font-semibold text-[#20221F] tabular-nums">{seriesA.formatted}</span>
          </div>
          <div className="w-full h-3.5 bg-[#F1EFE9] rounded-sm overflow-hidden" aria-hidden="true">
            <div
              className="h-full rounded-sm"
              style={{ width: `${pctA}%`, backgroundColor: seriesA.color }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1 font-sans text-[13px]">
            <span className="text-[#4A4E49]">{seriesB.name}</span>
            <span className="font-semibold text-[#20221F] tabular-nums">{seriesB.formatted}</span>
          </div>
          <div className="w-full h-3.5 bg-[#F1EFE9] rounded-sm overflow-hidden" aria-hidden="true">
            <div
              className="h-full rounded-sm"
              style={{ width: `${pctB}%`, backgroundColor: seriesB.color }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function HoneyBookMonthlyVsAnnualChart() {
  const plans = getHoneyBookPlanComparisons();
  const highestValue = Math.max(...plans.map((p) => p.monthlyTwelveMonthTotal));
  const max = Math.ceil(highestValue / 200) * 200;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => formatUsd(max * ratio));

  return (
    <figure
      className="my-6 bg-white border border-[#DFE2DB] rounded-md p-4 sm:p-6"
      role="group"
      aria-label="HoneyBook monthly and annual subscription costs compared across Starter, Essentials, and Premium plans"
    >
      <div className="mb-3">
        <p className="m-0 font-serif text-[22px] sm:text-[24px] font-medium leading-[1.2] text-[#20221F]">
          HoneyBook Monthly vs Annual Pricing
        </p>
        <p className="mt-1 mb-0 font-sans text-[14px] text-[#60645F]">
          12 months of standard US monthly billing vs documented standard annual billing (zero-based USD scale)
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-3 font-sans text-[13px] font-semibold text-[#20221F]">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-xs bg-[#20221F]" aria-hidden="true" />
          12 months of monthly billing
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-xs bg-[#3159D7]" aria-hidden="true" />
          Standard annual billing
        </span>
      </div>

      <div>
        {plans.map((plan) => (
          <GroupedBarRow
            key={plan.id}
            label={plan.name}
            badge={`Save ${formatUsd(plan.annualSavings)}/yr`}
            seriesA={{
              name: `Monthly (${formatUsd(plan.monthlyRate)} × 12)`,
              value: plan.monthlyTwelveMonthTotal,
              formatted: formatUsd(plan.monthlyTwelveMonthTotal),
              color: '#20221F',
              max,
            }}
            seriesB={{
              name: `Standard annual (${formatUsd(plan.annualPerMonth)} × 12)`,
              value: plan.standardAnnualTotal,
              formatted: formatUsd(plan.standardAnnualTotal),
              color: '#3159D7',
              max,
            }}
          />
        ))}
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#E7E9E3] flex justify-between font-sans text-[12px] text-[#60645F] tabular-nums" aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>

      <figcaption className="mt-3 font-sans text-[13px] leading-[1.5] text-[#60645F]">
        Annual subscription costs calculated from documented standard US rates in our vendor registry. Temporary promotions and applicable taxes are excluded.
      </figcaption>
    </figure>
  );
}

export function HoneyBookAnnualCostChart() {
  const { plan, scenarios } = getHoneyBookAnnualCostScenarios('essentials');
  const highestValue = Math.max(...scenarios.map((s) => s.cardTotal));
  const max = Math.ceil(highestValue / 200) * 200;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => formatUsd(max * ratio));

  const achRateLabel = `${(HONEYBOOK_US_PAYMENT_FEES.achPercent * 100).toFixed(1)}%`;
  const cardRateLabel = `${(HONEYBOOK_US_PAYMENT_FEES.visaMastercardPercent * 100).toFixed(1)}% + $${HONEYBOOK_US_PAYMENT_FEES.visaMastercardPerTransactionUsd.toFixed(2)}`;

  return (
    <figure
      className="my-6 bg-white border border-[#DFE2DB] rounded-md p-4 sm:p-6"
      role="group"
      aria-label="HoneyBook annual subscription and payment processing costs at three photography business revenue levels"
    >
      <div className="mb-3">
        <p className="m-0 font-serif text-[22px] sm:text-[24px] font-medium leading-[1.2] text-[#20221F]">
          What HoneyBook Really Costs Per Year
        </p>
        <p className="mt-1 mb-0 font-sans text-[14px] text-[#60645F]">
          {plan.name} ({formatUsd(plan.standardAnnualTotal)}/yr) + US payment processing fees assuming $1,000 average payments (zero-based USD scale)
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-3 font-sans text-[13px] font-semibold text-[#20221F]">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-xs bg-[#3159D7]" aria-hidden="true" />
          ACH bank transfer ({achRateLabel})
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-xs bg-[#20221F]" aria-hidden="true" />
          Visa / Mastercard ({cardRateLabel})
        </span>
      </div>

      <div>
        {scenarios.map((scenario) => (
          <GroupedBarRow
            key={scenario.label}
            label={scenario.label}
            sublabel={scenario.sublabel}
            badge={`${formatUsd(scenario.cardGap)} card gap`}
            seriesA={{
              name: `ACH total (${formatUsd(scenario.subscriptionAnnual)} + ${formatUsd(scenario.achFee)})`,
              value: scenario.achTotal,
              formatted: formatUsd(scenario.achTotal),
              color: '#3159D7',
              max,
            }}
            seriesB={{
              name: `Visa/Mastercard total (${formatUsd(scenario.subscriptionAnnual)} + ${formatUsd(scenario.cardFee)})`,
              value: scenario.cardTotal,
              formatted: formatUsd(scenario.cardTotal),
              color: '#20221F',
              max,
            }}
          />
        ))}
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#E7E9E3] flex justify-between font-sans text-[12px] text-[#60645F] tabular-nums" aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>

      <figcaption className="mt-3 font-sans text-[13px] leading-[1.5] text-[#60645F]">
        Estimated annual costs using HoneyBook {plan.name} at {formatUsd(plan.standardAnnualTotal)} per year from our vendor registry, average transactions of $1,000 and standard US payment processing rates.
      </figcaption>
    </figure>
  );
}
