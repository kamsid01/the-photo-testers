export interface ImageDimensions {
  width: number;
  height: number;
}

export const IMAGE_DIMENSIONS: Record<string, ImageDimensions> = {
  '/assets/3d-lut-creator.webp': { width: 877, height: 527 },
  '/assets/aftershoot-homepage.webp': { width: 1800, height: 945 },
  '/assets/cloudspot.png': { width: 1024, height: 571 },
  '/assets/cloudspot.webp': { width: 960, height: 535 },
  '/assets/default.jpg': { width: 1200, height: 630 },
  '/assets/default.webp': { width: 960, height: 504 },
  '/assets/dehancer-photo.webp': { width: 1528, height: 1000 },
  '/assets/dubsado.png': { width: 1024, height: 1024 },
  '/assets/dubsado.webp': { width: 960, height: 960 },
  '/assets/evoto.png': { width: 1024, height: 717 },
  '/assets/evoto.webp': { width: 960, height: 672 },
  '/assets/excire-foto.png': { width: 1024, height: 576 },
  '/assets/excire-foto.webp': { width: 960, height: 540 },
  '/assets/filterpixel.png': { width: 1376, height: 768 },
  '/assets/filterpixel.webp': { width: 960, height: 536 },
  '/assets/hero-camera-laptop-480.webp': { width: 480, height: 360 },
  '/assets/hero-camera-laptop-800.webp': { width: 800, height: 600 },
  '/assets/hero-camera-laptop.png': { width: 1448, height: 1086 },
  '/assets/hero-camera-laptop.webp': { width: 1448, height: 1086 },
  '/assets/honeybook-scheduler.png': { width: 1024, height: 817 },
  '/assets/honeybook-scheduler.webp': { width: 960, height: 766 },
  '/assets/thumbs/honeybook-pricing.webp': { width: 1200, height: 630 },
  '/assets/charts/honeybook-monthly-vs-annual.webp': { width: 1200, height: 660 },
  '/assets/charts/honeybook-annual-cost-comparison.webp': { width: 1200, height: 660 },
  '/assets/imagen-ai-review-home-page-1536x994.jpg': { width: 1536, height: 994 },
  '/assets/imagen-ai-review-home-page-1536x994.webp': { width: 960, height: 621 },
  '/assets/narrative-select.png': { width: 1024, height: 652 },
  '/assets/narrative-select.webp': { width: 960, height: 611 },
  '/assets/photo-mechanic.png': { width: 1024, height: 575 },
  '/assets/photo-mechanic.webp': { width: 960, height: 539 },
  '/assets/pic-time.png': { width: 1024, height: 659 },
  '/assets/pic-time.webp': { width: 960, height: 618 },
  '/assets/pixieset-v3.jpg': { width: 2400, height: 1260 },
  '/assets/pixieset-v3.webp': { width: 960, height: 504 },
  '/assets/pixieset.png': { width: 3306, height: 2480 },
  '/assets/pixieset.webp': { width: 960, height: 720 },
  '/assets/shootproof.png': { width: 1024, height: 559 },
  '/assets/shootproof.webp': { width: 960, height: 524 },
  '/assets/smugmug.jpg': { width: 1024, height: 587 },
  '/assets/smugmug.webp': { width: 960, height: 550 },
  '/assets/studio-ninja.webp': { width: 1600, height: 1362 },
  '/assets/zenfolio.png': { width: 1024, height: 539 },
  '/assets/zenfolio.webp': { width: 960, height: 505 },
  '/og/default.jpg': { width: 1200, height: 630 },
  '/logo.png': { width: 512, height: 512 },
  '/assets/thumbs/aftershoot-vs-evoto.webp': { width: 640, height: 400 },
  '/assets/thumbs/aftershoot-vs-imagen.webp': { width: 640, height: 400 },
  '/assets/thumbs/narrative-select-alternatives.webp': { width: 640, height: 400 },
  '/assets/thumbs/lightroom-vs-lightroom-classic.webp': { width: 640, height: 400 },
  '/assets/thumbs/the-admin-work-thats-quietly-costing-you-bookings.webp': { width: 640, height: 400 },
  '/assets/thumbs/how-ai-culling-changed-wedding-post-production.webp': { width: 640, height: 400 },
  '/assets/thumbs/photography-crm-vat-gdpr-europe.webp': { width: 640, height: 400 },
  '/assets/thumbs/photography-crm-pic-time-integration.webp': { width: 640, height: 400 },
  '/assets/thumbs/photography-crm-built-in-scheduler.webp': { width: 640, height: 400 },
};

export const ARTICLE_THUMBNAILS: Record<string, string> = {
  'aftershoot-vs-evoto': '/assets/thumbs/aftershoot-vs-evoto.webp',
  'aftershoot-vs-imagen': '/assets/thumbs/aftershoot-vs-imagen.webp',
  'narrative-select-alternatives': '/assets/thumbs/narrative-select-alternatives.webp',
  'lightroom-vs-lightroom-classic': '/assets/thumbs/lightroom-vs-lightroom-classic.webp',
  'the-admin-work-thats-quietly-costing-you-bookings':
    '/assets/thumbs/the-admin-work-thats-quietly-costing-you-bookings.webp',
  'how-ai-culling-changed-wedding-post-production':
    '/assets/thumbs/how-ai-culling-changed-wedding-post-production.webp',
  'photography-crm-vat-gdpr-europe': '/assets/thumbs/photography-crm-vat-gdpr-europe.webp',
  'photography-crm-pic-time-integration': '/assets/thumbs/photography-crm-pic-time-integration.webp',
  'photography-crm-built-in-scheduler': '/assets/thumbs/photography-crm-built-in-scheduler.webp',
};

export function getArticleThumbnail(slug: string, fallbackImg?: string | null): string | null {
  if (ARTICLE_THUMBNAILS[slug]) return ARTICLE_THUMBNAILS[slug];
  if (!fallbackImg) return null;
  return fallbackImg.startsWith('/') ? fallbackImg : `/${fallbackImg}`;
}

export function getImageDimensions(src?: string | null): ImageDimensions {
  if (!src) return { width: 1200, height: 630 };
  const clean = src.startsWith('/') ? src : `/${src}`;
  if (clean.startsWith('/assets/thumbs/')) return { width: 640, height: 400 };
  return IMAGE_DIMENSIONS[clean] ?? { width: 1200, height: 630 };
}
