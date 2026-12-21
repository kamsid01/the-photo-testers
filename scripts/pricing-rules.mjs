/**
 * Registry-backed, component-level, context-aware pricing, arithmetic, scheduling,
 * trial, geographic, and editorial validation rules.
 *
 * Uses a balanced tag-stack HTML tree parser to associate <table> column headers
 * with body cells and inspect complete nested mobile cards without naive regex truncation.
 */

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

function decodeEntities(str = '') {
  return String(str)
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/**
 * Lightweight balanced HTML tree parser (no external dependencies).
 * Properly handles nested <div>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <dl>, <p>, <li>.
 */
function parseHtmlTree(html = '') {
  // Strip <script> and <style> contents while keeping tree structure intact
  const cleaned = String(html)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  const root = { tag: '#root', attrs: '', children: [] };
  const stack = [root];
  const tokenRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)\/?>|([^<]+)/g;

  for (const m of cleaned.matchAll(tokenRe)) {
    const full = m[0];
    if (m[3] !== undefined) {
      stack[stack.length - 1].children.push({ tag: '#text', text: m[3] });
      continue;
    }
    const tag = m[1].toLowerCase();
    const attrs = m[2] || '';
    const isClose = full.startsWith('</');
    const isSelfClose = full.endsWith('/>') || VOID_TAGS.has(tag);

    if (isClose) {
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
    } else {
      const node = { tag, attrs, children: [] };
      stack[stack.length - 1].children.push(node);
      if (!isSelfClose) {
        stack.push(node);
      }
    }
  }
  return root;
}

