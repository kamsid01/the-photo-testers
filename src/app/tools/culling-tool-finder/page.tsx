import { Metadata } from 'next';
import Link from 'next/link';
import { CullingToolFinder } from '@/components/CullingToolFinder';
import { Breadcrumb } from '@/components/Breadcrumb';
import { buildMetadata } from '@/lib/metadata';
import { basePageGraph, faqPage as faqPageNode, webApplication } from '@/lib/schema';
import { JsonLd } from '@/components/JsonLd';
import { vendors } from '@/data/vendors';

const NS_LITE = vendors['narrative-select'].plans[0];
const AF_SELECT = vendors.aftershoot.plans[0];
const FP_STD = vendors.filterpixel.plans[0];
const PM_STD = vendors['photo-mechanic'].plans[0];
const EX_LIFE = vendors['excire-foto'].plans[0];

const CULLING_FAQS = [
  {
    question: 'Which AI culling tool is best for high-volume wedding photographers?',
    answer:
      'Aftershoot Select ($10/month billed annually) is usually the best fit for high-volume weddings because pricing is flat regardless of image count and routine culling runs locally.',
  },
  {
    question: 'Which culling tool works best on an older laptop?',
    answer:
      'FilterPixel ($14.99/month billed annually) offloads DeepCull analysis to cloud servers, making it easier on older laptops as long as you have reliable upload bandwidth.',
  },
  {
    question: 'Which culling tool keeps me in full manual control?',
    answer: `Narrative Select (Lite $${NS_LITE.annualPerMonth}/month billed yearly) assists with face and eye sharpness panels while leaving final picks to you; Photo Mechanic ($${PM_STD.monthly}/month, $${PM_STD.annualTotal}/year, or $${PM_STD.perpetual} perpetual) is 100% manual with zero AI.`,
  },
  {
    question: 'Is there a one-time purchase culling tool with no subscription?',
    answer: `Yes. Photo Mechanic offers a $${PM_STD.perpetual} perpetual licence (manual browsing, no AI) and Excire Foto offers a $${EX_LIFE.perpetual} one-time purchase with local AI culling.`,
  },
  {
    question: 'Which culling tools export directly to Lightroom Classic?',
    answer:
      'Aftershoot, FilterPixel, Narrative Select, and Photo Mechanic all export star ratings and color labels cleanly into Lightroom Classic catalogs.',
  },
];

export const metadata: Metadata = buildMetadata({
  path: '/tools/culling-tool-finder',
  title: 'AI Culling Tool Finder: Which Tool Fits Your Workflow?',
  description:
    'Five quick questions about your volume, priorities, and workflow point to a sensible culling tool to trial first, with a runner-up.',
});

