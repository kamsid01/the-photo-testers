import { Metadata } from 'next';
import Link from 'next/link';
import { GalleryCostCalculator } from '@/components/GalleryCostCalculator';
import { Breadcrumb } from '@/components/Breadcrumb';
import { buildMetadata } from '@/lib/metadata';
import { basePageGraph, faqPage as faqPageNode, webApplication } from '@/lib/schema';
import { JsonLd } from '@/components/JsonLd';
import { getStandardGalleryPlans } from '@/lib/gallery-plans';

const GALLERY_FAQS = [
  {
    question: 'How much client gallery storage does a wedding photographer need per year?',
    answer:
      'At 25 weddings a year delivering 600 full-resolution JPEGs (~5 MB each), you accumulate roughly 75 GB of new gallery storage per year.',
  },
  {
    question: 'Which client gallery platform is cheapest at 100 GB?',
    answer:
      'Pixieset Plus (100 GB) costs $16/month billed annually ($192/year) with 0% print store commission, while Pic-Time Professional (100 GB) costs $21/month billed annually ($252/year).',
  },
  {
    question: 'Which gallery platforms charge 0% print store commission?',
    answer:
      'Pixieset (on all paid plans), ShootProof (on direct orders across paid plans), and Pic-Time (on Professional and Advanced plans) charge 0% commission.',
  },
  {
    question: 'When does an unlimited gallery plan like SmugMug make sense?',
    answer:
      'If you keep client galleries online indefinitely rather than archiving them after 12 months, unlimited storage tiers like SmugMug ($20/month billed annually) avoid repeated storage upgrades.',
  },
  {
    question: 'Does the gallery calculator store my shoot numbers?',
    answer:
      'No. All storage and plan calculations happen locally in your browser.',
  },
];

export const metadata: Metadata = buildMetadata({
  path: '/tools/gallery-cost-calculator',
  title: 'Gallery Cost Calculator: Compare Pixieset, ShootProof & More',
  description:
    'Enter your annual shoot volume to see the plan you need across six client gallery platforms, and what it costs at published prices.',
});

