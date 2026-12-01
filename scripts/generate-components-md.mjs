#!/usr/bin/env node
/**
 * Generates the Variant Ledger section of docs/design/components.md
 * from docs/design/components.json + docs/design/variant-ledger.json (WP-18.11 V31).
 * Usage:
 *   node scripts/generate-components-md.mjs        # update docs/design/components.md
 *   node scripts/generate-components-md.mjs --check # fail if out of sync
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const componentsJson = JSON.parse(readFileSync(join(root, 'docs/design/components.json'), 'utf8'));
const ledgerJson = JSON.parse(readFileSync(join(root, 'docs/design/variant-ledger.json'), 'utf8'));
const mdPath = join(root, 'docs/design/components.md');
const currentMd = existsSync(mdPath)
  ? readFileSync(mdPath, 'utf8')
  : '# Admin Component & Variant Ledger\n\n> Generated from `docs/design/components.json` and `docs/design/variant-ledger.json`.\n';

const START = '<!-- VARIANT-LEDGER:START -->';
const END = '<!-- VARIANT-LEDGER:END -->';

const componentNames = new Set((componentsJson.components || []).map((c) => c.name));
for (const entry of ledgerJson.entries) {
  if (!componentNames.has(entry.component)) {
    throw new Error(`Variant ledger entry "${entry.id}" references unknown component "${entry.component}"`);
  }
  if (!Array.isArray(entry.useSites) || entry.useSites.length < 2) {
    throw new Error(`Rule of Two violation: variant "${entry.id}" has fewer than 2 real use sites`);
  }
}

const lines = [
  START,
  '## Variant Ledger (Generated from `components.json` + `variant-ledger.json`)',
  '',
  `> ${ledgerJson.ruleOfTwo} (${ledgerJson.entries.length} variants across ${componentsJson.components.length} registered components.)`,
  '',
];

for (const e of ledgerJson.entries) {
  lines.push(`### ${e.component} — ${e.variant} (\`${e.id}\`)`);
  lines.push(`- **Purpose:** ${e.purpose}`);
  lines.push(`- **Anatomy:** \`${e.anatomy}\``);
  lines.push(`- **Tokens:** ${e.tokens.map((t) => `\`${t}\``).join(', ')}`);
  lines.push(`- **Relations:** ${e.relations.join('; ')}`);
  lines.push(`- **Do:** ${e.do}`);
  lines.push(`- **Don't:** ${e.dont}`);
  lines.push(`- **Example state:** \`${e.exampleStateId}\``);
  lines.push(`- **Use sites (Rule of Two):** ${e.useSites.join(' · ')}`);
  lines.push('');
}
lines.push(END);

const block = lines.join('\n');
let nextMd;
if (currentMd.includes(START) && currentMd.includes(END)) {
  nextMd = currentMd.replace(new RegExp(`${START}[\\s\\S]*?${END}`), block);
} else {
  nextMd = `${currentMd.trimEnd()}\n\n${block}\n`;
}

if (process.argv.includes('--check')) {
  if (nextMd !== currentMd) {
    console.error('docs/design/components.md variant ledger is out of sync. Run: node scripts/generate-components-md.mjs');
    process.exit(1);
  }
  console.log(`Variant ledger in sync (${ledgerJson.entries.length} entries, Rule of Two verified).`);
} else {
  writeFileSync(mdPath, nextMd, 'utf8');
  console.log(`Updated docs/design/components.md with ${ledgerJson.entries.length} ledger entries.`);
}
