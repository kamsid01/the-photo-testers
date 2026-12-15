import siteRaw from '@/data/site.json';

export interface LinkRule {
  phrase: string;
  href: string;
}

const DRAFT_PATHS = new Set(
  (siteRaw.articles as Array<{ slug: string; draft?: boolean }>)
    .filter((a) => a.draft)
    .map((a) => `/${a.slug}`)
);

/**
 * Exact internal link map from Phase 6 (pages 37–38), plus Phase 7 new articles.
 * Sorted longest-first so longer multi-word phrases win over shorter substrings.
 */
const RAW_LINK_RULES: LinkRule[] = [
  { phrase: 'Aftershoot vs Imagen', href: '/aftershoot-vs-imagen' },
  { phrase: 'Imagen vs Aftershoot', href: '/aftershoot-vs-imagen' },
  { phrase: 'Aftershoot vs Evoto', href: '/aftershoot-vs-evoto' },
  { phrase: 'Aftershoot alternatives', href: '/aftershoot-alternatives' },
  { phrase: 'FilterPixel alternatives', href: '/filterpixel-alternatives' },
  { phrase: 'Narrative Select alternatives', href: '/narrative-select-alternatives' },
  { phrase: 'Narrative Select vs Aftershoot', href: '/narrative-select-vs-aftershoot' },
  { phrase: 'Narrative Select vs Imagen AI', href: '/narrative-select-vs-imagen-ai' },
  { phrase: 'Narrative AI vs Imagen AI', href: '/narrative-select-vs-imagen-ai' },
  { phrase: 'Narrative Select vs Photo Mechanic', href: '/narrative-select-vs-photo-mechanic' },
  { phrase: 'Photo Mechanic alternatives', href: '/photo-mechanic-alternatives' },
  { phrase: 'Imagen AI alternatives', href: '/imagen-ai-alternatives' },
  { phrase: 'ShootProof alternatives', href: '/shootproof-alternatives' },
  { phrase: 'Photon by Aftershoot', href: '/photon-by-aftershoot-review' },
  { phrase: 'Aftershoot pricing', href: '/aftershoot-pricing' },
  { phrase: 'Dubsado vs HoneyBook', href: '/dubsado-vs-honeybook' },
  { phrase: 'HoneyBook vs Dubsado', href: '/dubsado-vs-honeybook' },
  { phrase: 'HoneyBook alternatives', href: '/honeybook-alternatives-photographers' },
  { phrase: 'AI culling and editing software', href: '/best-ai-culling-editing-software' },
  { phrase: 'culling software', href: '/best-photo-culling-software' },
  { phrase: 'client gallery software', href: '/best-client-gallery-software' },
  { phrase: 'online proofing software', href: '/online-proofing-software-photographers' },
  { phrase: 'CRM for wedding photographers', href: '/best-crm-wedding-photographers' },
  { phrase: 'CRM for photographers', href: '/best-crm-for-photographers' },
  { phrase: 'Pic-Time integration', href: '/photography-crm-pic-time-integration' },
  { phrase: 'built-in scheduler', href: '/photography-crm-built-in-scheduler' },
  { phrase: 'gallery cost calculator', href: '/tools/gallery-cost-calculator' },
  { phrase: 'pricing calculator', href: '/tools/pricing-calculator' },
  { phrase: 'Lightroom Classic', href: '/lightroom-vs-lightroom-classic' },
  { phrase: 'Narrative Select', href: '/narrative-select-review' },
  { phrase: 'FilterPixel', href: '/filterpixel-review' },
  { phrase: 'Imagen AI', href: '/imagen-ai-review' },
  { phrase: 'Aftershoot', href: '/aftershoot-review' },
  { phrase: 'Pixieset', href: '/pixieset-review' },
  { phrase: 'Imagen', href: '/imagen-ai-review' },
  { phrase: 'GDPR', href: '/photography-crm-vat-gdpr-europe' },
  { phrase: 'VAT', href: '/photography-crm-vat-gdpr-europe' },
];

export const INTERNAL_LINK_RULES: LinkRule[] = [...RAW_LINK_RULES]
  .filter((r) => !DRAFT_PATHS.has(r.href))
  .sort((a, b) => b.phrase.length - a.phrase.length);

export interface SimpleRun {
  t: string;
  b?: boolean | number;
  i?: boolean | number;
  href?: string;
  ext?: boolean | number;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Automatically links the first mention of up to `maxLinks` distinct targets across paragraph
 * and list-item runs, skipping existing links, headings, table headers, and self-links.
 */
export function autoLinkRuns(
  runs: SimpleRun[],
  currentPath: string,
  usedTargets: Set<string>,
  maxLinks = 10,
  maxPerParagraph = 2
): SimpleRun[] {
  if (!runs || runs.length === 0 || usedTargets.size >= maxLinks) return runs;

  const linksInPara = new Set<string>();
  for (const r of runs) {
    if (r.href && r.href.startsWith('/') && !r.href.startsWith('/go/')) {
      const clean = r.href.split(/[?#]/)[0];
      linksInPara.add(clean);
      usedTargets.add(clean);
    }
  }
  if (linksInPara.size >= maxPerParagraph) return runs;

  const out: SimpleRun[] = [];
  for (const run of runs) {
    if (run.href || !run.t || usedTargets.size >= maxLinks || linksInPara.size >= maxPerParagraph) {
      out.push(run);
      continue;
    }

    let remaining = run.t;
    let changed = false;

    while (remaining.length > 0 && usedTargets.size < maxLinks && linksInPara.size < maxPerParagraph) {
      let bestMatch: { index: number; length: number; rule: LinkRule } | null = null;

      for (const rule of INTERNAL_LINK_RULES) {
        if (rule.href === currentPath || usedTargets.has(rule.href)) continue;
        const re = new RegExp(`\\b${escapeRegExp(rule.phrase)}\\b`, 'i');
        const m = re.exec(remaining);
        if (m) {
          if (
            !bestMatch ||
            m.index < bestMatch.index ||
            (m.index === bestMatch.index && m[0].length > bestMatch.length)
          ) {
            bestMatch = { index: m.index, length: m[0].length, rule };
          }
        }
      }

      if (!bestMatch) break;

      if (bestMatch.index > 0) {
        out.push({ ...run, t: remaining.slice(0, bestMatch.index) });
      }
      out.push({
        ...run,
        t: remaining.slice(bestMatch.index, bestMatch.index + bestMatch.length),
        href: bestMatch.rule.href,
      });
      usedTargets.add(bestMatch.rule.href);
      linksInPara.add(bestMatch.rule.href);
      remaining = remaining.slice(bestMatch.index + bestMatch.length);
      changed = true;
    }

    if (remaining.length > 0) {
      out.push(changed ? { ...run, t: remaining } : run);
    }
  }

  return out;
}
