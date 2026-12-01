import { describe, expect, it } from 'vitest';
import { formatBytes } from './bytes.js';

describe('formatBytes (WP-18.11 V24)', () => {
  it('formats zero, bytes, KiB, MiB, and GiB with binary base-1024 IEC labels', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(-10)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KiB');
    expect(formatBytes(10 * 1024 * 1024)).toBe('10.0 MiB');
    expect(formatBytes(5 * 1024 * 1024 * 1024)).toBe('5.00 GiB');
  });
});