export default function GalleryCostCalculatorPage() {
  const graph = basePageGraph({
    path: '/tools/gallery-cost-calculator',
    name: 'Gallery Cost Calculator: Compare Pixieset, ShootProof & More',
    description:
      'Enter your annual shoot volume to see the plan you need across six client gallery platforms, and what it costs at published prices.',
    crumbs: [
      { name: 'Home', path: '/' },
      { name: 'Free Tools', path: '/tools' },
      { name: 'Gallery Cost Calculator', path: '/tools/gallery-cost-calculator' },
    ],
    extra: [
      webApplication({
        path: '/tools/gallery-cost-calculator',
        name: 'Client Gallery Cost Calculator',
        description:
          'Enter your annual shoot volume to see the plan you need across six client gallery platforms, and what it costs at published prices.',
        featureList: [
          'Annual gallery storage estimation from shoot count and photos per shoot',
          'Side-by-side plan tier matching across Pixieset, ShootProof, CloudSpot, Pic-Time, SmugMug, and Zenfolio',
          'Annual and monthly cost comparison at published prices',
        ],
      }),
      faqPageNode('/tools/gallery-cost-calculator', GALLERY_FAQS),
    ],
  });

  const reference75Gb = getStandardGalleryPlans(25, 600);

  return (
    <div className="bg-[#FAF9F6] min-h-[calc(100vh-200px)]">
      <JsonLd graph={graph} />
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 md:px-10 py-6 md:py-10 pb-16 md:pb-24">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Free Tools', href: '/tools' },
            { label: 'Gallery Cost Calculator' },
          ]}
        />

        {/* Header */}
        <header className="max-w-[760px] mb-8">
          <h1 className="m-0 mb-3 font-serif font-medium text-[clamp(34px,4.2vw,50px)] leading-[1.06] tracking-[-0.015em] text-[#20221F]">
            Gallery Cost Calculator
          </h1>
          <p className="m-0 text-[18px] leading-[1.55] text-[#4A4E49]">
            Enter your annual shoot volume to see the plan you would likely need on six client gallery platforms, and what it would cost at published prices.
          </p>
        </header>

        {/* Interactive Calculator */}
        <GalleryCostCalculator />

        {/* Editorial Context & Related Guides */}
        <section
          aria-labelledby="works-h"
          className="mt-14 pt-8 border-t border-[#20221F] flex flex-col lg:flex-row gap-8 lg:gap-16"
        >
          <div className="flex-1 min-w-0 max-w-[700px]">
            <h2
              id="works-h"
              className="m-0 mb-3.5 font-serif font-medium text-[clamp(24px,2.3vw,30px)] text-[#20221F]"
            >
              How gallery pricing works
            </h2>
            <div className="text-[16px] leading-[1.65] text-[#20221F] space-y-4">
              <p className="m-0">
                Client gallery platforms structure their pricing around storage volume (decimal gigabytes or terabytes) and feature tiers. Storage-based plans limit the total capacity you can host across active galleries. High-resolution JPEGs average around 5 MB each (1,000 MB = 1 GB), so 15,000 delivered photos require roughly 75 GB and push wedding and portrait photographers past entry limits quickly. All major platforms—including ShootProof, Pixieset, Pic-Time, and CloudSpot—scale primarily by storage capacity, with higher tiers unlocking additional video storage, client management tools, or zero store commissions.
              </p>
              <p className="m-0">
                Store commission is another critical cost lever. Free or entry-level plans often take 15% of print sales made through the gallery store. If you sell a significant volume of albums and prints, that commission percentage can rapidly outstrip the cost of upgrading to a higher-tier, zero-commission plan.
              </p>
            </div>
          </div>

          <div className="w-full lg:w-[360px] shrink-0">
            <p className="m-0 mb-1.5 text-[14px] font-semibold text-[#20221F]">
              Related guides
            </p>
            <ul className="list-none m-0 p-0 border-t border-[#DFE2DB]">
              <li className="border-b border-[#DFE2DB]">
                <Link
                  href="/best-client-gallery-software"
                  className="block py-3 no-underline text-[#20221F] font-medium hover:text-[#3159D7]"
                >
                  Best client gallery software
                  <span className="block text-[14px] font-normal text-[#60645F] mt-0.5">
                    How the platforms compare beyond price
                  </span>
                </Link>
              </li>
              <li className="border-b border-[#DFE2DB]">
                <Link
                  href="/pic-time-vs-pixieset-vs-shootproof"
                  className="block py-3 no-underline text-[#20221F] font-medium hover:text-[#3159D7]"
                >
                  Pic-Time vs Pixieset vs ShootProof
                  <span className="block text-[14px] font-normal text-[#60645F] mt-0.5">
                    The three most popular platforms, side by side
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </section>

        {/* Server-rendered 75 GB reference table (Phase 5 step 11) */}
        <section aria-labelledby="gallery-ref-h" className="mt-10 pt-8 border-t border-[#DFE2DB]">
          <h2 id="gallery-ref-h" className="m-0 mb-2 font-serif font-medium text-[26px] leading-[1.2] text-[#20221F]">
            Reference costs at 75 GB/year (25 shoots × 600 photos)
          </h2>
          <p className="m-0 mb-5 text-[15.5px] leading-[1.6] text-[#4A4E49] max-w-[68ch]">
            Server-rendered baseline from the same plan data used by the calculator above.
          </p>
          <div className="overflow-x-auto border border-[#DFE2DB] rounded bg-white">
            <table className="w-full border-collapse text-[14.5px] leading-[1.45]">
              <caption className="sr-only">Client gallery annual plan costs at 75 GB per year</caption>
              <thead>
                <tr className="bg-[#F6F5F1] border-b border-[#20221F] text-left">
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Platform</th>
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Matching plan</th>
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Annual cost</th>
                </tr>
              </thead>
              <tbody>
                {reference75Gb.map((row) => (
                  <tr key={row.platform} className="border-b border-[#E6E7E1]">
                    <td className="py-3 px-3.5 font-medium text-[#20221F]">{row.platform}</td>
                    <td className="py-3 px-3.5 text-[#4A4E49]">{row.planName}</td>
                    <td className="py-3 px-3.5 font-semibold text-[#20221F]">${row.annualCost}/year</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Gallery FAQ (synced with FAQPage JSON-LD) */}
        <section aria-labelledby="gallery-faq-h" className="mt-10 pt-8 border-t border-[#DFE2DB] max-w-[780px]">
          <h2 id="gallery-faq-h" className="m-0 mb-5 font-serif font-medium text-[26px] leading-[1.2] text-[#20221F]">
            Frequently asked questions on gallery storage costs
          </h2>
          <dl className="m-0 divide-y divide-[#DFE2DB]">
            {GALLERY_FAQS.map((item) => (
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