export default function CullingToolFinderPage() {
  const graph = basePageGraph({
    path: '/tools/culling-tool-finder',
    name: 'AI Culling Tool Finder: Which Tool Fits Your Workflow?',
    description:
      'Five quick questions about your volume, priorities, and workflow point to a sensible culling tool to trial first, with a runner-up.',
    crumbs: [
      { name: 'Home', path: '/' },
      { name: 'Free Tools', path: '/tools' },
      { name: 'AI Culling Tool Finder', path: '/tools/culling-tool-finder' },
    ],
    extra: [
      webApplication({
        path: '/tools/culling-tool-finder',
        name: 'AI Culling Tool Finder',
        description:
          'Five quick questions about your volume, priorities, and workflow point to a sensible culling tool to trial first, with a runner-up.',
        featureList: [
          'Five-question culling workflow quiz',
          'Matches shoot volume, budget, and offline/cloud preferences',
          'Primary recommendation plus runner-up with links to full guides',
        ],
      }),
      faqPageNode('/tools/culling-tool-finder', CULLING_FAQS),
    ],
  });

  return (
    <div className="bg-[#FAF9F6] min-h-[calc(100vh-200px)]">
      <JsonLd graph={graph} />
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10 pb-16 md:pb-24">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Free Tools', href: '/tools' },
            { label: 'AI Culling Tool Finder' },
          ]}
        />

        {/* Top Split Layout: Intro on Left, Quiz on Right */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-start">
          <header className="w-full lg:w-[420px] shrink-0">
            <h1 className="m-0 mb-3 font-serif font-medium text-[clamp(34px,4.2vw,50px)] leading-[1.06] tracking-[-0.015em] text-[#20221F]">
              Which AI culling tool should you try first?
            </h1>
            <p className="m-0 mb-4 text-[18px] leading-[1.55] text-[#4A4E49]">
              Five questions about your volume, priorities, and budget. The answers point to a sensible starting tool and a runner-up to trial alongside it.
            </p>
            <p className="m-0 text-[15px] leading-[1.55] text-[#60645F]">
              It’s a simple points system, not a definitive match. Every tool here offers a trial or free tier, so test your top two on a real shoot.
            </p>
          </header>

          <section aria-label="Culling tool quiz" className="flex-1 min-w-0 w-full">
            <CullingToolFinder />
          </section>
        </div>

        {/* Bottom Editorial Context & Reading List */}
        <section
          aria-labelledby="choose-h"
          className="mt-14 pt-8 border-t border-[#20221F] flex flex-col lg:flex-row gap-8 lg:gap-16"
        >
          <div className="flex-1 min-w-0 max-w-[700px]">
            <h2
              id="choose-h"
              className="m-0 mb-3.5 font-serif font-medium text-[clamp(24px,2.3vw,30px)] text-[#20221F]"
            >
              How to choose a culling tool
            </h2>
            <div className="text-[16px] leading-[1.65] text-[#20221F] space-y-4">
              <p className="m-0">
                Choosing culling software depends heavily on your post-production philosophy. If you shoot high-volume weddings and want selection and color editing handled in one continuous run, an all-in-one AI tool like Aftershoot or Imagen AI is often the most cost-effective and time-saving route. If you want strict personal control over which images make the final cut, you may prefer an assist-first tool like Narrative Select that flags blinks and missed focus but leaves keepers up to you.
              </p>
              <p className="m-0">
                Consider your hardware and connectivity too. Several AI tools rely on cloud compute, requiring a reliable broadband connection. If offline travel culling (on flights or remote locations) is mandatory, look at Photo Mechanic or tools whose machine learning models execute locally on your laptop GPU.
              </p>
            </div>
          </div>

          <div className="w-full lg:w-[360px] shrink-0">
            <p className="m-0 mb-1.5 text-[14px] font-semibold text-[#20221F]">
              Read more before you decide
            </p>
            <ul className="list-none m-0 p-0 border-t border-[#DFE2DB]">
              <li className="border-b border-[#DFE2DB]">
                <Link
                  href="/best-ai-culling-editing-software"
                  className="block py-3 no-underline text-[#20221F] font-medium hover:text-[#3159D7]"
                >
                  Best AI culling and editing software
                  <span className="block text-[14px] font-normal text-[#60645F] mt-0.5">
                    All-in-one platforms like Aftershoot and Imagen
                  </span>
                </Link>
              </li>
              <li className="border-b border-[#DFE2DB]">
                <Link
                  href="/best-photo-culling-software"
                  className="block py-3 no-underline text-[#20221F] font-medium hover:text-[#3159D7]"
                >
                  Best photo culling software
                  <span className="block text-[14px] font-normal text-[#60645F] mt-0.5">
                    Dedicated culling with Narrative Select and Photo Mechanic
                  </span>
                </Link>
              </li>
              <li className="border-b border-[#DFE2DB]">
                <Link
                  href="/aftershoot-vs-imagen"
                  className="block py-3 no-underline text-[#20221F] font-medium hover:text-[#3159D7]"
                >
                  Aftershoot vs Imagen
                  <span className="block text-[14px] font-normal text-[#60645F] mt-0.5">
                    Flat fee or per photo, and where the cost lines cross
                  </span>
                </Link>
              </li>
              <li className="border-b border-[#DFE2DB]">
                <Link
                  href="/filterpixel-alternatives"
                  className="block py-3 no-underline text-[#20221F] font-medium hover:text-[#3159D7]"
                >
                  FilterPixel alternatives
                  <span className="block text-[14px] font-normal text-[#60645F] mt-0.5">
                    How budget options compare with the rest of the field
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </section>

        {/* Server-rendered culling summary table (Phase 5 step 11) */}
        <section aria-labelledby="culling-ref-h" className="mt-10 pt-8 border-t border-[#DFE2DB]">
          <h2 id="culling-ref-h" className="m-0 mb-2 font-serif font-medium text-[26px] leading-[1.2] text-[#20221F]">
            Culling tools compared at a glance
          </h2>
          <div className="overflow-x-auto border border-[#DFE2DB] rounded bg-white mt-4">
            <table className="w-full border-collapse text-[14.5px] leading-[1.45]">
              <caption className="sr-only">Summary comparison of five photo culling tools</caption>
              <thead>
                <tr className="bg-[#F6F5F1] border-b border-[#20221F] text-left">
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Tool</th>
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Best for</th>
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Processing</th>
                  <th scope="col" className="py-3 px-3.5 font-semibold text-[#20221F]">Price from</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[#E6E7E1]">
                  <td className="py-3 px-3.5 font-medium text-[#20221F]">Aftershoot Select</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">High-volume weddings &amp; flat pricing</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">Local, with optional uploads</td>
                  <td className="py-3 px-3.5 font-semibold text-[#20221F]">${AF_SELECT.annualPerMonth}/mo annual</td>
                </tr>
                <tr className="border-b border-[#E6E7E1]">
                  <td className="py-3 px-3.5 font-medium text-[#20221F]">FilterPixel</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">Older laptops &amp; genre-specific DeepCull</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">Cloud</td>
                  <td className="py-3 px-3.5 font-semibold text-[#20221F]">${FP_STD.annualPerMonth}/mo annual</td>
                </tr>
                <tr className="border-b border-[#E6E7E1]">
                  <td className="py-3 px-3.5 font-medium text-[#20221F]">Narrative Select</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">Assisted culling with face &amp; eye panels</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">Local</td>
                  <td className="py-3 px-3.5 font-semibold text-[#20221F]">Lite ${NS_LITE.annualPerMonth}/mo billed yearly</td>
                </tr>
                <tr className="border-b border-[#E6E7E1]">
                  <td className="py-3 px-3.5 font-medium text-[#20221F]">Photo Mechanic</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">Manual high-speed browsing &amp; IPTC tagging</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">Local (100% offline)</td>
                  <td className="py-3 px-3.5 font-semibold text-[#20221F]">${PM_STD.monthly}/mo, ${PM_STD.annualTotal}/yr, or ${PM_STD.perpetual} perpetual</td>
                </tr>
                <tr className="border-b border-[#E6E7E1]">
                  <td className="py-3 px-3.5 font-medium text-[#20221F]">Excire Foto</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">One-time AI purchase with no subscription</td>
                  <td className="py-3 px-3.5 text-[#4A4E49]">Local</td>
                  <td className="py-3 px-3.5 font-semibold text-[#20221F]">${EX_LIFE.perpetual} one-time</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Culling FAQ (synced with FAQPage JSON-LD) */}
        <section aria-labelledby="culling-faq-h" className="mt-10 pt-8 border-t border-[#DFE2DB] max-w-[780px]">
          <h2 id="culling-faq-h" className="m-0 mb-5 font-serif font-medium text-[26px] leading-[1.2] text-[#20221F]">
            Frequently asked questions on photo culling tools
          </h2>
          <dl className="m-0 divide-y divide-[#DFE2DB]">
            {CULLING_FAQS.map((item) => (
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
