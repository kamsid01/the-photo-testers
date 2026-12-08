import { Metadata } from 'next';
import Link from 'next/link';
import { InfoLayout } from '@/components/info/InfoLayout';
import { CookieSettingsButton } from '@/components/CookieSettingsButton';

export const metadata: Metadata = {
  title: 'Privacy Policy | The Photo Testers',
  description:
    'See how The Photo Testers handles contact forms, newsletters, calculator inputs and affiliate links, and how to request access to or deletion of your data.',
  alternates: {
    canonical: 'https://www.thephototesters.com/privacy',
  },
  openGraph: {
    title: 'Privacy Policy | The Photo Testers',
    description:
      'See how The Photo Testers handles contact forms, newsletters, calculator inputs and affiliate links, and how to request access to or deletion of your data.',
    url: 'https://www.thephototesters.com/privacy',
    type: 'website',
    images: [
      {
        url: '/og/default.jpg',
        width: 1200,
        height: 630,
        alt: 'Privacy Policy',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | The Photo Testers',
    description:
      'See how The Photo Testers handles contact forms, newsletters, calculator inputs and affiliate links, and how to request access to or deletion of your data.',
    images: ['/og/default.jpg'],
  },
};

export default function PrivacyPage() {
  return (
    <InfoLayout currentPage="privacy">
      <header className="mb-7">
        <h1 className="m-0 mb-2.5 font-serif font-medium text-[clamp(36px,4.4vw,52px)] leading-[1.05] tracking-[-0.015em] text-[#20221F]">
          Privacy Policy
        </h1>
        <p className="m-0 text-[15px] text-[#60645F]">Last updated: December 8, 2026</p>
      </header>

      <div className="text-[17.5px] leading-[1.68] text-[#20221F] font-sans">
        <h2 className="mt-[1.2em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Who we are and how to reach us
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          The Photo Testers publishes software guides and tools for photographers. Use our{' '}
          <Link href="/contact" className="text-[#3159D7] underline hover:text-[#20221F]">
            Contact
          </Link>{' '}
          form for privacy questions, newsletter removal or requests about information you have
          shared with us.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Contact and newsletter
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          When you contact us, we receive the name, email address, topic and message you submit so
          our editorial team can respond. When you sign up for updates, we receive your email
          address so we can manage your subscription. FormSubmit delivers these submissions to our
          editorial inbox and documents that it retains a submission archive for 30 days separately
          from our own inbox and update list. Sending a general inquiry does not subscribe you to
          the newsletter. To leave the update list, use the{' '}
          <Link href="/contact" className="text-[#3159D7] underline hover:text-[#20221F]">
            Contact
          </Link>{' '}
          form. We never sell, rent, or trade your personal data to third parties.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Calculators and shared links
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          The calculators work in your browser. We exclude the financial and workflow figures you
          enter from measurement events. If you create a custom share link, it can contain your
          selected values in the part of the URL after the{' '}
          <code className="text-[15.5px] bg-[#F1EFE9] px-1.5 py-0.5 rounded text-[#20221F]">#</code>{' '}
          symbol. Someone you share the link with can see those values.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Optional measurement and hosting
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          With your permission, we record page visits and selected tool interactions using our own
          measurement endpoint. An event can include its name, page path, time and referring domain
          or partner code. We use these records to compile usage counts.{' '}
          <CookieSettingsButton variant="inline-link" /> lets you change your choice. Our hosting
          provider, Vercel, may separately process technical requests and access logs to deliver and
          protect the site.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Cookies, browser storage and affiliate links
        </h2>
        <p className="m-0 mb-4 text-[#4A4E49]">
          We remember your privacy choice in a first-party cookie. When optional measurement is
          enabled, some tools also use temporary session storage to avoid double-counting. Our{' '}
          <Link href="/cookies" className="text-[#3159D7] underline hover:text-[#20221F]">
            Cookie Policy
          </Link>{' '}
          explains both. If you follow an affiliate link, the destination vendor or its network may
          set a referral cookie under its own policy.
        </p>

        <h2 className="mt-[1.6em] mb-[0.5em] font-serif font-medium text-[28px] leading-[1.15] text-[#20221F]">
          Your choices and rights
        </h2>
        <p className="m-0 text-[#4A4E49]">
          You can decline or withdraw optional measurement through{' '}
          <CookieSettingsButton variant="inline-link" />, request newsletter removal, or ask to
          access, correct or delete personal information you have provided. Use the{' '}
          <Link href="/contact" className="text-[#3159D7] underline hover:text-[#20221F]">
            Contact
          </Link>{' '}
          form and tell us what you need. Other rights and complaint options may apply depending on
          where you live.
        </p>
      </div>
    </InfoLayout>
  );
}
