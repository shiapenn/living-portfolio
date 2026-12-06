import { resolveRevisionAsOf } from "@living-portfolio/core";
import { adaptDataSource, type WebDataClient } from "../lib/data-source.js";
import { escapeHtml, parseAsOfDate } from "../lib/html.js";
import { formatMonthYear, formatPlural } from "../strings.js";

export interface StrataBucket {
  yearMonth: string;
  count: number;
  titles: string[];
  slugs: string[];
  profiles: string[];
  ventureIds: string[];
}

export interface StrataTimelineData {
  allMonths: string[];
  buckets: Record<string, StrataBucket>;
  visibleSlugs: Set<string> | null;
  asOfInfo: ReturnType<typeof parseAsOfDate>;
}

export const PROFILE_GLYPH_MAP: Record<string, string> = {
  'case-study': '■',
  'decision-record': '◆',
  'design-project': '▲',
};

export async function buildStrataTimelineData(
  repo: WebDataClient,
  asOfParam?: string | null
): Promise<StrataTimelineData> {
  repo = adaptDataSource(repo);
  const entries = await repo.listEntries({ visibility: ['public'] });
  const buckets: Record<string, StrataBucket> = {};
  const asOfInfo = parseAsOfDate(asOfParam);
  let visibleSlugs: Set<string> | null = null;

  if (asOfInfo && asOfInfo.valid) {
    visibleSlugs = new Set<string>();
  }

  for (const entry of entries) {
    const full = await repo.getEntry(entry.id);
    if (!full || !full.currentRevision) continue;
    const rev = full.currentRevision;
    const d = rev.valid_from ? new Date(rev.valid_from) : new Date(rev.written_at);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

    if (!buckets[ym]) {
      buckets[ym] = { yearMonth: ym, count: 0, titles: [], slugs: [], profiles: [], ventureIds: [] };
    }
    buckets[ym].count++;
    buckets[ym].titles.push(entry.title);
    buckets[ym].slugs.push(entry.slug);
    buckets[ym].profiles.push(entry.profile);
    if (entry.venture_id) buckets[ym].ventureIds.push(entry.venture_id);

    if (asOfInfo && asOfInfo.valid && visibleSlugs) {
      // UX-44: resolve revision valid at asOfDate instead of checking only currentRevision
      const allRevs =
        typeof repo.getRevisions === 'function' ? await repo.getRevisions(entry.id) : [];
      const candidates = allRevs.length > 0 ? allRevs : [rev];
      if (resolveRevisionAsOf(candidates, asOfInfo.date)) {
        visibleSlugs.add(entry.slug);
      }
    }
  }

  const populatedYms = Object.keys(buckets).sort();
  const today = new Date();
  const currentYm = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  let minYm = populatedYms[0] || currentYm;
  let maxYm = populatedYms[populatedYms.length - 1] || currentYm;
  if (currentYm > maxYm) maxYm = currentYm;

  if (asOfInfo && asOfInfo.valid) {
    const asOfYm = asOfInfo.raw.slice(0, 7);
    if (asOfYm < minYm) minYm = asOfYm;
    if (asOfYm > maxYm) maxYm = asOfYm;
  }

  const allMonths: string[] = [];
  const [startYear, startMonth] = minYm.split('-').map(Number);
  const [endYear, endMonth] = maxYm.split('-').map(Number);
  let y = startYear;
  let m = startMonth;
  while (y < endYear || (y === endYear && m <= endMonth)) {
    allMonths.push(`${y}-${String(m).padStart(2, '0')}`);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }

  return { allMonths, buckets, visibleSlugs, asOfInfo };
}

export function bandAsOfForYm(ym: string): string {
  const [yearStr, monthStr] = ym.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const padDay = String(lastDay).padStart(2, '0');
  return `${ym}-${padDay}T23:59:59Z`;
}

export function buildStrataTextListHtml(data: StrataTimelineData): string {
  const { allMonths, buckets, visibleSlugs, asOfInfo } = data;
  const asOfQuery = asOfInfo && asOfInfo.valid ? `?as_of=${encodeURIComponent(asOfInfo.raw)}` : '';
  return allMonths
    .map((ym) => {
      const b = buckets[ym];
      if (!b || b.count === 0) return '';
      const visibleIndices = b.slugs
        .map((s, idx) => (!visibleSlugs || visibleSlugs.has(s) ? idx : -1))
        .filter((idx) => idx !== -1);
      if (visibleIndices.length === 0) return '';
      return `<li><strong>${formatMonthYear(b.yearMonth)}</strong> (${formatPlural(visibleIndices.length, 'entry', 'entries')}): ${visibleIndices
        .map((i) => `<a href="/work/${b.slugs[i]}${asOfQuery}">${escapeHtml(b.titles[i])}</a>`)
        .join(', ')}</li>`;
    })
    .filter(Boolean)
    .join('\n        ');
}

