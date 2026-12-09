import { Metadata } from 'next';
import { InfoLayout } from '@/components/info/InfoLayout';
import { ContactForm } from '@/components/info/ContactForm';
import { buildMetadata } from '@/lib/metadata';
import { basePageGraph } from '@/lib/schema';
import { JsonLd } from '@/components/JsonLd';

export const metadata: Metadata = buildMetadata({
  path: '/contact',
  title: 'Contact | The Photo Testers',
  description:
    'Contact The Photo Testers editorial team to ask a question, report a correction, suggest software for photographers, or request removal from our newsletter.',
});

export default function ContactPage() {
  const graph = basePageGraph({
    path: '/contact',
    type: 'ContactPage',
    name: 'Contact | The Photo Testers',
    description:
      'Contact The Photo Testers editorial team with corrections, tool suggestions, general inquiries, or newsletter removal requests.',
    crumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  });

  return (
    <>
      <JsonLd graph={graph} />
    <InfoLayout currentPage="contact">
      <header className="mb-6">
        <h1 className="m-0 mb-3.5 font-serif font-medium text-[clamp(36px,4.4vw,52px)] leading-[1.05] tracking-[-0.015em] text-[#20221F]">
          Contact
        </h1>
        <p className="m-0 text-[18px] leading-[1.55] text-[#4A4E49]">
          Questions, corrections, software suggestions, or newsletter removal requests. Send a note using the form below and our editorial team will get back to you.
        </p>
      </header>

      <ContactForm />
    </InfoLayout>
    </>
  );
}
