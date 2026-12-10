import { Metadata } from 'next';
import Link from 'next/link';
import { PricingCalculator } from '@/components/PricingCalculator';
import { Breadcrumb } from '@/components/Breadcrumb';
import { buildMetadata } from '@/lib/metadata';
import { basePageGraph, faqPage as faqPageNode, webApplication } from '@/lib/schema';
import { JsonLd } from '@/components/JsonLd';
import { calculatePricingEstimate, PricingNumericInputs } from '@/lib/pricing-math';

const WORKED_SCENARIOS: Array<{ label: string; inputs: PricingNumericInputs }> = [
  {
    label: 'UK Wedding Photographer (£40,000 take-home, 30 shoots)',
    inputs: { cur: 'GBP', take: 40000, shoots: 30, costs: 8000, tax: 25, shootH: 8, hiddenH: 14 },
  },
  {
    label: 'US Full-Time Wedding Photographer ($60,000 take-home, 25 shoots)',
    inputs: { cur: 'USD', take: 60000, shoots: 25, costs: 12000, tax: 28, shootH: 9, hiddenH: 16 },
  },
  {
    label: 'US Portrait & Family Photographer ($45,000 take-home, 60 shoots)',
    inputs: { cur: 'USD', take: 45000, shoots: 60, costs: 7500, tax: 25, shootH: 2, hiddenH: 5 },
  },
];

const PRICING_FAQS = [
  {
    question: 'Why is my take-home hourly rate so much lower than my per-shoot fee?',
    answer:
      'A shoot fee must cover annual software, gear, insurance, taxes, and every hidden hour spent culling, editing, emailing, and traveling. Dividing net take-home by total hours per shoot reveals your true hourly pay.',
  },
  {
    question: 'How many hidden hours should a wedding photographer include?',
    answer:
      'Most wedding photographers spend 12 to 20 hours outside the wedding day on client calls, timelines, culling, editing, gallery delivery, and admin. Adding those hours shows the real impact on hourly earnings.',
  },
  {
    question: 'How does reducing editing time change my hourly rate?',
    answer:
      'Cutting 5 hidden hours per shoot keeps your per-shoot fee identical while raising your effective take-home hourly rate, because you earn the same net income in fewer total working hours.',
  },
  {
    question: 'Does this photography pricing calculator save or send my figures?',
    answer:
      'No. All calculations run locally in your browser. Financial inputs are never sent to our servers or included in optional measurement events.',
  },
  {
    question: 'Can I use this calculator for UK, US, or European photography businesses?',
    answer:
      'Yes. Switch between GBP, USD, and EUR and adjust your local effective tax rate and annual overhead to match your business.',
  },
];

export const metadata: Metadata = buildMetadata({
  path: '/tools/pricing-calculator',
  title: 'Photography Pricing Calculator (Free): Per-Shoot & Hourly',
  description:
    'Calculate your per-shoot price, gross hourly rate, and take-home hourly rate from your target salary, shoots, costs, tax rate, and hidden hours.',
});

