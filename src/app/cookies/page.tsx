import { Metadata } from 'next';
import Link from 'next/link';
import { InfoLayout } from '@/components/info/InfoLayout';
import { CookieSettingsButton } from '@/components/CookieSettingsButton';

const TITLE = 'Cookie Policy and Settings | The Photo Testers';
const DESCRIPTION =
  'See how The Photo Testers remembers privacy choices, measures optional tool use, and handles cookies when you follow an affiliate link.';
const CANONICAL = 'https://www.thephototesters.com/cookies';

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
        alt: 'Cookie Policy',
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

export default function CookiesPage() {
  return (
    <InfoLayout currentPage="cookies">
      <header className="mb-7">
        <h1 className="m-0 mb-2.5 font-serif font-medium text-[clamp(36px,4.4vw,52px)] leading-[1.05] tracking-[-0.015em] text-[#20221F]">
          Cookie Policy
        </h1>
        <p className="m-0 text-[15px] text-[#60645F]">Last updated: December 8, 2026</p>
      </header>

      <div className="text-[17.5px] leading-[1.68] text-[#20221F] font-sans">
        <h2 className="mt-[1.2em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Your choice
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          You can read every guide, use every calculator and contact us with optional measurement
          turned off. Choose Cookie settings here or in the footer to review or change your choice.
        </p>

        <div className="mb-6">
          <CookieSettingsButton variant="button" />
        </div>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Remembering your preference
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          After you save a choice, we use a first-party cookie called{' '}
          <code className="text-[15.5px] bg-[#F1EFE9] px-1.5 py-0.5 rounded text-[#20221F]">
            tpt_privacy_choice
          </code>{' '}
          to remember it in this browser for up to 180 days. It records the choice and its version.
          It contains no name, email address or unique visitor ID. Clearing this site&rsquo;s
          browser data also clears the preference.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Optional site measurement
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          If you accept measurement, we count page visits and actions such as using a calculator or
          copying a share link. The event can include the action, page path, time and, where
          relevant, the referring domain or partner code. We use these records to understand which
          guides and tools people use. Calculator values, form messages and email addresses are
          excluded from measurement events.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Temporary browser storage
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          After you accept measurement, certain tool interactions save a small flag in this
          tab&rsquo;s session storage. For example, the pricing calculator uses the flag to count an
          estimate once even if you change the numbers several times. The flag records that the tool
          was used. It does not contain your estimate.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Affiliate links
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          If you choose to visit a vendor through a commercial link, the vendor or its affiliate
          network may set a referral cookie under its own policy. Your choices on The Photo Testers
          control measurement on this site. You can read more in our{' '}
          <Link
            href="/affiliate-disclosure"
            className="text-[#3159D7] underline hover:text-[#20221F]"
          >
            Affiliate Disclosure
          </Link>
          .
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Changing your mind
        </h2>
        <p className="m-0 text-[#4A4E49]">
          Open <CookieSettingsButton variant="inline-link" /> and choose &ldquo;Decline
          measurement&rdquo; to stop future optional measurement. This clears the tool-use flags in
          your current tab and saves your updated choice. For questions about information already
          processed, use our{' '}
          <Link href="/contact" className="text-[#3159D7] underline hover:text-[#20221F]">
            Contact
          </Link>{' '}
          form.
        </p>
      </div>
    </InfoLayout>
  );
}
