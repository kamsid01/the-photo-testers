import { Metadata } from 'next';
import Link from 'next/link';
import { InfoLayout } from '@/components/info/InfoLayout';

const TITLE = 'Terms of Use | The Photo Testers';
const DESCRIPTION =
  'Read the terms for using The Photo Testers’ software guides, comparison articles, free photography calculators, and links to third-party vendors.';
const CANONICAL = 'https://www.thephototesters.com/terms';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: CANONICAL,
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: 'website',
    images: [
      {
        url: '/og/default.jpg',
        width: 1200,
        height: 630,
        alt: 'Terms of Use',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og/default.jpg'],
  },
};

export default function TermsPage() {
  return (
    <InfoLayout currentPage="terms">
      <header className="mb-7">
        <h1 className="m-0 mb-2.5 font-serif font-medium text-[clamp(36px,4.4vw,52px)] leading-[1.05] tracking-[-0.015em] text-[#20221F]">
          Terms of Use
        </h1>
        <p className="m-0 text-[15px] text-[#60645F]">Last updated: December 8, 2026</p>
      </header>

      <div className="text-[17.5px] leading-[1.68] text-[#20221F] font-sans">
        <h2 className="mt-[1.2em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          About these terms
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          These terms cover the articles, comparisons and free tools published by The Photo Testers.
          You can read our guides and use our calculators for personal or business planning.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Editorial information
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          Our reviews and guides explain the evidence behind our recommendations. Software features,
          prices, taxes and plan limits can change after we publish. Check the date and billing
          basis shown in the article, then confirm the details that matter to you with the vendor
          before buying.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Calculators and recommendations
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          Our tools produce estimates from the figures you enter and the assumptions shown. A
          pricing estimate can help you plan a shoot. A storage estimate can help you compare
          gallery plans. Your actual costs, taxes, income and workflow can differ. For tax,
          financial or legal advice specific to your business, consult a qualified professional.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Vendor purchases and affiliate links
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          When you follow a link and buy from a vendor, you deal directly with that vendor. Its
          terms govern the subscription, payment, cancellation and refund. We may earn a commission
          from some referrals. Our{' '}
          <Link
            href="/affiliate-disclosure"
            className="text-[#3159D7] underline hover:text-[#20221F]"
          >
            Affiliate Disclosure
          </Link>{' '}
          explains how that works.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Using and sharing our work
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          You are welcome to link to our articles, share calculator results and use the embed code
          we provide. For permission to republish an article, screenshot or other material beyond
          what applicable law permits,{' '}
          <Link href="/contact" className="text-[#3159D7] underline hover:text-[#20221F]">
            contact us
          </Link>
          . Product names, trademarks and third-party screenshots belong to their respective owners.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Corrections and questions
        </h2>
        <p className="m-0 text-[#4A4E49]">
          If you spot an error, choose &ldquo;
          <Link
            href="/contact?topic=correction"
            className="text-[#3159D7] underline hover:text-[#20221F]"
          >
            Correction
          </Link>
          &rdquo; on our{' '}
          <Link href="/contact" className="text-[#3159D7] underline hover:text-[#20221F]">
            Contact
          </Link>{' '}
          form and include the page URL. Use the same form for questions about these terms. These
          terms do not limit rights you have under applicable law.
        </p>
      </div>
    </InfoLayout>
  );
}
