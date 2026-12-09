import type { Vendor } from './types';

export type { Vendor, VendorPlan, VendorFactItem, CurrencyCode } from './types';

const CHECKED = '2026-12-09';

export const vendors: Record<string, Vendor> = {
  aftershoot: {
    id: 'aftershoot',
    name: 'Aftershoot',
    url: 'https://aftershoot.com',
    pricingUrl: 'https://aftershoot.com/pricing',
    trialUrl: 'https://aftershoot.com/pricing',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'select',
        name: 'Select (culling)',
        monthly: 15,
        annualPerMonth: 10,
        annualTotal: 120,
        currency: 'USD',
        notes: 'Unlimited AI culling; flat fee with no per-image charges.',
        sourceUrl: 'https://aftershoot.com/pricing',
      },
      {
        id: 'edit',
        name: 'Edit (culling + AI editing)',
        monthly: 40,
        annualPerMonth: 30,
        annualTotal: 360,
        currency: 'USD',
        notes: 'Unlimited culling and personal AI editing profiles.',
        sourceUrl: 'https://aftershoot.com/pricing',
      },
      {
        id: 'retouch',
        name: 'Retouch (AI retouching)',
        monthly: 25,
        annualPerMonth: 20,
        annualTotal: 240,
        currency: 'USD',
        notes: 'Standalone AI portrait retouching add-on.',
        sourceUrl: 'https://aftershoot.com/pricing',
      },
      {
        id: 'complete',
        name: 'Complete (Select + Edit + Retouch)',
        monthly: 60,
        annualPerMonth: 45,
        annualTotal: 540,
        currency: 'USD',
        notes: 'All three modules bundled with unlimited images.',
        sourceUrl: 'https://aftershoot.com/pricing',
      },
    ],
    trial: {
      summary: '30-day free trial with full access and no credit card required.',
      sourceUrl: 'https://aftershoot.com/pricing',
    },
    processing: {
      where: 'local',
      detail:
        "Routine culling, editing and retouching run on your computer. Two things upload: low-resolution copies while the 'Help improve Aftershoot's AI' toggle is on, which is the default, and the images you pick when training a custom profile.",
      sourceUrl: 'https://aftershoot.com/ai-transparency',
    },
    platforms: ['macOS', 'Windows'],
    integrations: ['Adobe Lightroom Classic', 'Capture One', 'Adobe Bridge'],
    checkedOn: CHECKED,
  },

  photon: {
    id: 'photon',
    name: 'Photon by Aftershoot',
    url: 'https://getphoton.com',
    pricingUrl: 'https://getphoton.com',
    trialUrl: 'https://getphoton.com',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'free',
        name: 'Free desktop app',
        monthly: 0,
        annualPerMonth: 0,
        annualTotal: 0,
        currency: 'USD',
        notes: '100% free standalone RAW editor with AI Coach; no subscription or watermark.',
        sourceUrl: 'https://getphoton.com',
      },
    ],
    trial: {
      summary: 'Completely free to download and use with no credit card required.',
      sourceUrl: 'https://getphoton.com',
    },
    processing: {
      where: 'local',
      detail: 'Standalone desktop RAW editor for macOS and Windows with interactive AI Coach guidance.',
      sourceUrl: 'https://getphoton.com',
    },
    platforms: ['macOS', 'Windows'],
    integrations: ['Standalone RAW & JPEG editor (Canon, Sony, Nikon, Fujifilm, Panasonic, OM System, iPhone)'],
    checkedOn: CHECKED,
  },

  imagen: {
    id: 'imagen',
    name: 'Imagen AI',
    url: 'https://imagen-ai.com',
    pricingUrl: 'https://imagen-ai.com/pricing',
    trialUrl: 'https://imagen-ai.com/pricing',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'payg',
        name: 'Pay-as-you-go',
        monthly: 7,
        perPhoto: 0.05,
        currency: 'USD',
        notes: '$0.05/photo base edit ($7/month minimum spend).',
        sourceUrl: 'https://imagen-ai.com/pricing',
      },
    ],
    trial: {
      summary: '1,000 free AI edits for new accounts.',
      sourceUrl: 'https://imagen-ai.com/pricing',
    },
    processing: {
      where: 'cloud',
      detail: 'Cloud-based AI editing using Lightroom Smart Previews or RAW+XMP uploads.',
      sourceUrl: 'https://imagen-ai.com',
    },
    platforms: ['macOS', 'Windows'],
    integrations: ['Adobe Lightroom Classic', 'Adobe Lightroom', 'Adobe Photoshop', 'Adobe Bridge'],
    addOnTools: [
      { name: 'Crop', priceNote: '$0.01/photo' },
      { name: 'Straighten', priceNote: '$0.01/photo' },
      { name: 'Subject Mask', priceNote: '$0.01/photo' },
      { name: 'Smooth Skin', priceNote: '$0.01/photo' },
    ],
    facts: [
      {
        key: 'profile_training_min',
        value: 'At least 2,000 edited photos (3,000 to 5,000+ recommended for higher consistency)',
        sourceUrl: 'https://imagen-ai.com',
        confirmed: true,
      },
      {
        key: 'capture_one',
        value: "Imagen's documentation lists Lightroom Classic, Lightroom, Photoshop and Bridge. Capture One is not listed.",
        sourceUrl: 'https://imagen-ai.com',
        confirmed: true,
      },
    ],
    checkedOn: CHECKED,
  },

  'narrative-select': {
    id: 'narrative-select',
    name: 'Narrative Select',
    url: 'https://narrative.so',
    pricingUrl: 'https://narrative.so/pricing',
    trialUrl: 'https://narrative.so/pricing',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'pro',
        name: 'Pro (annual)',
        monthly: 24,
        annualPerMonth: 18,
        annualTotal: 216,
        currency: 'USD',
        notes: 'Assisted AI culling with face and eye sharpness panels.',
        sourceUrl: 'https://narrative.so/pricing',
      },
    ],
    trial: {
      summary: 'Free trial available on Narrative Select.',
      sourceUrl: 'https://narrative.so/pricing',
    },
    processing: {
      where: 'local',
      detail: 'Local RAW preview rendering with assisted face and eye-sharpness assessments.',
      sourceUrl: 'https://narrative.so',
    },
    platforms: ['macOS', 'Windows'],
    integrations: ['Adobe Lightroom Classic', 'Adobe Photoshop', 'Capture One Pro'],
    checkedOn: CHECKED,
  },

  filterpixel: {
    id: 'filterpixel',
    name: 'FilterPixel',
    url: 'https://filterpixel.com',
    pricingUrl: 'https://filterpixel.com/pricing',
    trialUrl: 'https://filterpixel.com/pricing',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'pro',
        name: 'Culling Pro',
        monthly: 19.99,
        annualPerMonth: 14.99,
        annualTotal: 179.88,
        currency: 'USD',
        notes: 'Cloud DeepCull genre-specific models; $14.99/month billed annually ($179.88/year) or $19.99 monthly.',
        sourceUrl: 'https://filterpixel.com/pricing',
      },
    ],
    trial: {
      summary: 'Free trial includes up to 3 DeepCull shoots to test cloud culling.',
      sourceUrl: 'https://filterpixel.com/pricing',
    },
    processing: {
      where: 'cloud',
      detail: 'Cloud-based DeepCull analysis offloads heavy processing from local hardware.',
      sourceUrl: 'https://filterpixel.com',
    },
    platforms: ['macOS', 'Windows'],
    integrations: ['Adobe Lightroom Classic', 'Capture One', 'Adobe Bridge'],
    checkedOn: CHECKED,
  },

  evoto: {
    id: 'evoto',
    name: 'Evoto',
    url: 'https://www.evoto.ai',
    pricingUrl: 'https://www.evoto.ai/pricing',
    trialUrl: 'https://www.evoto.ai/pricing',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'credits',
        name: 'Credit packs',
        annualTotal: 83.99,
        currency: 'USD',
        notes: 'Credit-based export pricing; editing and previews are free, credits spent on export.',
        sourceUrl: 'https://www.evoto.ai/pricing',
      },
    ],
    trial: {
      summary: 'Free download with trial credits to test retouching before purchasing export packs.',
      sourceUrl: 'https://www.evoto.ai/pricing',
    },
    processing: {
      where: 'cloud',
      detail: 'Cloud-assisted AI portrait retouching, glare removal, and background cleanup.',
      sourceUrl: 'https://www.evoto.ai',
    },
    platforms: ['macOS', 'Windows', 'iPad'],
    integrations: ['Standalone app', 'Lightroom Classic plugin', 'Capture One workflow'],
    checkedOn: CHECKED,
  },

  'photo-mechanic': {
    id: 'photo-mechanic',
    name: 'Photo Mechanic',
    url: 'https://home.camerabits.com',
    pricingUrl: 'https://home.camerabits.com/tour-photo-mechanic/',
    trialUrl: 'https://home.camerabits.com/try-photo-mechanic-for-free/',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'standard',
        name: 'Photo Mechanic',
        monthly: 14.99,
        annualPerMonth: 12.42,
        annualTotal: 149,
        perpetual: 299,
        currency: 'USD',
        notes: 'Perpetual licence ($299) or subscription ($14.99/month or $149/year). Photo Mechanic Plus has been withdrawn from sale.',
        sourceUrl: 'https://home.camerabits.com',
      },
    ],
    trial: {
      summary: '30-day free trial with full ingestion, browsing, and metadata tools.',
      sourceUrl: 'https://home.camerabits.com/try-photo-mechanic-for-free/',
    },
    processing: {
      where: 'local',
      detail: '100% local, offline high-speed RAW contact sheet browser with zero AI automation.',
      sourceUrl: 'https://home.camerabits.com',
    },
    platforms: ['macOS', 'Windows'],
    integrations: ['Adobe Lightroom Classic', 'Capture One', 'Photoshop', 'FTP/IPTC workflows'],
    checkedOn: CHECKED,
  },

  'excire-foto': {
    id: 'excire-foto',
    name: 'Excire Foto',
    url: 'https://excire.com',
    pricingUrl: 'https://excire.com/en/excire-foto/',
    trialUrl: 'https://excire.com/en/excire-foto/',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'lifetime',
        name: 'Excire Foto (Lifetime Licence)',
        perpetual: 249,
        currency: 'USD',
        notes: '$249 USD / €229 EUR one-time lifetime license (discounted upgrades for existing users).',
        sourceUrl: 'https://excire.com/en/excire-foto/',
      },
    ],
    trial: {
      summary: '14-day free trial available on excire.com.',
      sourceUrl: 'https://excire.com/en/excire-foto/',
    },
    processing: {
      where: 'local',
      detail: '100% local on-device AI keywording, aesthetic scoring, and photo culling.',
      sourceUrl: 'https://excire.com/en/excire-foto/',
    },
    platforms: ['macOS', 'Windows'],
    integrations: ['Standalone app (Excire Search plugin available separately for Lightroom Classic)'],
    checkedOn: CHECKED,
  },

  pixieset: {
    id: 'pixieset',
    name: 'Pixieset',
    url: 'https://pixieset.com',
    pricingUrl: 'https://pixieset.com/pricing/',
    trialUrl: 'https://pixieset.com/pricing/',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'basic',
        name: 'Client Gallery Basic (10 GB)',
        monthly: 10,
        annualPerMonth: 8,
        annualTotal: 96,
        currency: 'USD',
        notes: 'Free plan (3 GB, 15% store commission); paid plans from $8/month billed annually ($96/year) with 0% commission.',
        sourceUrl: 'https://pixieset.com/pricing/',
      },
      {
        id: 'plus',
        name: 'Client Gallery Plus (100 GB)',
        monthly: 20,
        annualPerMonth: 16,
        annualTotal: 192,
        currency: 'USD',
        notes: '100 GB storage, 0% store commission.',
        sourceUrl: 'https://pixieset.com/pricing/',
      },
    ],
    trial: {
      summary: 'Permanent free plan with 3 GB gallery storage (15% print store commission).',
      sourceUrl: 'https://pixieset.com/pricing/',
    },
    processing: {
      where: 'cloud',
      detail: 'Cloud client gallery, website builder, and Pixieset Studio Manager CRM.',
      sourceUrl: 'https://pixieset.com',
    },
    platforms: ['Web', 'iOS', 'Android'],
    integrations: [
      'Two-way sync and conflict checking with Google Calendar; read-only one-way iCal feed for Apple Calendar, Outlook, and Yahoo',
    ],
    checkedOn: CHECKED,
  },

  'pic-time': {
    id: 'pic-time',
    name: 'Pic-Time',
    url: 'https://www.pic-time.com',
    pricingUrl: 'https://www.pic-time.com/pricing',
    trialUrl: 'https://www.pic-time.com/pricing',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'beginner',
        name: 'Beginner (20 GB)',
        monthly: 8,
        annualPerMonth: 7,
        annualTotal: 84,
        currency: 'USD',
        notes: 'Free tier (3 GB); Pro/Advanced tiers remove 15% store commission.',
        sourceUrl: 'https://www.pic-time.com/pricing',
      },
      {
        id: 'professional',
        name: 'Professional (100 GB)',
        monthly: 25,
        annualPerMonth: 21,
        annualTotal: 252,
        currency: 'USD',
        notes: '100 GB storage, 0% store commission, marketing automation apps.',
        sourceUrl: 'https://www.pic-time.com/pricing',
      },
    ],
    trial: {
      summary: 'Free plan (3 GB) and 30-day trial of paid gallery features.',
      sourceUrl: 'https://www.pic-time.com/pricing',
    },
    processing: { where: 'cloud', detail: 'Cloud client galleries with built-in print store automation.', sourceUrl: 'https://www.pic-time.com' },
    platforms: ['Web'],
    integrations: ['HoneyBook (native)', 'Studio Ninja (native)', 'Lightroom Classic uploader'],
    checkedOn: CHECKED,
  },

  shootproof: {
    id: 'shootproof',
    name: 'ShootProof',
    url: 'https://www.shootproof.com',
    pricingUrl: 'https://www.shootproof.com/pricing',
    trialUrl: 'https://www.shootproof.com/pricing',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'starter',
        name: 'Starter (20 GB)',
        monthly: 9.99,
        annualPerMonth: 8.33,
        annualTotal: 99.99,
        currency: 'USD',
        notes: '0% commission on direct print orders across paid plans; includes contracts and invoicing.',
        sourceUrl: 'https://www.shootproof.com/pricing',
      },
    ],
    trial: {
      summary: 'Free plan (3 GB) to test galleries and proofing.',
      sourceUrl: 'https://www.shootproof.com/pricing',
    },
    processing: { where: 'cloud', detail: 'Cloud client galleries with built-in contracts and invoicing.', sourceUrl: 'https://www.shootproof.com' },
    platforms: ['Web'],
    integrations: ['Lightroom Classic plugin', 'Stripe', 'Square', 'PayPal'],
    checkedOn: CHECKED,
  },

  cloudspot: {
    id: 'cloudspot',
    name: 'CloudSpot',
    url: 'https://cloudspot.io',
    pricingUrl: 'https://cloudspot.io/pricing',
    trialUrl: 'https://cloudspot.io/pricing',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'entry',
        name: 'Entry',
        annualPerMonth: 6,
        annualTotal: 72,
        currency: 'USD',
        notes: 'Free plan (5 GB, 3 active galleries); paid plans from $6/month billed annually ($72/year).',
        sourceUrl: 'https://cloudspot.io/pricing',
      },
    ],
    trial: { summary: 'Free plan with 5 GB storage and 3 active galleries.', sourceUrl: 'https://cloudspot.io/pricing' },
    processing: { where: 'cloud', detail: 'Cloud client gallery delivery and print fulfillment.', sourceUrl: 'https://cloudspot.io' },
    platforms: ['Web'],
    checkedOn: CHECKED,
  },

  smugmug: {
    id: 'smugmug',
    name: 'SmugMug',
    url: 'https://www.smugmug.com',
    pricingUrl: 'https://www.smugmug.com/plans',
    trialUrl: 'https://www.smugmug.com/plans',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'portfolio',
        name: 'Portfolio',
        annualPerMonth: 20,
        annualTotal: 240,
        currency: 'USD',
        notes: 'Unlimited full-resolution photo storage on every plan.',
        sourceUrl: 'https://www.smugmug.com/plans',
      },
    ],
    trial: { summary: '14-day free trial with unlimited photo storage.', sourceUrl: 'https://www.smugmug.com/plans' },
    processing: { where: 'cloud', detail: 'Cloud portfolio and unlimited-storage client gallery host.', sourceUrl: 'https://www.smugmug.com' },
    platforms: ['Web', 'iOS', 'Android'],
    checkedOn: CHECKED,
  },

  zenfolio: {
    id: 'zenfolio',
    name: 'Zenfolio',
    url: 'https://zenfolio.com',
    pricingUrl: 'https://zenfolio.com/pricing/',
    trialUrl: 'https://zenfolio.com/pricing/',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'portfolio',
        name: 'Portfolio',
        annualPerMonth: 7,
        annualTotal: 84,
        currency: 'USD',
        notes: 'Entry portfolio and gallery plans; check renewal rates after introductory discounts.',
        sourceUrl: 'https://zenfolio.com/pricing/',
      },
    ],
    trial: { summary: '14-day free trial available.', sourceUrl: 'https://zenfolio.com/pricing/' },
    processing: { where: 'cloud', detail: 'Cloud portfolio, booking, and gallery platform.', sourceUrl: 'https://zenfolio.com' },
    platforms: ['Web'],
    checkedOn: CHECKED,
  },

  honeybook: {
    id: 'honeybook',
    name: 'HoneyBook',
    url: 'https://www.honeybook.com',
    pricingUrl: 'https://www.honeybook.com/pricing',
    trialUrl: 'https://www.honeybook.com/pricing',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'starter',
        name: 'Starter',
        monthly: 36,
        annualPerMonth: 29,
        annualTotal: 348,
        currency: 'USD',
        notes: 'Core proposals, contracts, and invoices. Does not include the online Scheduler or automated workflows.',
        sourceUrl: 'https://www.honeybook.com/pricing',
      },
      {
        id: 'essentials',
        name: 'Essentials',
        monthly: 59,
        annualPerMonth: 49,
        annualTotal: 588,
        currency: 'USD',
        notes: 'Unlocks built-in online Scheduler, workflow automations, and QuickBooks sync.',
        sourceUrl: 'https://www.honeybook.com/pricing',
      },
    ],
    trial: {
      summary: '7-day free trial with no credit card required.',
      sourceUrl: 'https://www.honeybook.com/pricing',
    },
    processing: {
      where: 'cloud',
      detail: 'Cloud CRM available in the US, Canada, UK, and Australia.',
      sourceUrl: 'https://www.honeybook.com',
    },
    platforms: ['Web', 'iOS', 'Android'],
    integrations: ['Google Calendar', 'Zoom', 'QuickBooks', 'Pic-Time (native)', 'Zapier'],
    checkedOn: CHECKED,
  },

  dubsado: {
    id: 'dubsado',
    name: 'Dubsado',
    url: 'https://www.dubsado.com',
    pricingUrl: 'https://www.dubsado.com/pricing',
    trialUrl: 'https://www.dubsado.com/pricing',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'starter',
        name: 'Starter',
        monthly: 20,
        annualPerMonth: 16.67,
        annualTotal: 200,
        currency: 'USD',
        notes: 'Unlimited projects, forms, contracts, and invoicing; excludes automated workflows and public scheduler.',
        sourceUrl: 'https://www.dubsado.com/pricing',
      },
      {
        id: 'premier',
        name: 'Premier',
        monthly: 40,
        annualPerMonth: 33.33,
        annualTotal: 400,
        currency: 'USD',
        notes: 'Includes automated workflows, public scheduler, and Zapier integration.',
        sourceUrl: 'https://www.dubsado.com/pricing',
      },
    ],
    trial: {
      summary: '21-day free trial with full Premier features and unlimited projects (replaced the older 3-client trial).',
      sourceUrl: 'https://www.dubsado.com/pricing',
    },
    processing: { where: 'cloud', detail: 'Cloud CRM available worldwide.', sourceUrl: 'https://www.dubsado.com' },
    platforms: ['Web'],
    integrations: ['Google Calendar', 'Apple iCloud Calendar', 'Outlook', 'Stripe', 'Square', 'PayPal', 'Zapier'],
    checkedOn: CHECKED,
  },

  'studio-ninja': {
    id: 'studio-ninja',
    name: 'Studio Ninja',
    url: 'https://www.studioninja.co',
    pricingUrl: 'https://www.studioninja.co/pricing/',
    trialUrl: 'https://www.studioninja.co/pricing/',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'starter',
        name: 'Starter',
        monthly: 16,
        annualPerMonth: 13.33,
        annualTotal: 160,
        currency: 'USD',
        notes: 'Up to 5 active jobs; excludes Online Booking and workflow automation.',
        sourceUrl: 'https://www.studioninja.co/pricing/',
      },
      {
        id: 'pro',
        name: 'Pro',
        monthly: 27,
        annualPerMonth: 22.5,
        annualTotal: 270,
        currency: 'USD',
        notes: 'Unlimited active jobs, workflow automation, and native Online Booking for shoot packages.',
        sourceUrl: 'https://www.studioninja.co/pricing/',
      },
    ],
    trial: { summary: '30-day free trial.', sourceUrl: 'https://www.studioninja.co/pricing/' },
    processing: {
      where: 'cloud',
      detail: 'Registered in Australia (Studio Ninja Pty Ltd, ABN 90 607 557 755); used globally including UK, US, and Australia.',
      sourceUrl: 'https://www.studioninja.co',
    },
    platforms: ['Web', 'iOS', 'Android'],
    integrations: ['Pic-Time (native)', 'Google Calendar', 'Stripe', 'Square', 'PayPal', 'Xero', 'QuickBooks'],
    checkedOn: CHECKED,
  },

  'vsco-workspace': {
    id: 'vsco-workspace',
    name: 'VSCO Workspace',
    firstMentionName: 'VSCO Workspace (formerly Táve)',
    url: 'https://www.vsco.co/workspace',
    pricingUrl: 'https://www.vsco.co/workspace',
    trialUrl: 'https://www.vsco.co/workspace',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'workspace',
        name: 'VSCO Workspace',
        monthly: 29.99,
        annualPerMonth: 24.99,
        annualTotal: 299.88,
        currency: 'USD',
        notes: 'Formerly Táve Studio Manager; confirm current standalone vs VSCO One bundle pricing on vsco.co/workspace.',
        sourceUrl: 'https://www.vsco.co/workspace',
      },
    ],
    trial: { summary: '30-day free trial available.', sourceUrl: 'https://www.vsco.co/workspace' },
    processing: { where: 'cloud', detail: 'Cloud studio management CRM with advanced automations and reporting.', sourceUrl: 'https://www.vsco.co/workspace' },
    platforms: ['Web'],
    checkedOn: CHECKED,
  },

  fotostudio: {
    id: 'fotostudio',
    name: 'Fotostudio',
    url: 'https://www.fotostudio.io',
    pricingUrl: 'https://www.fotostudio.io/en/pricing',
    trialUrl: 'https://www.fotostudio.io/en/pricing',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'standard',
        name: 'Standard',
        monthly: 29,
        annualPerMonth: 24.17,
        annualTotal: 290,
        currency: 'EUR',
        notes: 'Belgian company (Fotosoft, Liège, Belgium) built for European VAT and GDPR compliance; EU hosting.',
        sourceUrl: 'https://www.fotostudio.io/en/pricing',
      },
    ],
    trial: { summary: 'Free trial available on fotostudio.io.', sourceUrl: 'https://www.fotostudio.io/en/pricing' },
    processing: { where: 'cloud', detail: 'Operated by Fotosoft (Liège, Belgium) with European hosting.', sourceUrl: 'https://www.fotostudio.io' },
    platforms: ['Web'],
    checkedOn: CHECKED,
  },

  octoa: {
    id: 'octoa',
    name: 'Octoa',
    url: 'https://octoa.com',
    pricingUrl: 'https://octoa.com/pricing',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'starter',
        name: 'Starter',
        monthly: 19,
        annualPerMonth: 15,
        annualTotal: 180,
        currency: 'EUR',
        notes: 'European photography CRM designed for EU VAT invoicing and GDPR.',
        sourceUrl: 'https://octoa.com/pricing',
      },
    ],
    processing: { where: 'cloud', detail: 'European cloud CRM for photographers.', sourceUrl: 'https://octoa.com' },
    platforms: ['Web'],
    checkedOn: CHECKED,
  },

  '17hats': {
    id: '17hats',
    name: '17hats',
    url: 'https://www.17hats.com',
    pricingUrl: 'https://www.17hats.com/pricing',
    applicationCategory: 'BusinessApplication',
    plans: [
      {
        id: 'essentials',
        name: 'Essentials',
        monthly: 15,
        annualPerMonth: 13,
        annualTotal: 156,
        currency: 'USD',
        notes: 'Modular CRM tiers scaling up to Premier for full workflow automation.',
        sourceUrl: 'https://www.17hats.com/pricing',
      },
    ],
    processing: { where: 'cloud', detail: 'Cloud small-business CRM.', sourceUrl: 'https://www.17hats.com' },
    platforms: ['Web'],
    checkedOn: CHECKED,
  },

  lightroom: {
    id: 'lightroom',
    name: 'Adobe Lightroom',
    url: 'https://www.adobe.com/products/photoshop-lightroom.html',
    pricingUrl: 'https://www.adobe.com/creativecloud/photography/compare-plans.html',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'photography-1tb',
        name: 'Photography Plan (1 TB)',
        annualPerMonth: 19.99,
        annualTotal: 239.88,
        currency: 'USD',
        notes: 'Includes Lightroom Classic, Lightroom cloud, and Photoshop with 1 TB cloud storage.',
        sourceUrl: 'https://www.adobe.com/creativecloud/photography/compare-plans.html',
      },
    ],
    trial: { summary: '7-day free trial through Adobe Creative Cloud.', sourceUrl: 'https://www.adobe.com/creativecloud/photography/compare-plans.html' },
    processing: { where: 'mixed', detail: 'Lightroom Classic stores catalogs locally; Lightroom cloud syncs originals to Adobe Creative Cloud.', sourceUrl: 'https://www.adobe.com/products/photoshop-lightroom.html' },
    platforms: ['macOS', 'Windows', 'iOS', 'Android', 'Web'],
    checkedOn: CHECKED,
  },

  dehancer: {
    id: 'dehancer',
    name: 'Dehancer',
    url: 'https://www.dehancer.com',
    pricingUrl: 'https://www.dehancer.com/store',
    applicationCategory: 'MultimediaApplication',
    plans: [
      {
        id: 'photo-lifetime',
        name: 'Dehancer Photo (Lifetime)',
        perpetual: 199,
        currency: 'USD',
        notes: 'Film emulation plugin for Lightroom Classic, Photoshop, and Capture One.',
        sourceUrl: 'https://www.dehancer.com/store',
      },
    ],
    platforms: ['macOS', 'Windows'],
    checkedOn: CHECKED,
  },
};

