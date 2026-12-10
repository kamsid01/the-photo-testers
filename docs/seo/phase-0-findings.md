# Phase 0: Repository Map & Copilot Citation Drop Audit (24 Oct – 6 Nov 2026)

**Audit date:** 9 December 2026  
**Base commit:** `58ab0a3` (`main`)  
**Scope:** Read-only forensic investigation. Zero application code or article content modified in Phase 0.

---

## 1. Repository Map (Rule 1)

- **Next.js version:** `16.2.9` (App Router, Turbopack, static generation + route handlers)
- **Article content & data:**
  - Rendered articles: `src/data/articles.json` (structured block data) + `src/data/site.json` (metadata, slugs, categories, summaries, dates, image paths)
  - Source MDX copies: `src/content/posts/*.mdx`
  - Loader / page builder: `src/lib/site-data.ts` (`getSiteData()`, `buildArticlePageData()`)
  - Article template & components: `src/app/[slug]/page.tsx`, `src/components/article/ArticleBody.tsx`, `src/components/article/ArticleToc.tsx`
- **Metadata:**
  - Root defaults: `src/app/layout.tsx`
  - Per-route `metadata` / `generateMetadata`: `src/app/page.tsx`, `src/app/[slug]/page.tsx`, `src/app/blog/page.tsx`, `src/app/category/[slug]/page.tsx`, `src/app/tools/page.tsx`, `src/app/tools/*/page.tsx`, `src/app/about/page.tsx`, `src/app/how-we-review/page.tsx`, `src/app/affiliate-disclosure/page.tsx`, `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/app/cookies/page.tsx`, `src/app/legal/page.tsx`, `src/app/contact/page.tsx`
- **JSON-LD structured data:**
  - Inline `<script type="application/ld+json">` inside `src/app/page.tsx` (`WebSite`), `src/app/[slug]/page.tsx` (`TechArticle`, `BreadcrumbList`, `FAQPage`), and `src/app/tools/*/page.tsx` (`WebApplication`). No unified `@graph` helper exists yet; policy/legal pages have no JSON-LD.
- **Sitemap:** `src/app/sitemap.ts` (38 canonical URLs on `https://www.thephototesters.com`)
- **Robots:** `src/app/robots.ts` (`userAgent: '*'`, `allow: '/'`, sitemap pointer)
- **Redirects & response headers:** `next.config.ts` (6 permanent legal redirects; `X-Frame-Options` + `Content-Security-Policy: frame-ancestors`). No `middleware.ts` / `proxy.ts` exists yet.
- **IndexNow:** `scripts/indexnow.mjs` + key file in `public/`

---

## 2. Commit Summary (24 Oct – 6 Nov 2026)

23 commits landed in this window (`813f472` on 27 Oct through `587d826` on 4 Nov):

1. **`813f472` (27 Oct):** Complete 63-file website redesign switching the site to the new editorial layout, `src/data/site.json` + `src/data/articles.json` data layer, and `/assets/*` images.
2. **`85656f2`, `b5c0127`, `34ef421`, `abe1f0d`, `447080f` (28 Oct):** Five audit-reconciliation commits updating gallery platform pricing (ShootProof, CloudSpot, SmugMug, Zenfolio), qualifying FilterPixel speed claims, fixing blog chronological sorting, and setting real sitemap modification dates.
3. **`f06d027` (29 Oct, 58 files):** Major site-wide pass converting PNG/JPG assets to `.webp`, updating "Updated October 2026" dates, rewriting disclosures (`"How we assess tools"`), and editing copy across 16 articles (including all four top Copilot-cited pages).
4. **`dd8da17`, `baff92e`, `56ec86e`, `1088618`, `dc41735`, `4917f87`, `ca3e166` (29 Oct):** Seven iterative UI, calculator, header, library view, and article-data updates (`articles.json`, `site.json`, `site-data.ts`).
5. **`65bb600`, `0a2e4e4`, `43ee801` (30 Oct):** About/tool UI updates, favicon/icon refresh, and publishing `/fylm-ai-alternatives`.
6. **`50bab86`, `ad1573a`, `eea3f9e` (2 Nov):** Updates to `/fylm-ai-alternatives`, `site-data.ts`, and `src/app/[slug]/page.tsx` (adding `boxBlocks` list rendering and tightening verdict box render condition).
7. **`0a9c7cb`, `47335ff`, `587d826` (4 Nov):** Publishing and refining `/narrative-select-alternatives`.

---

## 3. Diff of the Four Top Copilot-Cited Pages (`447080f` Oct 28 → `0a9c7cb` Nov 4)

### A. `/best-ai-culling-editing-software`
- **Removed/softened:**
  - Replaced four crisp, scannable **"Best X: [Tool]."** bulleted picks (`"Best all-in-one: Aftershoot."`, `"Best editing quality: Imagen AI."`, `"Best culling control: Narrative Select."`, `"Best portrait retouching: Evoto."`) with a single dense `"Short answer:"` prose paragraph.
  - Removed specific Imagen add-on math (`"With all four add-ons, the effective cost rises to $0.073/photo"`) and annual volume tier example (`"36K tier costing $127.50/month"`).
  - Removed direct `"Fastest RAW preview browsing available"` bullet for Narrative Select.
