import { Metadata } from 'next';
import Link from 'next/link';
import { InfoLayout } from '@/components/info/InfoLayout';

const TITLE = 'Legal Notice | The Photo Testers';
const DESCRIPTION =
  'Find publisher information for The Photo Testers, explore our editorial and affiliate policies, and contact us about corrections, rights or permissions.';
const CANONICAL = 'https://www.thephototesters.com/legal';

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
        alt: 'Legal Notice',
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

export default function LegalPage() {
  return (
    <InfoLayout currentPage="legal">
      <header className="mb-7">
        <h1 className="m-0 mb-2.5 font-serif font-medium text-[clamp(36px,4.4vw,52px)] leading-[1.05] tracking-[-0.015em] text-[#20221F]">
          Legal Notice
        </h1>
        <p className="m-0 text-[15px] text-[#60645F]">Last updated: December 8, 2026</p>
      </header>

      <div className="text-[17.5px] leading-[1.68] text-[#20221F] font-sans">
        <h2 className="mt-[1.2em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          About the publication
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          The Photo Testers is an independent editorial publication covering software for working
          photographers. We publish reviews, comparisons, buying guides and free planning tools. Our{' '}
          <Link href="/how-we-review" className="text-[#3159D7] underline hover:text-[#20221F]">
            How We Review
          </Link>{' '}
          page explains how we assess software and identify the evidence we use.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Funding and editorial decisions
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          Some links can earn us a commission if a reader signs up or buys from a vendor. Our{' '}
          <Link
            href="/affiliate-disclosure"
            className="text-[#3159D7] underline hover:text-[#20221F]"
          >
            Affiliate Disclosure
          </Link>{' '}
          explains the arrangement. We choose our recommendations on editorial grounds.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Rights and permissions
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          We publish original editorial material alongside third-party product names, trademarks and
          attributed screenshots. For a reuse request or a rights concern, send the page URL and a
          description through our{' '}
          <Link href="/contact" className="text-[#3159D7] underline hover:text-[#20221F]">
            Contact
          </Link>{' '}
          form.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Contact and policies
        </h2>
        <p className="m-0 text-[#4A4E49]">
          For a factual correction, choose &ldquo;
          <Link
            href="/contact?topic=correction"
            className="text-[#3159D7] underline hover:text-[#20221F]"
          >
            Correction
          </Link>
          &rdquo; on the{' '}
          <Link href="/contact" className="text-[#3159D7] underline hover:text-[#20221F]">
            Contact
          </Link>{' '}
          form. For a privacy or permissions request, choose &ldquo;
          <Link
            href="/contact?topic=general"
            className="text-[#3159D7] underline hover:text-[#20221F]"
          >
            General question
          </Link>
          &rdquo;. Our{' '}
          <Link href="/terms" className="text-[#3159D7] underline hover:text-[#20221F]">
            Terms of Use
          </Link>
          ,{' '}
          <Link href="/privacy" className="text-[#3159D7] underline hover:text-[#20221F]">
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link href="/cookies" className="text-[#3159D7] underline hover:text-[#20221F]">
            Cookie Policy
          </Link>{' '}
          explain how the site and its tools operate.
        </p>
      </div>
    </InfoLayout>
  );
}
