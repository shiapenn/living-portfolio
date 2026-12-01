import { escapeHtml } from '../lib/html.js';
import { STATUS_VOCABULARY, STATUS_TONES, getStatusTone, type ContractStatusTone } from './generated-vocab.js';

export type ChipState = 'confirmed' | 'suggested';
export type StatusTone = 'neutral' | 'ok' | 'warn' | 'danger' | 'info' | 'action';

export { STATUS_VOCABULARY, STATUS_TONES, getStatusTone };
export type { ContractStatusTone };

export interface ChipProps {
  label: string;
  state?: ChipState;
  interactive?: boolean;
  selected?: boolean;
  disabled?: boolean;
  title?: string;
  id?: string;
  className?: string;
  dataAttrs?: Record<string, string>;
}

export interface BadgeProps {
  label: string;
  tone?: StatusTone;
  id?: string;
  className?: string;
}

export interface StatusDotProps {
  label: string;
  tone?: StatusTone;
  id?: string;
  className?: string;
}

function formatDataAttrs(dataAttrs?: Record<string, string>): string {
  if (!dataAttrs) return '';
  return Object.entries(dataAttrs)
    .map(([k, v]) => ` data-${escapeHtml(k)}="${escapeHtml(v)}"`)
    .join('');
}

/**
 * Renders a Chip: uses a native <button> when interactive, or a non-interactive <span> otherwise.
 */
export function renderChip(props: ChipProps): string {
  const state = props.state ?? 'confirmed';
  const classes = [
    'lp-chip',
    state === 'suggested' ? 'lp-chip-suggested' : 'lp-chip-confirmed',
    props.selected ? 'lp-chip-selected' : '',
    props.className,
  ]
    .filter(Boolean)
    .join(' ');
  const idAttr = props.id ? ` id="${escapeHtml(props.id)}"` : '';
  const data = formatDataAttrs(props.dataAttrs);
  if (props.interactive) {
    const pressed = props.selected !== undefined ? ` aria-pressed="${props.selected ? 'true' : 'false'}"` : '';
    const disabledAttr = props.disabled ? ' disabled' : '';
    const titleAttr = props.title ? ` title="${escapeHtml(props.title)}"` : '';
    return `<button type="button" class="${escapeHtml(classes)}"${idAttr}${pressed}${disabledAttr}${titleAttr}${data}>${escapeHtml(props.label)}</button>`;
  }
  return `<span class="${escapeHtml(classes)}"${idAttr}${data}>${escapeHtml(props.label)}</span>`;
}

/**
 * Renders a non-interactive status or count Badge.
 */
export function renderBadge(props: BadgeProps): string {
  const tone = props.tone ?? 'neutral';
  const classes = ['lp-badge', `lp-badge-${tone}`, props.className].filter(Boolean).join(' ');
  const idAttr = props.id ? ` id="${escapeHtml(props.id)}"` : '';
  return `<span class="${escapeHtml(classes)}"${idAttr}>${escapeHtml(props.label)}</span>`;
}

function resolveStatusDotTone(label: string, fallback?: StatusTone): 'ok' | 'warn' | 'danger' | 'neutral' {
  const contractTone = STATUS_TONES[label];
  if (contractTone === 'success') return 'ok';
  if (contractTone === 'warning') return 'warn';
  if (contractTone === 'danger') return 'danger';
  if (contractTone === 'neutral') return 'neutral';
  if (fallback === 'ok' || fallback === 'warn' || fallback === 'danger') return fallback;
  return 'neutral';
}

/**
 * Renders a StatusLabel paired with visible accessible text (never colour-only).
 * V42: tone read from contract/vocabulary.json; dot renders ONLY for non-neutral tones.
 */
export function renderStatusDot(props: StatusDotProps): string {
  const tone = resolveStatusDotTone(props.label, props.tone);
  const classes = ['lp-status-indicator', props.className].filter(Boolean).join(' ');
  const idAttr = props.id ? ` id="${escapeHtml(props.id)}"` : '';
  const dotHtml =
    tone === 'neutral'
      ? ''
      : `<span class="lp-status-dot lp-status-dot-${escapeHtml(tone)}" aria-hidden="true"></span>`;
  return `<span data-c="StatusLabel" data-purpose="status" data-tone="${escapeHtml(tone)}" class="${escapeHtml(classes)}"${idAttr}>${dotHtml}<span class="lp-status-label">${escapeHtml(props.label)}</span></span>`;
}
