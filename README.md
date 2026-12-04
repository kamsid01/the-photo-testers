This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## IndexNow (Search Engine Indexing)

This project is configured with [IndexNow](https://www.indexnow.org/) to instantly notify search engines (Bing, Yandex, Naver, Seznam, etc.) when pages are published or updated.

- **API Key**: `91de477695d340d9a5507098928c96ab`
- **Verification File**: `public/91de477695d340d9a5507098928c96ab.txt` (reachable at `https://www.thephototesters.com/91de477695d340d9a5507098928c96ab.txt`)
- **Script**: `scripts/indexnow.mjs`

### Re-running after future pushes

Whenever you push new posts or page updates:

1. Wait for Vercel deployment to finish (so the changed URLs and key file are live).
2. Submit only the genuinely changed canonical URL(s):
   ```bash
   npm run indexnow -- https://www.thephototesters.com/filterpixel-alternatives
   ```
   Or directly with Node:
   ```bash
   node scripts/indexnow.mjs https://www.thephototesters.com/filterpixel-alternatives
   ```
   To explicitly submit every URL from `sitemap.xml` (cannot be combined with explicit URLs), pass `--all`:
   ```bash
   node scripts/indexnow.mjs --all
   ```

The script compares the downloaded key file bytes strictly against the UTF-8 bytes of the configured key, validates that every URL uses `https://www.thephototesters.com`, and POSTs only the specified URL(s) to `https://api.indexnow.org/indexnow`.

