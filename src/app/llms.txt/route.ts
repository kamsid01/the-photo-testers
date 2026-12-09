import { getSiteData } from '@/lib/site-data';
import { SITE_URL } from '@/lib/metadata';

export async function GET() {
  const site = getSiteData();

  const fmt = (items: typeof site.articles) =>
    items
      .map((a) => `- [${a.metaTitle || a.title}](${SITE_URL}/${a.slug}): ${a.metaDescription || a.summary}`)
      .join('\n');

  const reviews = site.articles.filter((a) => a.type === 'review');
  const comparisons = site.articles.filter((a) => a.type === 'comparison');
  const guides = site.articles.filter((a) => a.type === 'guide');
  const alternatives = site.articles.filter((a) => a.type === 'alternatives');
  const editorials = site.articles.filter((a) => a.type === 'editorial');

  const md = `# The Photo Testers

> Independent, research-based reviews, comparisons and free calculators for the software photographers run their business on: client CRMs, client galleries, and AI culling and editing tools.

## Reviews
${fmt(reviews)}

## Comparisons
${fmt(comparisons)}

## Buying guides
${fmt(guides)}

## Alternatives
${fmt(alternatives)}

## Editorial
${fmt(editorials)}

## Tools
- [Photography Pricing Calculator](${SITE_URL}/tools/pricing-calculator): Calculate required per-shoot fees, gross hourly rates, and take-home hourly pay including tax and hidden hours.
- [Gallery Cost Calculator](${SITE_URL}/tools/gallery-cost-calculator): Compare annual storage plans and costs across Pixieset, ShootProof, Pic-Time, CloudSpot, SmugMug, and Zenfolio.
- [AI Culling Tool Finder](${SITE_URL}/tools/culling-tool-finder): Five-question workflow quiz matching photographers to the right culling tool to trial first.

## About & Policies
- [About The Photo Testers](${SITE_URL}/about): Who we are, what we cover, and how we are funded.
- [How we review](${SITE_URL}/how-we-review): Evidence labels and editorial evaluation process.
- [Affiliate disclosure](${SITE_URL}/affiliate-disclosure): How affiliate links and commercial disclosures work.
- [Privacy policy](${SITE_URL}/privacy): How contact forms, newsletters, calculators, and optional measurement work.
- [Cookie policy](${SITE_URL}/cookies): First-party privacy preference storage and optional measurement controls.
- [Terms of use](${SITE_URL}/terms): Terms governing articles, comparisons, calculators, and vendor links.
- [Legal notice](${SITE_URL}/legal): Publisher notice, rights, and editorial contact routes.
`;

  return new Response(md, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