function getNodeText(node) {
  if (!node) return '';
  if (node.tag === '#text') return decodeEntities(node.text);
  const parts = [];
  for (const child of node.children || []) {
    const txt = getNodeText(child);
    if (txt) parts.push(txt);
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function findAllNodes(node, predicate, out = []) {
  if (!node || node.tag === '#text') return out;
  if (predicate(node)) out.push(node);
  for (const child of node.children || []) {
    findAllNodes(child, predicate, out);
  }
  return out;
}

function findDirectChildren(node, tagName) {
  return (node.children || []).filter((c) => c.tag === tagName);
}

/**
 * Checks a single text unit (paragraph, Quick Answer box, pricing card, table row/cell, or FAQ item).
 */
export function runComponentPricingChecks(text, routePath = '<fixture>', componentLabel = 'text') {
  const failures = [];
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t) return failures;

  const loc = `${routePath} [${componentLabel}]`;

  // 1. Arithmetic check: "$X/mo billed annually ($Y/year ...)" -> X * 12 must equal Y
  // Validates even when additional explanatory wording appears inside parentheses after /yr or /year.
  for (const m of t.matchAll(
    /\$(\d+(?:\.\d{1,2})?)\s*\/\s*(?:mo|month)\s*(?:billed\s+annually|annual(?:ly)?)\s*\(\s*\$(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s*\/\s*(?:yr|year)\b[^)]*\)/gi
  )) {
    const mo = Number(m[1]);
    const yr = Number(m[2].replace(/,/g, ''));
    if (Math.abs(mo * 12 - yr) > 1.5) {
      failures.push(
        `${loc}: annual arithmetic mismatch "$${m[1]}/mo billed annually ($${m[2]}/yr)" (${mo} × 12 = ${mo * 12}, not ${yr})`
      );
    }
  }

  // 2. Arithmetic check on Dubsado vs HoneyBook "$X cheaper / more affordable / less" claims
  for (const m of t.matchAll(
    /(Dubsado\s+(?:Premier|Starter)|HoneyBook\s+(?:Essentials|Starter))[^.\n]{0,45}?\$(\d+(?:,\d{3})*)(?:\/(?:yr|year))?[^.\n]{0,45}?\bis\s+\$(\d+(?:,\d{3})*)(?:\/(?:yr|year))?\s+(?:cheaper|more affordable|less)\s+than\s+(Dubsado\s+(?:Premier|Starter)|HoneyBook\s+(?:Essentials|Starter))[^.\n]{0,45}?\$(\d+(?:,\d{3})*)/gi
  )) {
    const vendorA = m[1];
    const p1 = Number(m[2].replace(/,/g, ''));
    const claimedDiff = Number(m[3].replace(/,/g, ''));
    const vendorB = m[4];
    const p2 = Number(m[5].replace(/,/g, ''));
    if (p1 >= p2) {
      failures.push(
        `${loc}: reversed price comparison — ${vendorA} ($${p1}) cannot be $${claimedDiff} cheaper than ${vendorB} ($${p2})`
      );
    } else if (Math.abs(p2 - p1 - claimedDiff) > 0.5) {
      failures.push(
        `${loc}: incorrect price difference — ${vendorA} ($${p1}) vs ${vendorB} ($${p2}) is $${p2 - p1}, not $${claimedDiff}`
      );
    }
  }

  // 2b. Reversed standard-annual statement
  if (
    /standard\s+annual\s+billing[^.\n]{0,50}HoneyBook[^.\n]{0,40}\$69\s+cheaper\s+than\s+Dubsado\s+Premier/i.test(t)
  ) {
    failures.push(
      `${loc}: reversed standard annual comparison (at standard $588 vs $525, Dubsado Premier is $63 cheaper, not HoneyBook $69 cheaper)`
    );
  }

  // 3. HoneyBook advertised annual rates ($30/$360, $38/$456, $83/$996) presented as standard annual cost
  if (
    /HoneyBook\s+(?:Essentials|Starter|Premium)[^.;\n]{0,60}\bstandard\s+annual\b(?![^.;\n]{0,35}\b(?:advertised|adv\.|promotional)\b)[^.;\n]{0,30}\$(?:456|360|996|38|30|83)\b/i.test(
      t
    )
  ) {
    failures.push(`${loc}: HoneyBook advertised annual rate labeled as standard annual cost`);
  }

  // 4. Component-level unqualified HoneyBook advertised pricing check
  if (/\bHoneyBook\b/i.test(t)) {
    const advChecks = [
      {
        advRe: /(?:\$30\s*\/\s*(?:mo|month)|\$360\b)/i,
        stdRe: /(?:\$29\s*\/\s*(?:mo|month)|\$348\b)/i,
        labelRe: /(?:\b(?:advertised|promotional|introductory)\b|\badv\.)/i,
        plan: 'Starter ($30/mo or $360/yr)',
      },
      {
        advRe: /(?:\$38\s*\/\s*(?:mo|month)|\$456\b)/i,
        stdRe: /(?:\$49\s*\/\s*(?:mo|month)|\$588\b)/i,
        labelRe: /(?:\b(?:advertised|promotional|introductory)\b|\badv\.)/i,
        plan: 'Essentials ($38/mo or $456/yr)',
      },
      {
        advRe: /(?:\$83\s*\/\s*(?:mo|month)|\$996\b)/i,
        stdRe: /(?:\$109\s*\/\s*(?:mo|month)|\$1,308\b)/i,
        labelRe: /(?:\b(?:advertised|promotional|introductory)\b|\badv\.)/i,
        plan: 'Premium ($83/mo or $996/yr)',
      },
    ];
    for (const c of advChecks) {
      if (c.advRe.test(t)) {
        if (!c.stdRe.test(t) && !c.labelRe.test(t)) {
          failures.push(
            `${loc}: unqualified HoneyBook advertised price ${c.plan} without standard reference or advertised label in same component`
          );
        } else if (!c.stdRe.test(t) && c.labelRe.test(t) && !/advertised\s+annual/i.test(t)) {
          if (!/Dubsado/i.test(t)) {
            failures.push(
              `${loc}: HoneyBook advertised price ${c.plan} missing accompanying standard reference in same component`
            );
          }
        }
      }
    }
  }

  // 5. HoneyBook Starter described as having no scheduling / Essentials required for all booking
  if (
    /HoneyBook\s+Starter[^.\n]{0,60}(?:does not (?:include|support) scheduling|has no scheduling|no scheduler|excludes scheduling)/i.test(
      t
    ) ||
    /HoneyBook\s+requires\s+Essentials\s+for\s+all\s+online\s+booking/i.test(t) ||
    /Essentials\s+unlocks\s+Scheduler/i.test(t) ||
    /both\s+platforms\s+gate\s+online\s+booking\s+behind\s+higher\s+tiers/i.test(t)
  ) {
    failures.push(
      `${loc}: HoneyBook Starter incorrectly described as lacking scheduling (Starter includes 1 session type)`
    );
  }

  // 6. Trial / Guarantee checks
  if (/HoneyBook[^.\n]{0,80}\b60-day\s+free\s+trial\b/i.test(t)) {
    failures.push(`${loc}: HoneyBook 60-day money-back guarantee confused with a "60-day free trial"`);
  }
  if (
    /HoneyBook[^.\n]{0,90}(?:free trial (?:duration|length) (?:is )?not (?:published|stated)|free trial \(length not stated\)|trial duration unknown)/i.test(
      t
    )
  ) {
    failures.push(`${loc}: outdated HoneyBook free trial wording (verified 30-day free trial, no card)`);
  }

  // 7. UK launch year error ("launched ... in the UK in 2025")
  if (/HoneyBook[^.\n]{0,60}launched[^.\n]{0,40}\bUK\b[^.\n]{0,20}\b2025\b/i.test(t)) {
    failures.push(`${loc}: incorrect HoneyBook UK launch year 2025 (officially announced May 2026)`);
  }

  // 8. Outdated platform-wide US/CA banking & regional restrictions (preserving Business Phone/SMS & Gallery Store exceptions)
  if (
    /HoneyBook\s+(?:is\s+available\s+only\s+in\s+the\s+US\s+and\s+Canada|Payments\s*\(\s*US\s*&\s*Canada\s*\)|Payments\s+(?:remains\s+|is\s+)?limited\s+to\s+US\s+and\s+Canadian\s+bank\s+accounts|operates\s+only\s+in\s+the\s+US\s+and\s+Canada)/i.test(
      t
    ) ||
    (/HoneyBook/i.test(t) && /\bUS\/CA\s+bank\s+required\b/i.test(t))
  ) {
    failures.push(
      `${loc}: outdated platform-wide US/Canada-only restriction for HoneyBook (available in US, CA, UK, AU)`
    );
  }

  // 9. Duplicated plan labels in pricing phrases ("Pro is $27/mo (Pro)")
  if (
    /\b(Starter|Pro|Master|Essentials|Premium|Advanced)\b[^.\n]{0,35}\$\d+(?:\.\d{2})?\/(?:mo|month|yr|year)\s*\(\1\)/i.test(
      t
    )
  ) {
    failures.push(`${loc}: duplicated plan label in pricing phrase (e.g. "Pro is $27/mo (Pro)")`);
  }

  // 10. Contradictory Studio Ninja currency conversions
  if (/Studio Ninja[^.\n]{0,90}(?:approx\.?|approximately|~)\s*\$260/i.test(t)) {
    failures.push(`${loc}: contradictory Studio Ninja conversion ("approx. $260/yr")`);
  }

  return failures;
}

/**
 * Parses rendered HTML into a balanced tag tree and inspects:
 * - <table> rows AND header-associated <td> cells (associating <th> column headers with body cells)
 * - Complete nested mobile card containers (`data-table-cards="true"`, `data-mobile-card`, `mobile-card`)
 * - Individual <p> and <li> elements
 * - FAQPage JSON-LD answers
 */
export function runHtmlComponentPricingChecks(html, routePath = '<html-fixture>') {
  const failures = [];
  const seen = new Set();
  const pushUnique = (errs) => {
    for (const e of errs) {
      if (!seen.has(e)) {
        seen.add(e);
        failures.push(e);
      }
    }
  };

  const tree = parseHtmlTree(html);
  const mains = findAllNodes(tree, (n) => n.tag === 'main');
  const scope = mains.length > 0 ? mains[0] : tree;

  // 1. Inspect <table> elements: both full <tr> rows AND header-associated <td> cells
  const tables = findAllNodes(scope, (n) => n.tag === 'table');
  tables.forEach((table, tIdx) => {
    const thead = findAllNodes(table, (n) => n.tag === 'thead')[0];
    let headers = [];
    if (thead) {
      const headerRow = findAllNodes(thead, (n) => n.tag === 'tr')[0];
      if (headerRow) {
        headers = findDirectChildren(headerRow, 'th')
          .concat(findDirectChildren(headerRow, 'td'))
          .map((cell) => getNodeText(cell));
      }
    }

    const allRows = findAllNodes(table, (n) => n.tag === 'tr');
    allRows.forEach((tr, rIdx) => {
      const cells = (tr.children || []).filter((c) => c.tag === 'td' || c.tag === 'th');
      if (headers.length === 0 && rIdx === 0 && cells.length > 0 && cells.every((c) => c.tag === 'th')) {
        headers = cells.map((c) => getNodeText(c));
        return;
      }

      // Check full row text
      const rowText = getNodeText(tr);
      pushUnique(runComponentPricingChecks(rowText, routePath, `table#${tIdx + 1}/tr#${rIdx + 1}`));

      // Check each <td> cell associated with its <th> column header (CASE A)
      const rowLabel = cells.length > 0 ? getNodeText(cells[0]) : '';
      cells.forEach((cell, cIdx) => {
        if (cell.tag !== 'td') return;
        const colHeader = headers[cIdx] || '';
        const cellText = getNodeText(cell);
        if (!cellText) return;
        if (colHeader && /\bHoneyBook\b|\bDubsado\b|\bStudio Ninja\b/i.test(colHeader)) {
          const scoped = rowLabel && cIdx > 0 ? `${colHeader} (${rowLabel}): ${cellText}` : `${colHeader}: ${cellText}`;
          pushUnique(runComponentPricingChecks(scoped, routePath, `table#${tIdx + 1}/tr#${rIdx + 1}/col#${cIdx + 1}`));
        }
      });
    });
  });

  // Fallback for standalone <tr> fragments not wrapped in <table>
  if (tables.length === 0) {
    const rows = findAllNodes(scope, (n) => n.tag === 'tr');
    rows.forEach((tr, idx) => {
      pushUnique(runComponentPricingChecks(getNodeText(tr), routePath, `tr#${idx + 1}`));
    });
  }

  // 2. Inspect complete nested mobile cards (CASE B) without stopping at inner </div>
  const cardContainers = findAllNodes(
    scope,
    (n) =>
      n.tag === 'div' &&
      /(?:data-table-cards\s*=\s*["']true["']|data-mobile-card|mobile-card|sm:hidden)/i.test(n.attrs)
  );
  let cardIdx = 0;
  for (const container of cardContainers) {
    const childCards = findDirectChildren(container, 'div');
    if (childCards.length > 0) {
      for (const card of childCards) {
        cardIdx++;
        pushUnique(runComponentPricingChecks(getNodeText(card), routePath, `mobile-card#${cardIdx}`));
      }
    } else {
      cardIdx++;
      pushUnique(runComponentPricingChecks(getNodeText(container), routePath, `mobile-card#${cardIdx}`));
    }
  }

  // 3. Individual paragraphs <p>
  const paragraphs = findAllNodes(scope, (n) => n.tag === 'p');
  paragraphs.forEach((p, idx) => {
    pushUnique(runComponentPricingChecks(getNodeText(p), routePath, `p#${idx + 1}`));
  });

  // 4. Individual list items <li>
  const listItems = findAllNodes(scope, (n) => n.tag === 'li');
  listItems.forEach((li, idx) => {
    pushUnique(runComponentPricingChecks(getNodeText(li), routePath, `li#${idx + 1}`));
  });

  // 5. FAQPage JSON-LD answers
  for (const m of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const obj = JSON.parse(m[1]);
      const nodes = obj['@graph'] ? obj['@graph'] : [obj];
      for (const n of nodes) {
        if (n['@type'] === 'FAQPage' && Array.isArray(n.mainEntity)) {
          n.mainEntity.forEach((q, qi) => {
            pushUnique(
              runComponentPricingChecks(
                `${q.name || ''} ${q.acceptedAnswer?.text || ''}`,
                routePath,
                `faq-jsonld#${qi + 1}`
              )
            );
          });
        }
      }
    } catch {}
  }

  return failures;
}

// Keep backward-compatible export name
export function runContextPricingChecks(text, routePath = '<fixture>') {
  if (/<(?:p|tr|div|li|table)\b/i.test(text)) {
    return runHtmlComponentPricingChecks(text, routePath);
  }
  return runComponentPricingChecks(text, routePath, 'text');
}