export function formatCurrency(amount: number, currency: Vendor['plans'][number]['currency']): string {
  const sym = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
  return Number.isInteger(amount) ? `${sym}${amount}` : `${sym}${amount.toFixed(2)}`;
}

export function formatPlanPrice(
  vendorId: string,
  planId: string,
  billing: 'annual' | 'monthly' | 'perpetual' = 'annual'
): string {
  const v = vendors[vendorId];
  const plan = v?.plans.find((p) => p.id === planId) ?? v?.plans[0];
  if (!plan) return '';
  if (billing === 'perpetual' && typeof plan.perpetual === 'number') {
    return `${formatCurrency(plan.perpetual, plan.currency)} one-time`;
  }
  if (billing === 'monthly' && typeof plan.monthly === 'number') {
    return `${formatCurrency(plan.monthly, plan.currency)}/month billed monthly`;
  }
  if (typeof plan.annualPerMonth === 'number' && typeof plan.annualTotal === 'number') {
    return `${formatCurrency(plan.annualPerMonth, plan.currency)}/month billed annually (${formatCurrency(plan.annualTotal, plan.currency)}/year)`;
  }
  if (typeof plan.perPhoto === 'number') {
    return `${formatCurrency(plan.perPhoto, plan.currency)}/photo`;
  }
  if (typeof plan.annualTotal === 'number') {
    return `${formatCurrency(plan.annualTotal, plan.currency)}/year`;
  }
  return '';
}

export function getOldestCheckedOn(vendorIds: string[]): string {
  const dates = vendorIds
    .map((id) => vendors[id]?.checkedOn)
    .filter((d): d is string => Boolean(d))
    .sort();
  return dates[0] ?? CHECKED;
}