/**
 * Renders the vertical strata timeline inside the left Time rail (WP-19.1b V64).
 * Reuses the exact same bucketing as the Home strata timeline; links apply ?as_of= to currentPath.
 */
export function renderVerticalStrataRailHtml(
  data: StrataTimelineData | undefined,
  currentPath: string
): string {
  const safePath = currentPath && currentPath.startsWith('/') ? currentPath.split('?')[0] : '/';
  const todayIso = new Date().toISOString().slice(0, 10);
  const asOfInfo = data?.asOfInfo ?? null;
  const defaultInputValue = asOfInfo && asOfInfo.valid ? asOfInfo.raw.slice(0, 10) : todayIso;
  const allMonths = data?.allMonths ?? [];
  const buckets = data?.buckets ?? {};

  const verticalBandsHtml = allMonths
    .filter((ym) => (buckets[ym]?.count ?? 0) > 0 || ym.endsWith('-01'))
    .map((ym) => {
      const b = buckets[ym] || { yearMonth: ym, count: 0, titles: [], slugs: [], profiles: [], ventureIds: [] };
      const bandAsOf = bandAsOfForYm(ym);
      const dimmed = asOfInfo && asOfInfo.valid ? ym > asOfInfo.raw.slice(0, 7) : false;
      const isCursor = asOfInfo && asOfInfo.valid && ym === asOfInfo.raw.slice(0, 7);
      const href = `${safePath}?as_of=${encodeURIComponent(bandAsOf)}&timeline=1`;

      if (b.count === 0) {
        return `<a href="${escapeHtml(href)}" class="strata-band pub-rail-strata-band pub-rail-strata-empty" data-ym="${ym}" data-asof="${bandAsOf}" data-dimmed="${dimmed}" data-count="0"${isCursor ? ' data-cursor="true"' : ''} aria-label="${ym}: No entries (${formatMonthYear(ym)})${dimmed ? ' (after as-of date)' : ''}">
          <span class="pub-rail-band-ym">${ym}</span>
          <span class="pub-muted">No entries</span>
        </a>`;
      }

      const layerText = formatPlural(b.count, 'entry', 'entries');
      const uniqueProfiles = Array.from(new Set(b.profiles));
      const glyphs = uniqueProfiles.map((p) => PROFILE_GLYPH_MAP[p] || '■').join(' ');
      return `<a href="${escapeHtml(href)}" class="strata-band pub-rail-strata-band" data-ym="${ym}" data-slug="${b.slugs[0]}" data-asof="${bandAsOf}" data-dimmed="${dimmed}" data-count="${b.count}"${isCursor ? ' data-cursor="true"' : ''} aria-label="${ym} (${formatMonthYear(ym)}): ${layerText}${dimmed ? ' (after as-of date)' : ''}">
        <span class="pub-rail-band-ym"><span aria-hidden="true">${glyphs}</span> ${ym}</span>
        <span class="pub-rail-band-count">${layerText}</span>
      </a>`;
    })
    .join('\n        ');

  const textListHtml = data ? buildStrataTextListHtml(data) : '';

  return `<p class="pub-muted pub-m-0">Pick a date to see this page as it was then.</p>
      <form id="pub-time-rail-form" action="${escapeHtml(safePath)}" method="get" class="pub-stack-sm">
        <label for="pub-as-of-input" class="pub-panel-label">As of date</label>
        <input id="pub-as-of-input" name="as_of" type="date" class="pub-input" value="${escapeHtml(defaultInputValue)}" />
        <input type="hidden" name="timeline" value="1" />
        <div class="pub-row">
          <button type="submit" class="btn btn-primary">Apply date</button>
          <a id="pub-return-now" href="${escapeHtml(safePath)}" class="btn">Return to now</a>
        </div>
      </form>
      <div class="pub-rail-strata-track" role="region" aria-label="Vertical strata timeline">
        ${verticalBandsHtml || '<p class="pub-muted pub-m-0">No published timeline entries yet.</p>'}
      </div>
      <details class="strata-details" id="pub-time-rail-list-details">
        <summary class="pub-muted">Timeline as a list</summary>
        <ul class="pub-mt-sm">
          ${textListHtml || '<li class="pub-muted">No entries</li>'}
        </ul>
      </details>`;
}
