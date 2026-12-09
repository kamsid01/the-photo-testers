import { ImageResponse } from 'next/og';
import { getSiteData } from '@/lib/site-data';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default async function OgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const site = getSiteData();
  const article = site.bySlug[slug];

  const title = article?.metaTitle || article?.title || 'The Photo Testers';
  const category = article?.catName || 'Photography Software';
  const typeLabel = article?.typeLabel || 'Guide';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAF9F6',
          color: '#20221F',
          padding: '64px 72px',
          borderTop: '14px solid #3159D7',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '3px',
                backgroundColor: '#3159D7',
              }}
            />
            <span
              style={{
                fontSize: '26px',
                fontWeight: 700,
                letterSpacing: '-0.01em',
                color: '#20221F',
              }}
            >
              The Photo Testers
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: '#F3F2EE',
              border: '1px solid #DFE2DB',
              borderRadius: '6px',
              padding: '10px 18px',
              fontSize: '20px',
              fontWeight: 600,
              color: '#3159D7',
            }}
          >
            <span>{category}</span>
            <span style={{ color: '#9CA09A' }}>·</span>
            <span style={{ color: '#4A4E49' }}>{typeLabel}</span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '1020px',
          }}
        >
          <div
            style={{
              fontSize: title.length > 52 ? '52px' : '60px',
              fontWeight: 600,
              lineHeight: 1.12,
              letterSpacing: '-0.025em',
              color: '#20221F',
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #DFE2DB',
            paddingTop: '24px',
            fontSize: '22px',
            color: '#60645F',
          }}
        >
          <span>Independent photography software reviews &amp; comparisons</span>
          <span style={{ color: '#20221F', fontWeight: 600 }}>thephototesters.com</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
