import React from 'react';
import { formatPlanPrice, getOldestCheckedOn, vendors } from '@/data/vendors';

export function Price({
  vendor,
  plan,
  billing = 'annual',
}: {
  vendor: string;
  plan?: string;
  billing?: 'annual' | 'monthly' | 'perpetual';
}) {
  const v = vendors[vendor];
  const pId = plan ?? v?.plans[0]?.id ?? '';
  return <span>{formatPlanPrice(vendor, pId, billing)}</span>;
}

export function Trial({ vendor }: { vendor: string }) {
  const v = vendors[vendor];
  if (!v?.trial?.confirmed || !v.trial.evidence) {
    return <span>Check the vendor&apos;s page</span>;
  }
  return <span>{v.trial.summary}</span>;
}

export function CheckedOn({ vendorIds }: { vendorIds: string[] }) {
  const iso = getOldestCheckedOn(vendorIds);
  const label = new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return (
    <p className="m-0 text-[14px] text-[#60645F]">
      Last verified <time dateTime={iso}>{label}</time>
    </p>
  );
}

export function AtAGlance({ vendorId }: { vendorId: string }) {
  const v = vendors[vendorId];
  if (!v) return null;
  const firstPlan = v.plans[0];
  const priceFrom = firstPlan
    ? formatPlanPrice(
        vendorId,
        firstPlan.id,
        firstPlan.annualPerMonth !== undefined
          ? 'annual'
          : firstPlan.perpetual !== undefined
          ? 'perpetual'
          : 'monthly'
      )
    : 'See vendor site';

  const iso = v.checkedOn;
  const label = new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const rows: Array<{ label: string; value: React.ReactNode }> = [
    { label: 'Price from', value: priceFrom },
    ...(v.trial ? [{ label: 'Free trial', value: v.trial.summary }] : []),
    ...(v.platforms ? [{ label: 'Platforms', value: v.platforms.join(', ') }] : []),
    ...(v.processing
      ? [
          {
            label: 'Processing',
            value: `${v.processing.where === 'local' ? 'Local' : v.processing.where === 'cloud' ? 'Cloud' : 'Local / Cloud'} — ${v.processing.detail}`,
          },
        ]
      : []),
    ...(v.integrations ? [{ label: 'Integrations', value: v.integrations.join(', ') }] : []),
    { label: 'Date checked', value: <time dateTime={iso}>{label}</time> },
  ];

  return (
    <section
      aria-labelledby={`at-a-glance-${vendorId}`}
      className="my-6 bg-white border border-[#DFE2DB] rounded p-5 font-sans"
    >
      <h2
        id={`at-a-glance-${vendorId}`}
        className="m-0 mb-3 text-[13px] font-semibold tracking-[0.05em] uppercase text-[#3159D7]"
      >
        {v.name} at a glance
      </h2>
      <dl className="m-0 divide-y divide-[#E6E7E1] text-[15px]">
        {rows.map((row) => (
          <div key={row.label} className="py-2.5 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-4">
            <dt className="font-semibold text-[#20221F]">{row.label}</dt>
            <dd className="m-0 text-[#4A4E49]">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
