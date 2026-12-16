import Link from 'next/link';
import Image from 'next/image';
import { getSiteData } from '@/lib/site-data';
import { getImageDimensions } from '@/lib/image-dimensions';
import { SERIF, btnPrimary, btnSecondary } from '../ui';

export function HomeHero() {
  const lead = getSiteData().bySlug['aftershoot-review'];
  return (
    <section
      aria-labelledby="home-title"
      style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: 'clamp(20px,5vw,72px) clamp(16px,4vw,40px) clamp(32px,5vw,72px)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))',
        gap: 'clamp(24px,4vw,72px)',
        alignItems: 'end',
      }}
    >
      <div style={{ maxWidth: '560px', paddingBottom: '8px' }}>
        <p style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 600, color: '#3159D7', letterSpacing: '.02em' }}>
          The photographer’s software field guide
        </p>
        <h1
          id="home-title"
          style={{ margin: '0 0 12px', fontFamily: SERIF, fontWeight: 500, fontSize: 'clamp(30px,4.2vw,54px)', lineHeight: 1.06, letterSpacing: '-0.02em', textWrap: 'balance' }}
        >
          Photography software reviews and comparisons for working photographers
        </h1>
        <p style={{ margin: '0 0 12px', fontFamily: SERIF, fontWeight: 500, fontSize: 'clamp(19px,1.8vw,24px)', lineHeight: 1.3, color: '#20221F' }}>
          Better software decisions. More time behind the camera.
        </p>
        <p style={{ margin: '0 0 22px', fontSize: 'clamp(16px,1.4vw,19px)', lineHeight: 1.55, color: '#4A4E49', maxWidth: '30em', textWrap: 'pretty' }}>
          Independent reviews, practical comparisons, and useful tools for choosing the software that fits your photography business.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <Link href="/blog" prefetch={false} className="pt-hover-btn-primary" style={btnPrimary}>Explore reviews</Link>
          <Link href="/tools" prefetch={false} className="pt-hover-border-ink" style={btnSecondary}>Try the free tools</Link>
        </div>
      </div>

      <article style={{ minWidth: 0 }}>
        <Link href={lead.href} prefetch={false} aria-label={`Read ${lead.title}`} style={{ display: 'block', textDecoration: 'none', color: '#20221F' }}>
          <figure style={{ margin: '0 0 18px', background: '#1B1C1A', borderRadius: '4px', overflow: 'hidden', aspectRatio: '4/3', border: '1px solid #DFE2DB', position: 'relative' }}>
            <Image
              src="/assets/hero-camera-laptop.webp"
              alt="A mirrorless camera with a large lens beside an open laptop showing a grid of landscape and still-life photos, on a sunlit desk by a window"
              width={1448}
              height={1086}
              sizes="(max-width: 975px) calc(100vw - 32px), (max-width: 1280px) 46vw, 565px"
              quality={75}
              priority
              fetchPriority="high"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '55% 50%', display: 'block' }}
            />
          </figure>
        </Link>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: '14px', color: '#60645F', marginBottom: '8px' }}>
          <span style={{ fontWeight: 600, color: '#20221F' }}>{lead.typeLabel}</span>
          <span>{lead.catName}</span>
          <span>Updated {lead.updatedDateLabel || lead.dateLabel}</span>
        </div>
        <h2 style={{ margin: '0 0 10px', fontFamily: SERIF, fontWeight: 500, fontSize: 'clamp(26px,2.4vw,32px)', lineHeight: 1.15, letterSpacing: '-0.01em' }}>
          <Link href={lead.href} prefetch={false} className="pt-hover-blue" style={{ color: '#20221F', textDecoration: 'none' }}>{lead.title}</Link>
        </h2>
        <p style={{ margin: '0 0 12px', fontSize: '16px', lineHeight: 1.55, color: '#4A4E49', maxWidth: '40em' }}>
          Flat pricing, offline processing, and the culling that makes it worth buying. Plus the human review pass it still needs, and who should look at Imagen or Narrative instead.
        </p>
      </article>
    </section>
  );
}

const SHOTS = [
  { href: '/best-client-gallery-software#pixieset', src: '/assets/pixieset-v3.webp', alt: 'Pixieset client gallery interface showing portfolio layout and print store controls', pos: '50% 50%', fit: 'contain' as const, name: 'Pixieset', sub: 'Client gallery guide' },
  { href: '/pic-time-vs-pixieset-vs-shootproof', src: '/assets/pic-time.webp', alt: 'Pic-Time client gallery layout displaying editorial photo grid and print shop', pos: '50% 0', fit: 'cover' as const, name: 'Pic-Time', sub: 'Gallery comparison' },
  { href: '/best-crm-wedding-photographers', src: '/assets/honeybook-scheduler.webp', alt: 'HoneyBook online scheduler showing available session times and booking flow', pos: '50% 30%', fit: 'cover' as const, name: 'HoneyBook', sub: 'Wedding CRM guide' },
  { href: '/dubsado-vs-honeybook', src: '/assets/dubsado.webp', alt: 'Dubsado workflow automation builder with triggers and client email steps', pos: '0 0', fit: 'cover' as const, name: 'Dubsado', sub: 'Dubsado vs HoneyBook' },
  { href: '/filterpixel-alternatives', src: '/assets/filterpixel.webp', alt: 'FilterPixel AI culling workspace showing star ratings and sharpness indicators', pos: '50% 50%', fit: 'cover' as const, name: 'FilterPixel', sub: 'FilterPixel alternatives' },
  { href: '/best-photo-culling-software#narrative-select', src: '/assets/narrative-select.webp', alt: 'Narrative Select face comparison panel highlighting eye sharpness and expressions', pos: '50% 50%', fit: 'cover' as const, name: 'Narrative Select', sub: 'Culling software guide' },
];

export function HomeInside() {
  return (
    <section aria-labelledby="h-inside" style={{ borderTop: '1px solid #DFE2DB' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: 'clamp(36px,5vw,56px) clamp(16px,4vw,40px)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px 32px', marginBottom: '22px' }}>
          <h2 id="h-inside" style={{ margin: 0, fontFamily: SERIF, fontWeight: 500, fontSize: 'clamp(24px,2.4vw,30px)', lineHeight: 1.15 }}>Inside the software we cover</h2>
          <p style={{ margin: 0, fontSize: '15px', color: '#60645F' }}>Screenshots of each product, linked to the article that covers it.</p>
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,170px),1fr))', gap: '28px 20px' }}>
          {SHOTS.map((s) => (
            <li key={s.name} style={{ minWidth: 0 }}>
              <Link href={s.href} prefetch={false} className="pt-hover-blue" style={{ display: 'block', textDecoration: 'none', color: '#20221F' }}>
                <span style={{ display: 'block', aspectRatio: '4/3', borderRadius: '3px', overflow: 'hidden', border: '1px solid #DFE2DB', background: '#F3F2EE', marginBottom: '10px' }}>
                  <Image
                    src={s.src}
                    alt={s.alt}
                    width={getImageDimensions(s.src).width}
                    height={getImageDimensions(s.src).height}
                    sizes="(max-width: 768px) 100vw, 240px"
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: s.fit, objectPosition: s.pos, display: 'block' }}
                  />
                </span>
                <span style={{ display: 'block', fontWeight: 600, fontSize: '16px', lineHeight: 1.3 }}>{s.name}</span>
                <span style={{ display: 'block', fontSize: '14px', color: '#60645F', lineHeight: 1.4 }}>{s.sub}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
