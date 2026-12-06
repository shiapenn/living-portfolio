#!/usr/bin/env node
/**
 * Design Contract Generator & Drift Checker (WP-19.0 / V32)
 *
 * Single source of truth: docs/design/contract/*.json
 * Generates:
 *   1. apps/web/src/primitives/generated-vocab.ts (imported by chip.ts, census-helpers.ts, invariants)
 *   2. packages/design-tokens/src/contract-expectations.ts (audit & invariant expectations)
 *   3. Closed Status Vocabulary table inside docs/design/content.md (between CONTRACT-VOCAB markers)
 *
 * Run with `--check` to verify zero drift in CI.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const CONTRACT_DIR = resolve(ROOT, 'docs/design/contract');
const CHECK_ONLY = process.argv.includes('--check');

function loadJson(name) {
  return JSON.parse(readFileSync(resolve(CONTRACT_DIR, name), 'utf8'));
}

const relations = loadJson('relations.json');
const typography = loadJson('typography.json');
const buttons = loadJson('buttons.json');
const vocabulary = loadJson('vocabulary.json');
const components = loadJson('components.json');
const feedback = loadJson('feedback.json');
const breakpoints = loadJson('breakpoints.json');
const publicAllowlist = loadJson('public-intake-allowlist.json');

// Validate allowlist cap (V36: <= 10 entries)
if (!Array.isArray(publicAllowlist.entries) || publicAllowlist.entries.length > 10) {
  console.error(
    `[CONTRACT-ALLOWLIST] public-intake-allowlist.json has ${publicAllowlist.entries?.length ?? 'invalid'} entries (max 10).`
  );
  process.exit(1);
}

// Validate entityStatusSets are all subsets of statusVocabulary
const vocabSet = new Set(vocabulary.statusVocabulary);
for (const es of vocabulary.entityStatusSets) {
  for (const lbl of es.labels) {
    if (!vocabSet.has(lbl)) {
      console.error(`[CONTRACT-VOCAB] Entity "${es.entity}" references unknown status "${lbl}".`);
      process.exit(1);
    }
  }
}

// Validate statusTones covers 100% of statusVocabulary and never uses info (V42)
const ALLOWED_TONES = new Set(['success', 'warning', 'danger', 'neutral']);
const statusTones = vocabulary.statusTones ?? {};
for (const word of vocabulary.statusVocabulary) {
  const tone = statusTones[word];
  if (!ALLOWED_TONES.has(tone)) {
    console.error(`[CONTRACT-VOCAB] Status "${word}" has invalid or missing tone "${tone}" (allowed: success, warning, danger, neutral).`);
    process.exit(1);
  }
}

const generatedVocabTs = `/* AUTO-GENERATED FROM docs/design/contract/vocabulary.json — DO NOT EDIT BY HAND */
/* Regenerate with: node scripts/generate-design-contract.mjs */

export const CONTRACT_VOCAB_VERSION = ${JSON.stringify(vocabulary.version)} as const;

export const STATUS_VOCABULARY = ${JSON.stringify(vocabulary.statusVocabulary, null, 2)} as const;

export type StatusVocabularyWord = (typeof STATUS_VOCABULARY)[number];

export const STATUS_VOCABULARY_SET: ReadonlySet<string> = new Set(STATUS_VOCABULARY);

export type ContractStatusTone = 'success' | 'warning' | 'danger' | 'neutral';

export const STATUS_TONES: Readonly<Record<string, ContractStatusTone>> = ${JSON.stringify(statusTones, null, 2)};

export function getStatusTone(label: string): ContractStatusTone {
  return STATUS_TONES[label] ?? 'neutral';
}

export const ENTRY_TYPES = ${JSON.stringify(vocabulary.entryTypes ?? [], null, 2)} as const;

export type EntryTypeValue = (typeof ENTRY_TYPES)[number]['value'];

export const VERB_VOCABULARY = ${JSON.stringify(vocabulary.verbVocabulary.canonical, null, 2)} as const;