export default function PricingCalculatorPage() {
  const graph = basePageGraph({
    path: '/tools/pricing-calculator',
    name: 'Photography Pricing Calculator (Free): Per-Shoot & Hourly',
    description:
      'Work backwards from your desired salary to find what you actually need to charge per shoot, with tax and hidden business hours included.',
    crumbs: [
      { name: 'Home', path: '/' },
      { name: 'Free Tools', path: '/tools' },
      { name: 'Photography Pricing Calculator', path: '/tools/pricing-calculator' },
    ],
    extra: [
      webApplication({
        path: '/tools/pricing-calculator',
        name: 'Photography Pricing Calculator',
        description:
          'Work backwards from your desired salary to find what you actually need to charge per shoot, with tax and hidden business hours included.',
        featureList: [
          'Per-shoot fee estimation from target annual take-home',
          'Gross and take-home hourly rate calculation including hidden editing and admin hours',
          'Multi-currency support (USD, GBP, EUR, CAD, AUD)',
          'Shareable preset and custom URL links',
        ],
      }),
      faqPageNode('/tools/pricing-calculator', PRICING_FAQS),
    ],
  });

  const scenarioRows = WORKED_SCENARIOS.map((s) => ({
    label: s.label,
    inputs: s.inputs,
    est: calculatePricingEstimate(s.inputs),
  }));

  return (
    <div className="bg-[#FAF9F6] min-h-[calc(100vh-200px)]">
      <JsonLd graph={graph} />
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10 pb-16 md:pb-24">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Free Tools', href: '/tools' },
            { label: 'Pricing Calculator' },
          ]}
        />

        {/* Header */}
        <header className="max-w-[760px] mb-8">
          <h1 className="m-0 mb-3 font-serif font-medium text-[clamp(34px,4.2vw,50px)] leading-[1.06] tracking-[-0.015em] text-[#20221F]">
            Photography Pricing Calculator
          </h1>
          <p className="m-0 text-[18px] leading-[1.55] text-[#4A4E49]">
            Most photographers undercharge because they only count the hours they spend holding a camera. Work backwards from your desired salary to find out what you actually need to charge to run a sustainable business.
          </p>
        </header>

        {/* Interactive Calculator */}
        <PricingCalculator />

        {/* Worked Example */}
        <section
          aria-labelledby="worked-example-h"
          className="mt-12 p-6 sm:p-8 bg-white border border-[#DFE2DB] rounded"
        >
          <h2
            id="worked-example-h"
            className="m-0 mb-3.5 font-serif font-medium text-[clamp(24px,2.3vw,30px)] text-[#20221F]"
          >
            Worked example: what hidden hours cost you
          </h2>
          <div className="text-[16px] leading-[1.65] text-[#20221F] space-y-4 max-w-[800px]">
            <p className="m-0">
              Consider a photographer aiming for a <strong>£40,000 annual take-home</strong> from <strong>30 shoots</strong>, with <strong>£8,000 in annual business costs</strong>, an estimated <strong>25% tax rate</strong>, <strong>8 shoot hours</strong>, and <strong>15 hidden hours</strong> per shoot:
            </p>
            <ul className="m-0 pl-5 space-y-2 list-disc text-[#20221F]">
              <li>
                The estimate is <strong>£2,044 per shoot</strong> at 30 shoots.
              </li>
              <li>
                At <strong>23 hours per shoot</strong>, that is approximately <strong>£89/hour gross</strong> and <strong>£58/hour take-home</strong>.
              </li>
              <li>
                If editing takes five more hours per shoot, the same price covers <strong>28 hours</strong>, reducing the rates to approximately <strong>£73/hour gross</strong> and <strong>£48/hour take-home</strong>.
              </li>
            </ul>
            <p className="m-0 text-[#4A4E49]">
              In this example, extra editing time lowers the effective hourly rate because annual costs, bookings, and take-home goals stay the same. Every extra hour spent editing without increasing your price or reducing other unbilled tasks directly reduces what you earn for your time.
            </p>
          </div>
        </section>

        {/* Editorial Explanation Sections */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 mt-14 pt-8 border-t border-[#20221F]">
          <section aria-labelledby="how-h" className="flex-1 min-w-0">
            <h2
              id="how-h"
              className="m-0 mb-3.5 font-serif font-medium text-[clamp(24px,2.3vw,30px)] text-[#20221F]"
            >
              How the estimate works
            </h2>
            <ol className="m-0 mb-4 pl-5 text-[16px] leading-[1.6] text-[#20221F] space-y-2 list-decimal">
              <li>Pre-tax income = desired take-home ÷ (1 − estimated tax rate)</li>
              <li>Required revenue = annual business costs + pre-tax income</li>
              <li>Price per shoot = required revenue ÷ shoots per year</li>
              <li>Hourly rates divide the price, and the take-home share, by shoot hours plus hidden hours.</li>
            </ol>
            <p className="m-0 text-[15px] leading-[1.6] text-[#4A4E49]">
              It applies one flat tax rate to your take-home. It does not model tax bands, personal allowances, VAT or sales tax, pension contributions, or seasonal cash flow. The currency switch changes the symbol only; no exchange rates are applied.
            </p>
          </section>

          <section aria-labelledby="why-h" className="flex-1 min-w-0">
            <h2
              id="why-h"
              className="m-0 mb-3.5 font-serif font-medium text-[clamp(24px,2.3vw,30px)] text-[#20221F]"
            >
              Why most photographers undercharge
            </h2>
            <div className="text-[16px] leading-[1.65] text-[#20221F] space-y-4">
              <p className="m-0">
                The most common pricing mistake in the photography industry is the “hidden hours” trap. When you look at an 8-hour wedding or a 1-hour portrait session, it is easy to multiply that by a standard hourly rate and feel good about the resulting price.
              </p>
              <p className="m-0">
                But the actual time you spend on a client includes emails, consultations, travel, culling, editing, exporting, and delivering the gallery. When you factor in business costs (insurance, CRM software, gallery hosting, camera depreciation, marketing), your true effective hourly rate drops fast.
              </p>
              <p className="m-0">
                Working backward from the take-home salary you want gives you the baseline price per shoot. If the result is higher than you expected, you can raise prices, take fewer, higher-value bookings, or cut unpaid hours with better workflow tools.
              </p>
            </div>

            <p className="mt-4 mb-1.5 text-[14px] font-semibold text-[#20221F]">
              Tools that reduce hidden hours
            </p>
            <ul className="list-none m-0 p-0 border-t border-[#DFE2DB]">
              <li className="border-b border-[#DFE2DB]">
                <Link
                  href="/best-crm-wedding-photographers"
                  className="block py-3 no-underline text-[#20221F] font-medium hover:text-[#3159D7]"
                >
                  Best CRM for wedding photographers{' '}
                  <span className="block text-[14px] font-normal text-[#60645F] mt-0.5">
                    Automating emails, contracts, and invoicing
                  </span>
                </Link>
              </li>
              <li className="border-b border-[#DFE2DB]">
                <Link
                  href="/best-client-gallery-software"
                  className="block py-3 no-underline text-[#20221F] font-medium hover:text-[#3159D7]"
                >
                  Best client gallery software{' '}
                  <span className="block text-[14px] font-normal text-[#60645F] mt-0.5">
                    Delivery and print sales without extra labor
                  </span>
                </Link>
              </li>
              <li className="border-b border-[#DFE2DB]">
                <Link
                  href="/best-ai-culling-editing-software"
                  className="block py-3 no-underline text-[#20221F] font-medium hover:text-[#3159D7]"
                >
                  Best AI culling and editing software{' '}
                  <span className="block text-[14px] font-normal text-[#60645F] mt-0.5">
                    Cutting post-production hours
                  </span>
                </Link>
              </li>
            </ul>
          </section>
        </div>

        {/* Server-rendered worked examples table (Phase 4 & 5) */}
        <section aria-labelledby="worked-examples-h" className="mt-12 pt-8 border-t border-[#DFE2DB]">
          <h2 id="worked-examples-h" className="m-0 mb-2 font-serif font-medium text-[26px] leading-[1.2] text-[#20221F]">
            Worked photography pricing examples
          </h2>
          <p className="m-0 mb-5 text-[15.5px] leading-[1.6] text-[#4A4E49] max-w-[68ch]">
            Computed directly with the calculator&apos;s formula so the reference figures below always match the interactive tool above.
          </p>
          <div className="overflow-x-auto border border-[#DFE2DB] rounded bg-white">
            <table className="w-full border-collapse text-[14.5px] leading-[1.45]">
              <caption className="sr-only">Worked photography pricing scenarios for wedding and portrait businesses</caption>
              <thead>
                <tr className="bg-[#F6F5F1] border-b border-[#20221F] text-left">
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Scenario</th>
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Total hours/shoot</th>
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Required fee/shoot</th>
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Gross hourly</th>
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Take-home hourly</th>
                </tr>
              </thead>
              <tbody>
                {scenarioRows.map((row) => (
                  <tr key={row.label} className="border-b border-[#E6E7E1]">
                    <td className="py-3 px-3.5 font-medium text-[#20221F]">{row.label}</td>
                    <td className="py-3 px-3.5 text-[#4A4E49]">{row.est.hours} hrs</td>
                    <td className="py-3 px-3.5 font-semibold text-[#20221F]">{row.est.price}</td>
                    <td className="py-3 px-3.5 text-[#4A4E49]">{row.est.grossHourly}/hr</td>
                    <td className="py-3 px-3.5 font-semibold text-[#1F6B3A]">{row.est.takeHourly}/hr</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Hourly-rate FAQ (synced with FAQPage JSON-LD) */}
        <section aria-labelledby="pricing-faq-h" className="mt-10 pt-8 border-t border-[#DFE2DB] max-w-[780px]">
          <h2 id="pricing-faq-h" className="m-0 mb-5 font-serif font-medium text-[26px] leading-[1.2] text-[#20221F]">
            Frequently asked questions on photography hourly rates
          </h2>
          <dl className="m-0 divide-y divide-[#DFE2DB]">
            {PRICING_FAQS.map((item) => (
              <div key={item.question} className="py-4">
                <dt className="font-semibold text-[16px] text-[#20221F] mb-1.5">{item.question}</dt>
                <dd className="m-0 text-[15.5px] leading-[1.6] text-[#4A4E49]">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
