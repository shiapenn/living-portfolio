/**
 * Formats a byte count using binary (base-1024) IEC units so labels match the base (WP-18.11 V24).
 * Examples:
 * - formatBytes(0) -> '0 B'
 * - formatBytes(512) -> '512 B'
 * - formatBytes(1536) -> '1.5 KiB'
 * - formatBytes(10 * 1024 * 1024) -> '10.0 MiB'
 * - formatBytes(5 * 1024 * 1024 * 1024) -> '5.00 GiB'
 */
export function formatBytes(bytes: number): string {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return '0 B';
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KiB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MiB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GiB`;
}

/**
 * Inline browser-safe snippet exposing `lpFormatBytes(bytes)` matching `formatBytes`.
 */
export const ADMIN_FORMAT_BYTES_SCRIPT = `
var lpFormatBytes = function (bytes) {
  var n = Number(bytes);
  if (!isFinite(n) || n <= 0) return '0 B';
  if (n < 1024) return Math.round(n) + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KiB';
  if (n < 1024 * 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + ' MiB';
  return (n / (1024 * 1024 * 1024)).toFixed(2) + ' GiB';
};`;