export const FORBIDDEN_VERB_SYNONYMS: Readonly<Record<string, string>> = ${JSON.stringify(vocabulary.verbVocabulary.forbiddenSynonyms, null, 2)};
`;

const generatedExpectationsTs = `/* AUTO-GENERATED FROM docs/design/contract/*.json — DO NOT EDIT BY HAND */
/* Regenerate with: node scripts/generate-design-contract.mjs */

export const CONTRACT_PROXIMITY_TIERS = ${JSON.stringify(relations.proximityTiers, null, 2)} as const;

export const CONTRACT_RELATIONS = ${JSON.stringify(relations.relations, null, 2)} as const;

export const CONTRACT_TYPE_ROLES = ${JSON.stringify(typography.roles, null, 2)} as const;

export const CONTRACT_BUTTONS = ${JSON.stringify(buttons, null, 2)} as const;

export const CONTRACT_COMPONENTS = ${JSON.stringify(components, null, 2)} as const;

export const CONTRACT_FEEDBACK = ${JSON.stringify(feedback.scenarios, null, 2)} as const;

export const CONTRACT_BREAKPOINTS = ${JSON.stringify(breakpoints, null, 2)} as const;

export const CONTRACT_PUBLIC_ALLOWLIST = ${JSON.stringify(publicAllowlist, null, 2)} as const;
`;

const entityRows = vocabulary.entityStatusSets
  .map((es) => {
    const labelsText = es.note
      ? es.note.replace(/\b(Current)\b/g, '`$1`')
      : es.labels.map((l) => `\`${l}\``).join(', ');
    return `| **${es.entity}** (\`${es.route}\`) | ${labelsText} |`;
  })
  .join('\n');

const contentVocabBlock = [
  '<!-- CONTRACT-VOCAB:START -->',
  '| Entity | Allowed Status Labels |',
  '| --- | --- |',
  entityRows,
  '',
  `Canonical closed status vocabulary (${vocabulary.statusVocabulary.length} terms, source: \`docs/design/contract/vocabulary.json\`): ${vocabulary.statusVocabulary.map((w) => `\`${w}\``).join(', ')}.`,
  '<!-- CONTRACT-VOCAB:END -->',
].join('\n');

const contentPath = resolve(ROOT, 'docs/design/content.md');
const contentMd = readFileSync(contentPath, 'utf8');
const startMarker = '<!-- CONTRACT-VOCAB:START -->';
const endMarker = '<!-- CONTRACT-VOCAB:END -->';
const startIdx = contentMd.indexOf(startMarker);
const endIdx = contentMd.indexOf(endMarker);
if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
  console.error('[CONTRACT-DRIFT] docs/design/content.md is missing CONTRACT-VOCAB markers.');
  process.exit(1);
}
const nextContentMd =
  contentMd.slice(0, startIdx) + contentVocabBlock + contentMd.slice(endIdx + endMarker.length);

const targets = [
  { path: resolve(ROOT, 'apps/web/src/primitives/generated-vocab.ts'), content: generatedVocabTs },
  { path: resolve(ROOT, 'packages/design-tokens/src/contract-expectations.ts'), content: generatedExpectationsTs },
  { path: contentPath, content: nextContentMd },
];

const drifted = [];
for (const t of targets) {
  let existing = '';
  try {
    existing = readFileSync(t.path, 'utf8');
  } catch {
    existing = '';
  }
  if (existing !== t.content) {
    if (CHECK_ONLY) {
      drifted.push(t.path.replace(`${ROOT}/`, ''));
    } else {
      writeFileSync(t.path, t.content, 'utf8');
    }
  }
}

if (CHECK_ONLY) {
  if (drifted.length > 0) {
    console.error(
      `[CONTRACT-DRIFT] Generated artifacts out of date with docs/design/contract/*.json:\n  - ${drifted.join('\n  - ')}\nRun: node scripts/generate-design-contract.mjs`
    );
    process.exit(1);
  }
  console.log(
    `✓ Design contract verified (${vocabulary.statusVocabulary.length} status terms, ${Object.keys(relations.relations).length} relations, ${publicAllowlist.entries.length}/10 public intake allowlist entries, 0 drift).`
  );
} else {
  console.log(
    `Generated design contract artifacts (${vocabulary.statusVocabulary.length} status terms, ${Object.keys(relations.relations).length} relations).`
  );
}
