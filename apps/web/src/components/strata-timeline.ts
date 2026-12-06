import type { WebDataClient } from "../lib/data-source.js";
import { escapeHtml } from "../lib/html.js";
import { formatMonthYear, formatPlural } from "../strings.js";
import { STRATA_TIMELINE_SCRIPT } from "./strata-timeline-script.js";
import {
  bandAsOfForYm,
  buildStrataTextListHtml,
  buildStrataTimelineData,
  PROFILE_GLYPH_MAP,
} from "./strata-timeline-rail.js";

export {
  buildStrataTimelineData,
  renderVerticalStrataRailHtml,
  type StrataBucket,
  type StrataTimelineData,
} from "./strata-timeline-rail.js";

export async function renderStrataTimelineSection(
  repo: WebDataClient,
  asOfParam?: string | null,
  targetPath: string = '/'
): Promise<{ html: string; visibleSlugs: Set<string> | null }> {
  const data = await buildStrataTimelineData(repo, asOfParam);
  const { allMonths, buckets, visibleSlugs, asOfInfo } = data;
  const safePath = targetPath && targetPath.startsWith('/') ? targetPath.split('?')[0] : '/';

  let asOfBanner = '';
  if (asOfInfo) {
    if (asOfInfo.valid) {
      asOfBanner = `<div class="as-of-banner" role="status">
         <span><strong>Viewing as of ${formatMonthYear(asOfInfo.raw)} (${escapeHtml(asOfInfo.raw.slice(0, 7))})</strong> — Entries written later are hidden.</span>
         <a href="${escapeHtml(safePath)}">Back to today</a>
       </div>`;
    } else {
      asOfBanner = `<div class="as-of-banner" role="alert">
         <span><strong>Invalid as-of date ("${escapeHtml(asOfInfo.raw)}")</strong> — Showing records as of present.</span>
         <a href="${escapeHtml(safePath)}">Back to today</a>
       </div>`;
    }
  }

  const bandsHtml = allMonths
    .map((ym) => {
      const b = buckets[ym] || { yearMonth: ym, count: 0, titles: [], slugs: [], profiles: [], ventureIds: [] };
      const [, monthStr] = ym.split('-');
      const month = parseInt(monthStr, 10);
      const bandAsOf = bandAsOfForYm(ym);
      const dimmed = asOfInfo && asOfInfo.valid ? ym > asOfInfo.raw.slice(0, 7) : false;
      const isCursor = asOfInfo && asOfInfo.valid && ym === asOfInfo.raw.slice(0, 7);

      if (b.count === 0) {
        return `<a href="${escapeHtml(safePath)}?as_of=${bandAsOf}" class="strata-band strata-band-empty" data-band-tier="1" data-ym="${ym}" data-asof="${bandAsOf}" data-dimmed="${dimmed}" data-count="0"${isCursor ? ' data-cursor="true"' : ''} aria-label="${ym}: No entries (${formatMonthYear(ym)})${dimmed ? ' (after as-of date)' : ''}">
          <div class="band-empty-hairline" aria-hidden="true"></div>
          <span class="band-ym-empty">${month === 1 ? ym : monthStr}</span>
          ${dimmed ? '<div class="band-label-future">(future)</div>' : ''}
        </a>`;
      }

      const heightPx = Math.min(120, Math.round(52 + Math.sqrt(b.count) * 28));
      const layerText = formatPlural(b.count, 'entry', 'entries');
      const uniqueProfiles = Array.from(new Set(b.profiles));
      const primaryProfile = uniqueProfiles[0] || 'case-study';
      const glyphs = uniqueProfiles.map((p) => PROFILE_GLYPH_MAP[p] || '■').join(' ');
      const hasVenture = b.ventureIds.length > 0;

      return `<a href="${escapeHtml(safePath)}?as_of=${bandAsOf}" class="strata-band" data-profile="${escapeHtml(primaryProfile)}" data-band-tier="${Math.min(5, Math.max(1, Math.ceil((heightPx - 40) / 16)))}" data-ym="${ym}" data-slug="${b.slugs[0]}" data-asof="${bandAsOf}" data-dimmed="${dimmed}" data-count="${b.count}"${isCursor ? ' data-cursor="true"' : ''} aria-label="${ym} (${formatMonthYear(ym)}): ${layerText} (${uniqueProfiles.join(', ')})${dimmed ? ' (after as-of date)' : ''}">
        ${hasVenture ? '<span class="band-venture-notch" title="Venture project" aria-hidden="true"></span>' : ''}
        <div class="band-header">
          <span class="band-glyphs" aria-hidden="true">${glyphs}</span>
          <span class="band-ym">${ym}</span>
        </div>
        <div class="band-count">${layerText}</div>
        ${dimmed ? '<div class="band-label-future">(future)</div>' : ''}
      </a>`;
    })
    .join('\n      ');

  const textListHtml = buildStrataTextListHtml(data);
  const todayIso = new Date().toISOString().slice(0, 10);
  const defaultInputValue = asOfInfo && asOfInfo.valid ? asOfInfo.raw.slice(0, 10) : todayIso;

  const html = `<section class="strata-section" aria-labelledby="strata-heading">
    <div class="strata-header">
      <div>
        <h2 id="strata-heading" class="pub-m-0">Strata timeline</h2>
        <span class="pub-muted">Pick a month to see this site as it was then. Gaps show time between projects.</span>
      </div>
      <form method="GET" action="${escapeHtml(safePath)}" class="pub-row">
        <label for="as-of-input">As of:</label>
        <input id="as-of-input" name="as_of" type="date" value="${escapeHtml(defaultInputValue)}" class="ask-input pub-input-auto" />
        <button type="submit" class="btn btn-secondary">Apply Date</button>
      </form>
    </div>
    ${asOfBanner}
    <div class="strata-layers-container">
      <div class="strata-layers" role="region" aria-label="Chronological strata layers">
        ${asOfInfo && asOfInfo.valid ? `<div class="as-of-cursor" id="strata-cursor" role="slider" aria-label="As of date cursor" aria-valuetext="${escapeHtml(asOfInfo.raw.slice(0, 10))}" tabindex="0"><span class="as-of-cursor-handle" title="Viewing as of ${escapeHtml(asOfInfo.raw.slice(0, 7))}">Viewing as of ${formatMonthYear(asOfInfo.raw)} (${escapeHtml(asOfInfo.raw.slice(0, 7))})</span></div>` : ''}
        ${bandsHtml}
      </div>
    </div>
    <div class="strata-legend" role="list" aria-label="Strata encoding legend">
      <span class="strata-legend-item" role="listitem"><span class="glyph-case-study" aria-hidden="true">■</span> Case study</span>
      <span class="strata-legend-item" role="listitem"><span class="glyph-decision-record" aria-hidden="true">◆</span> Decision record</span>
      <span class="strata-legend-item" role="listitem"><span class="glyph-design-project" aria-hidden="true">▲</span> Design project</span>
      <span class="strata-legend-item" role="listitem"><span class="band-venture-notch band-venture-notch-inline" aria-hidden="true"></span> Venture notch</span>
      <span class="strata-legend-hint">Keyboard: Left/Right arrows move between months, PageUp/PageDown by year, Enter opens month.</span>
    </div>
    <details class="pub-mt-md">
      <summary class="pub-muted">Timeline as a list</summary>
      <ul class="pub-mt-md">
        ${textListHtml}
      </ul>
    </details>${STRATA_TIMELINE_SCRIPT}
  </section>`;

  return { html, visibleSlugs };
}