- **Recommendation:**
  - **Restore reworded (Phase 5):** Restore direct `"Best for [use case]: [Tool]"` picks as a structured **"Best for" table** and short standalone answer-first sentences, using verified Phase 3 registry prices.
  - **Restore with attribution (Phase 5):** Re-include Imagen per-photo + add-on cost math strictly from Imagen's verified current pricing page (via the Phase 3 registry).
  - **Leave out:** Unverified photographer quotes or unattributed `"fastest available"` claims.

### B. `/best-photo-culling-software`
- **Removed/softened:**
  - Changed heading ID/text from `1-filterpixel-fastest-and-genre-aware` (`"1. FilterPixel: cloud processing speed, and genre-aware"`) to `1-filterpixel-cloud-processing-and-genre-aware` (`"1. FilterPixel: cloud processing throughput and genre-aware culling"`).
  - Rewrote FilterPixel benchmark paragraph to attribute FilterPixel's 2024 1,000-RAW wedding benchmark (good for attribution, though note a `$14$14.99/mo` typo was introduced in `articles.json`).
  - Converted image references from `.png` to `.webp` and updated dates from July 2026 to October 2026.
- **Recommendation:**
  - **Restore with attribution (Phase 5):** Keep FilterPixel's benchmark attributed only if the primary source URL can be opened and verified; otherwise omit specific benchmark numbers.
  - **Fix in Phase 3:** Fix the `$14$14.99/mo` typo and render all prices from the Phase 3 registry.

### C. `/best-client-gallery-software`
- **Removed/softened:**
  - Rewrote the shortlist bullets (`Best value: ShootProof`, `Best for storage and portfolios: SmugMug`) and comparison table columns (`Tool / Entry price / Print store` → `Platform / Entry price (annual) / Print store fee`) with more verbose multi-tier pricing cells.
- **Recommendation:**
  - **Restore reworded (Phase 5):** Keep the more accurate pricing details (backed by the Phase 3 registry), and add concise `"Best for"` rows plus standalone answer-first H2s for `"Online proofing"` and `"Delivering photos to clients"`.

### D. `/aftershoot-review`
- **Removed/softened:**
  - Minor text formatting changes in the verdict box (`"Who it's for:"`, `"Who should look elsewhere:"`, `"Bottom line:"`), expanded pricing bullets with verified annual/monthly figures (`$10/mo`, `$30/mo`, `$45/mo`), and linked `https://aftershoot.com/pricing`.
  - No major tables, FAQs, or benchmarks were deleted on this page between Oct 28 and Nov 4.
- **Recommendation:**
  - **Restore reworded (Phase 4 & 5):** Turn H2s into direct questions (`"What is Aftershoot?"`, `"How much does Aftershoot cost?"`, `"Is Aftershoot worth it?"`) with standalone 40–60 word opening answers backed by the Phase 3 registry.

---

## 4. Technical / Infrastructure Check (`447080f` → `0a9c7cb`)

| Check | Result in 24 Oct – 6 Nov Window |
| --- | --- |
| `robots.txt` (`src/app/robots.ts`) | **Unchanged.** Allowed `*` on `/`. |
| Meta robots / `noindex` | **Unchanged** on all 4 pages (no `noindex` added). |
| Canonical host / URL paths | **Unchanged** (`https://www.thephototesters.com/{slug}`). |
| Redirects / middleware / headers | **Unchanged** (`next.config.ts` untouched in this window; no middleware). |
| Rendering mode | **Unchanged** — remained SSG (`generateStaticParams`, full HTML in initial response). Note: `813f472` (27 Oct) changed the underlying DOM markup/structure site-wide when moving from MDX rendering to `articles.json`. |
| JSON-LD | **Unchanged** in `447080f..0a9c7cb` (already `TechArticle` + `BreadcrumbList` + `FAQPage` from the 27 Oct redesign). |
| `sitemap.ts` | Updated `staticPageDates` to `2026-10-29`. |

---

## 5. Evidence Assessment & Next Action

- **What the repository shows (evidence, not proof):** No crawler block, `noindex`, redirect error, or client-side rendering regression occurred in git. Two things *did* happen immediately before the 29 Oct – 3 Nov Copilot drop:
  1. A **complete DOM/template redesign on 27 Oct** (`813f472`) followed by **mass copy/asset edits on 29 Oct** (`f06d027`), which replaced scannable `"Best X: Tool"` shortlists and compact pricing figures with denser prose on `/best-ai-culling-editing-software` and `/best-client-gallery-software`.
  2. External factors outside the repository (Microsoft/Bing Copilot citation sampling changes, or Vercel bot/firewall rules around 29 Oct – 3 Nov).
- **Recommended next steps per Phase 0 decision table:**
  - Proceed sequentially with **Phases 1 → 5** (restoring structured `"Best for"` tables, standalone answer-first passages, unified JSON-LD `@graph`, and registry-backed facts).
  - **Owner action (Owner Task 5):** Check Vercel deployment logs and firewall/bot settings for 29 Oct – 3 Nov, and configure the apex domain (`http://thephototesters.com`) to redirect to `https://www.thephototesters.com` in one hop.
