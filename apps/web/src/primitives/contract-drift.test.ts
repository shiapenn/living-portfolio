import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { STATUS_VOCABULARY } from './chip.js';

const ROOT = resolve(import.meta.dirname, '../../../../');

describe('WP-19.0 V32 Design Contract Single-Source Drift Guard', () => {
  it('generate-design-contract.mjs --check passes with zero drift', () => {
    const out = execSync('node scripts/generate-design-contract.mjs --check', {
      cwd: ROOT,
      encoding: 'utf8',
    });
    expect(out).toContain('0 drift');
  });

  it('chip.ts STATUS_VOCABULARY matches docs/design/contract/vocabulary.json exactly', () => {
    const vocab = JSON.parse(
      readFileSync(resolve(ROOT, 'docs/design/contract/vocabulary.json'), 'utf8')
    );
    expect([...STATUS_VOCABULARY]).toEqual(vocab.statusVocabulary);
  });
});
