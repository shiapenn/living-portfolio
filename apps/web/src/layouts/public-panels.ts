import { escapeHtml, parseAsOfDate } from '../lib/html.js';
import type { AskEntryContext, PublicFrameContext } from '../lib/public-frame-context.js';
import { renderVerticalStrataRailHtml } from '../components/strata-timeline-rail.js';
import { renderPublicTimeBanner } from '../components/feedback.js';
import { formatMonthYear } from '../strings.js';

const ICON_CLOCK =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

const ICON_ASK =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';

const ICON_MENU =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>';

const ICON_RSS =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg>';

export { ICON_CLOCK, ICON_ASK, ICON_MENU, ICON_RSS };

export function extractEntryScopeSlug(activePath: string): string | null {
  const m = /^\/(?:work|writing|build)\/([^/?#]+)/.exec(activePath);
  return m ? decodeURIComponent(m[1]) : null;
}

export function renderTimeBannerHtml(
  frameCtx?: PublicFrameContext,
  activePath: string = '/'
): string {
  const asOfInfo = frameCtx?.strataTimelineData?.asOfInfo ?? parseAsOfDate(frameCtx?.asOfParam);
  if (!asOfInfo || !asOfInfo.valid) return '';
  const safePath = (frameCtx?.currentPath || activePath || '/').split('?')[0] || '/';
  return renderPublicTimeBanner(formatMonthYear(asOfInfo.raw), safePath);
}

export function renderTimeRailPanelHtml(
  frameCtx?: PublicFrameContext,
  activePath: string = '/'
): string {
  const currentPath = frameCtx?.currentPath || activePath || '/';
  const asOfInfo = frameCtx?.strataTimelineData?.asOfInfo ?? parseAsOfDate(frameCtx?.asOfParam);
  const isHistorical = Boolean(asOfInfo && asOfInfo.valid);
  const bodyHtml = renderVerticalStrataRailHtml(frameCtx?.strataTimelineData, currentPath);
  const dotHtml = isHistorical ? '<span class="pub-strip-dot" aria-hidden="true"></span>' : '';

  return `<aside id="pub-time-rail" data-c="Panel" data-panel="timeline" data-open="false" data-asof-active="${isHistorical ? 'true' : 'false'}" class="pub-side-panel pub-time-rail" aria-label="Time rail">
    <div class="pub-side-panel-top pub-time-rail-top">
      <button type="button" id="pub-timeline-trigger" class="pub-icon-btn pub-panel-toggle" aria-label="Toggle time rail" aria-expanded="false" aria-controls="pub-time-rail-content" title="Time rail">${ICON_CLOCK}${dotHtml}</button>
      <h2 class="pub-side-panel-title">Time rail</h2>
    </div>
    <div id="pub-time-rail-content" class="pub-side-panel-body" hidden>
      ${bodyHtml}
    </div>
  </aside>`;
}

export function renderAskPanelHtml(
  activePath: string,
  frameCtx?: PublicFrameContext,
  askEntryContext?: AskEntryContext
): string {
  const effectiveEntry = askEntryContext ?? frameCtx?.askEntryContext;
  const scopeSlug = effectiveEntry?.slug ?? extractEntryScopeSlug(activePath);
  const isEntryPage = Boolean(scopeSlug);
  const scopeAttr = scopeSlug ? ` data-scope-slug="${escapeHtml(scopeSlug)}"` : '';
  const asOfInfo = frameCtx?.strataTimelineData?.asOfInfo ?? parseAsOfDate(frameCtx?.asOfParam);
  const isHistorical = Boolean(asOfInfo && asOfInfo.valid);
  const asOfDisplay = isHistorical && asOfInfo ? formatMonthYear(asOfInfo.raw) : 'Today';

  const scopeControlHtml = isEntryPage
    ? `<div class="pub-ask-scope" role="group" aria-label="Question scope" data-ask-scope="entry">
        <button type="button" id="pub-ask-scope-entry" class="pub-ask-scope-btn" data-scope-value="entry" aria-pressed="true">This entry</button>
        <button type="button" id="pub-ask-scope-all" class="pub-ask-scope-btn" data-scope-value="everything" aria-pressed="false">Everything</button>
      </div>`
    : '';

  const facets = effectiveEntry?.facets ?? [];
  const facetsHtml =
    facets.length > 0
      ? `<div id="pub-ask-facets" class="pub-ask-facets-section">
        <span class="pub-panel-label">Narrow to (optional)</span>
        <div class="pub-ask-facets-list" role="group" aria-label="Narrow to facets">
          ${facets
            .map(
              (f) =>
                `<button type="button" class="pub-facet-chip" aria-pressed="false" data-facet-key="${escapeHtml(f.key)}" data-facet-value="${escapeHtml(f.value)}">${escapeHtml(f.key)}: ${escapeHtml(f.value)}</button>`
            )
            .join('\n          ')}
        </div>
      </div>`
      : '';

  const defaultPlaceholder = isEntryPage ? 'Ask about this entry...' : 'Ask about my work...';

  return `<aside id="pub-ask-panel" data-c="Panel" data-panel="ask" data-open="false" class="pub-side-panel pub-ask-panel" aria-label="Conversation panel"${scopeAttr} data-active-scope="${isEntryPage ? 'entry' : 'everything'}">
    <div class="pub-side-panel-top pub-ask-panel-top">
      <h2 class="pub-side-panel-title">Ask</h2>
      <button type="button" id="pub-ask-trigger" class="pub-icon-btn pub-panel-toggle" aria-label="Toggle conversation panel" aria-expanded="false" aria-controls="pub-ask-panel-content" title="Ask">${ICON_ASK}</button>
    </div>
    <div id="pub-ask-panel-content" class="pub-side-panel-body pub-stack-md" hidden>
      ${scopeControlHtml}
      <div class="pub-ask-asof-row">
        <div class="pub-ask-asof-meta">
          <span class="pub-panel-label">As of</span>
          <span id="pub-ask-date-badge" class="pub-ask-asof-value">${escapeHtml(asOfDisplay)}</span>
        </div>
        <button type="button" id="pub-ask-change-date" class="pub-text-btn">Change</button>
      </div>
      ${facetsHtml}
      <form id="pub-ask-panel-form" action="/" method="get" class="pub-stack-sm">
        <input type="hidden" name="ask" value="1" />
        <label for="pub-ask-panel-q" class="pub-panel-label">Your question</label>
        <textarea id="pub-ask-panel-q" name="q" rows="3" class="pub-textarea pub-ask-textarea" placeholder="${escapeHtml(defaultPlaceholder)}" required></textarea>
        <button type="submit" class="btn btn-primary pub-btn-full" id="pub-ask-panel-submit"><span class="pub-btn-label">Ask</span></button>
      </form>
      <div id="pub-ask-panel-live" class="pub-ask-answer pub-stack-sm" role="region" aria-label="Answer" aria-live="polite" data-answer-state="idle">
        <div id="pub-ask-answer-body" class="pub-ask-answer-body">
          <p class="pub-ask-answer-placeholder pub-m-0">Answers come from published entries and cite their sources.</p>
        </div>
      </div>
    </div>
  </aside>`;
}

export function renderMenuSheetHtml(activePath: string): string {
  const destinations = [
    { href: '/about', label: 'About' },
    { href: '/work', label: 'Work' },
    { href: '/writing', label: 'Writing' },
    { href: '/build', label: 'Build' },
    { href: '/book', label: 'Book' },
  ];
  const linksHtml = destinations
    .map(
      (item) =>
        `<a href="${item.href}" class="pub-menu-sheet-link"${
          activePath === item.href || (item.href !== '/' && activePath.startsWith(item.href)) ? ' aria-current="page"' : ''
        }>${item.label}</a>`
    )
    .join('\n        ');
  return `<div id="pub-menu-sheet" data-c="MenuSheet" class="pub-menu-sheet" hidden>
    <div class="pub-menu-sheet-scrim" data-menu-close="true"></div>
    <div class="pub-menu-sheet-panel" role="dialog" aria-modal="true" aria-label="Site navigation">
      <div class="pub-menu-sheet-section" data-menu-section="timeline">
        <button type="button" id="pub-menu-timeline-btn" class="pub-menu-sheet-action" aria-controls="pub-time-rail">${ICON_CLOCK}<span>Time rail</span></button>
      </div>
      <nav aria-label="Mobile navigation" class="pub-menu-sheet-nav" data-menu-section="tabs">
        ${linksHtml}
      </nav>
      <div class="pub-menu-sheet-section" data-menu-section="ask">
        <button type="button" id="pub-menu-ask-btn" class="pub-menu-sheet-action" aria-controls="pub-ask-panel">${ICON_ASK}<span>Ask</span></button>
      </div>
    </div>
  </div>`;
}

export const PUBLIC_SHELL_INTERACTION_SCRIPT = `
(function() {
  var frame = document.getElementById('pub-frame');
  var siteHeader = document.querySelector('.pub-header');
  var mainEl = document.getElementById('main-content');
  var timeRail = document.getElementById('pub-time-rail');
  var timeContent = document.getElementById('pub-time-rail-content');
  var askPanel = document.getElementById('pub-ask-panel');
  var askContent = document.getElementById('pub-ask-panel-content');
  var scrim = document.getElementById('pub-panel-scrim');
  var timeTrigger = document.getElementById('pub-timeline-trigger');
  var askTrigger = document.getElementById('pub-ask-trigger');
  var menuBtn = document.getElementById('pub-menu-btn');
  var menuSheet = document.getElementById('pub-menu-sheet');
  var menuTimelineBtn = document.getElementById('pub-menu-timeline-btn');
  var menuAskBtn = document.getElementById('pub-menu-ask-btn');
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
  var SPINNER_SVG = '<svg class="pub-btn-spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>';

  var state = { timeline: false, ask: false, menu: false };
  var openStack = [];
  var panelOpeners = { timeline: null, ask: null };
  var menuOpener = null;

  function isOverlayViewport() { return window.innerWidth < 1024; }
  function isSinglePushViewport() { return window.innerWidth >= 1024 && window.innerWidth < 1280; }

  function getFocusable(root) {
    if (!root) return [];
    return Array.prototype.slice.call(root.querySelectorAll(FOCUSABLE)).filter(function(el) {
      return !el.hasAttribute('hidden') && el.offsetParent !== null;
    });
  }

  function pushStack(which) {
    openStack = openStack.filter(function(k) { return k !== which; });
    openStack.push(which);
  }
  function removeStack(which) {
    openStack = openStack.filter(function(k) { return k !== which; });
  }

  function syncHeaderScroll() {
    if (!siteHeader) return;
    if (window.scrollY > 0) siteHeader.setAttribute('data-scrolled', 'true');
    else siteHeader.removeAttribute('data-scrolled');
  }
  syncHeaderScroll();
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });

  function captureReadingAnchor() {
    if (isOverlayViewport() || !mainEl) return null;
    var headerBottom = siteHeader ? siteHeader.getBoundingClientRect().bottom : 0;
    var candidates = mainEl.querySelectorAll('h1, h2, h3, p, li, section, article, figure');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      var rect = el.getBoundingClientRect();
      if (rect.height > 0 && rect.bottom > headerBottom + 4 && rect.top >= headerBottom - 40) {
        return { el: el, top: rect.top };
      }
    }
    return null;
  }

  function restoreReadingAnchor(anchor) {
    if (!anchor || !anchor.el || isOverlayViewport()) return;
    function compensate() {
      var afterTop = anchor.el.getBoundingClientRect().top;
      var delta = afterTop - anchor.top;
      if (Math.abs(delta) > 0.5) {
        window.scrollBy(0, delta);
      }
    }
    if (frame) { void frame.offsetHeight; }
    compensate();
    window.requestAnimationFrame(compensate);
    setTimeout(compensate, 180);
  }

  function syncOverlayAttrs() {
    var overlay = isOverlayViewport();
    if (timeRail) {
      if (overlay && state.timeline) {
        timeRail.setAttribute('role', 'dialog');
        timeRail.setAttribute('aria-modal', 'true');
      } else {
        timeRail.removeAttribute('role');
        timeRail.removeAttribute('aria-modal');
      }
    }
    if (askPanel) {
      if (overlay && state.ask) {
        askPanel.setAttribute('role', 'dialog');
        askPanel.setAttribute('aria-modal', 'true');
      } else {
        askPanel.removeAttribute('role');
        askPanel.removeAttribute('aria-modal');
      }
    }
    var lockScroll = overlay && (state.timeline || state.ask || state.menu);
    document.documentElement.classList.toggle('pub-scroll-lock', lockScroll);
  }

  function scrollSelectedStrataIntoView() {
    if (!timeContent || !state.timeline) return;
    var viewing = timeContent.querySelector('[data-viewing="true"]');
    if (viewing && typeof viewing.scrollIntoView === 'function') {
      try { viewing.scrollIntoView({ block: 'nearest' }); } catch (_) {}
    }
  }

  function syncUI() {
    if (isSinglePushViewport() && state.timeline && state.ask) {
      var oldest = openStack[0] === 'ask' ? 'ask' : 'timeline';
      state[oldest] = false;
      removeStack(oldest);
    }
    if (frame) {
      frame.setAttribute('data-timeline-open', state.timeline ? 'true' : 'false');
      frame.setAttribute('data-ask-open', state.ask ? 'true' : 'false');
    }
    if (timeRail) {
      timeRail.setAttribute('data-open', state.timeline ? 'true' : 'false');
      if (timeContent) {
        if (state.timeline) timeContent.removeAttribute('hidden');
        else timeContent.setAttribute('hidden', '');
      }
    }
    if (askPanel) {
      askPanel.setAttribute('data-open', state.ask ? 'true' : 'false');
      if (askContent) {
        if (state.ask) askContent.removeAttribute('hidden');
        else askContent.setAttribute('hidden', '');
      }
    }
    if (timeTrigger) timeTrigger.setAttribute('aria-expanded', state.timeline ? 'true' : 'false');
    if (askTrigger) askTrigger.setAttribute('aria-expanded', state.ask ? 'true' : 'false');
    if (scrim) {
      var showScrim = isOverlayViewport() && (state.timeline || state.ask);
      if (showScrim) scrim.removeAttribute('hidden');
      else scrim.setAttribute('hidden', '');
    }
    if (menuSheet && menuBtn) {
      if (state.menu) menuSheet.removeAttribute('hidden');
      else menuSheet.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', state.menu ? 'true' : 'false');
    }
    syncOverlayAttrs();
  }

  function openPanel(which, trigger) {
    var anchor = captureReadingAnchor();
    panelOpeners[which] = trigger || document.activeElement;
    state.menu = false;
    if (isSinglePushViewport() || isOverlayViewport()) {
      var other = which === 'timeline' ? 'ask' : 'timeline';
      state[other] = false;
      removeStack(other);
    }
    state[which] = true;
    pushStack(which);
    syncUI();
    restoreReadingAnchor(anchor);
    if (which === 'timeline') scrollSelectedStrataIntoView();
    var targetPanel = which === 'timeline' ? timeRail : askPanel;
    if (isOverlayViewport() && targetPanel) {
      var focusables = getFocusable(targetPanel);
      if (focusables.length) focusables[0].focus();
    }
  }

  function closePanel(which, restoreFocus) {
    var anchor = captureReadingAnchor();
    state[which] = false;
    removeStack(which);
    syncUI();
    restoreReadingAnchor(anchor);
    if (restoreFocus) {
      var fallback = isOverlayViewport() ? menuBtn : (which === 'timeline' ? timeTrigger : askTrigger);
      var opener = panelOpeners[which];
      var target = (opener && opener.offsetParent !== null) ? opener : fallback;
      if (target && typeof target.focus === 'function') target.focus();
      panelOpeners[which] = null;
    }
  }

  function togglePanel(which, trigger) {
    if (state[which]) closePanel(which, true);
    else openPanel(which, trigger);
  }

  function openMenu() {
    menuOpener = menuBtn;
    state.timeline = false;
    state.ask = false;
    openStack = [];
    state.menu = true;
    syncUI();
    var focusables = getFocusable(menuSheet);
    if (focusables.length) focusables[0].focus();
  }

  function closeMenu(restoreFocus) {
    state.menu = false;
    syncUI();
    if (restoreFocus && menuOpener && typeof menuOpener.focus === 'function') menuOpener.focus();
    menuOpener = null;
  }

  if (timeTrigger) {
    timeTrigger.addEventListener('click', function(e) {
      e.preventDefault();
      togglePanel('timeline', timeTrigger);
    });
  }
  if (askTrigger) {
    askTrigger.addEventListener('click', function(e) {
      e.preventDefault();
      togglePanel('ask', askTrigger);
    });
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function() {
      if (state.menu) closeMenu(true);
      else openMenu();
    });
  }
  if (menuTimelineBtn) {
    menuTimelineBtn.addEventListener('click', function() {
      openPanel('timeline', menuBtn);
    });
  }
  if (menuAskBtn) {
    menuAskBtn.addEventListener('click', function() {
      openPanel('ask', menuBtn);
    });
  }
  if (scrim) {
    scrim.addEventListener('click', function() {
      if (openStack.length > 0) closePanel(openStack[openStack.length - 1], true);
      else if (state.ask) closePanel('ask', true);
      else if (state.timeline) closePanel('timeline', true);
    });
  }
  document.querySelectorAll('[data-menu-close]').forEach(function(el) {
    el.addEventListener('click', function() { closeMenu(true); });
  });

  // Vertical strata keyboard navigation (V99: Up/Down, Home=Now, End=oldest, Enter applies)
  if (timeRail) {
    var strataLinks = Array.prototype.slice.call(timeRail.querySelectorAll('[data-strata-focusable="true"]'));
    strataLinks.forEach(function(link, idx) {
      link.addEventListener('keydown', function(e) {
        var targetIdx = -1;
        if (e.key === 'ArrowDown') targetIdx = Math.min(strataLinks.length - 1, idx + 1);
        else if (e.key === 'ArrowUp') targetIdx = Math.max(0, idx - 1);
        else if (e.key === 'Home') targetIdx = 0;
        else if (e.key === 'End') targetIdx = strataLinks.length - 1;
        else if (e.key === 'Enter') {
          e.preventDefault();
          link.click();
          return;
        }
        if (targetIdx !== -1 && targetIdx !== idx) {
          e.preventDefault();
          strataLinks[targetIdx].focus();
        }
      });
    });
  }

  // Ask panel interactions (V100): scope toggle, Change -> Time rail, facet chips, busy submit, serif answer + Sources
  var askChangeDateBtn = document.getElementById('pub-ask-change-date');
  if (askChangeDateBtn) {
    askChangeDateBtn.addEventListener('click', function() {
      openPanel('timeline', askChangeDateBtn);
    });
  }

  var askScopeBtns = askPanel ? Array.prototype.slice.call(askPanel.querySelectorAll('.pub-ask-scope-btn')) : [];
  var askFacetsSection = document.getElementById('pub-ask-facets');
  var askInput = document.getElementById('pub-ask-panel-q');
  askScopeBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var val = btn.getAttribute('data-scope-value') || 'everything';
      if (askPanel) askPanel.setAttribute('data-active-scope', val);
      askScopeBtns.forEach(function(b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      if (askInput) {
        askInput.setAttribute('placeholder', val === 'entry' ? 'Ask about this entry...' : 'Ask about my work...');
      }
      if (askFacetsSection) {
        if (val === 'everything') askFacetsSection.setAttribute('hidden', '');
        else askFacetsSection.removeAttribute('hidden');
      }
    });
  });

  var facetChips = askPanel ? Array.prototype.slice.call(askPanel.querySelectorAll('.pub-facet-chip')) : [];
  facetChips.forEach(function(chip) {
    chip.addEventListener('click', function() {
      var pressed = chip.getAttribute('aria-pressed') === 'true';
      chip.setAttribute('aria-pressed', pressed ? 'false' : 'true');
    });
  });

  var askForm = document.getElementById('pub-ask-panel-form');
  var askSubmit = document.getElementById('pub-ask-panel-submit');
  var askLive = document.getElementById('pub-ask-panel-live');
  var askAnswerBody = document.getElementById('pub-ask-answer-body');
  if (askForm && askInput && askAnswerBody) {
    askForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      var q = askInput.value.trim();
      if (!q) return;
      if (askSubmit && askSubmit.getAttribute('aria-busy') === 'true') return;
      if (askSubmit) {
        askSubmit.setAttribute('aria-busy', 'true');
        askSubmit.innerHTML = SPINNER_SVG + '<span class="pub-btn-label">Ask</span>';
      }
      try {
        var activeScope = askPanel ? askPanel.getAttribute('data-active-scope') : 'everything';
        var scopeSlug = activeScope === 'entry' && askPanel ? askPanel.getAttribute('data-scope-slug') : null;
        var asOfRaw = (new URLSearchParams(window.location.search)).get('as_of') || undefined;
        var asOfDate = asOfRaw && asOfRaw.indexOf('T') !== -1 ? asOfRaw : (asOfRaw ? asOfRaw + 'T23:59:59Z' : undefined);
        var selectedFacets = {};
        if (activeScope === 'entry') {
          facetChips.forEach(function(chip) {
            if (chip.getAttribute('aria-pressed') === 'true') {
              var k = chip.getAttribute('data-facet-key');
              var v = chip.getAttribute('data-facet-value');
              if (k && v) {
                if (selectedFacets[k]) {
                  selectedFacets[k] = Array.isArray(selectedFacets[k]) ? selectedFacets[k].concat(v) : [selectedFacets[k], v];
                } else {
                  selectedFacets[k] = v;
                }
              }
            }
          });
        }
        var payload = {
          query: q,
          scope_entry_slug: scopeSlug || undefined,
          as_of_date: asOfDate,
          facets: selectedFacets,
        };
        var res = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        var data = await res.json().catch(function() { return {}; });
        askAnswerBody.innerHTML = '';
        var citations = Array.isArray(data.citations) ? data.citations : [];
        var isNoAnswer = !res.ok || data.tier === 'abstention' || data.tier === 'handoff' || data.tier === 'disabled' || data.tier === 'no_evidence' || (citations.length === 0 && !data.answer);
        if (askLive) askLive.setAttribute('data-answer-state', isNoAnswer ? 'no-answer' : 'answered');

        var p = document.createElement('p');
        p.className = 'pub-ask-answer-prose pub-m-0';
        p.textContent = data.answer || data.message || "I don't have enough grounded evidence in the published entries to answer that directly.";
        askAnswerBody.appendChild(p);

        var disclosure = data.provider_disclosure || data.aiDisclosure || '';
        if (disclosure) {
          var discEl = document.createElement('p');
          discEl.className = 'pub-ask-disclosure pub-m-0';
          discEl.textContent = disclosure;
          askAnswerBody.appendChild(discEl);
        }

        if (citations.length > 0) {
          var sourcesWrap = document.createElement('div');
          sourcesWrap.className = 'pub-ask-sources-wrap';
          var sourcesLabel = document.createElement('span');
          sourcesLabel.className = 'pub-panel-label pub-ask-sources-label';
          sourcesLabel.textContent = 'Sources';
          sourcesWrap.appendChild(sourcesLabel);

          var ul = document.createElement('ul');
          ul.className = 'pub-ask-sources';
          citations.forEach(function(cit) {
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.className = 'pub-ask-source-link';
            a.setAttribute('href', cit.href || ('/work/' + encodeURIComponent(cit.slug || '')));
            var dateStr = cit.date || cit.published_at || '';
            a.textContent = dateStr ? ((cit.title || cit.slug || 'Source') + ' · ' + dateStr) : (cit.title || cit.slug || 'Source');
            li.appendChild(a);
            ul.appendChild(li);
          });
          sourcesWrap.appendChild(ul);
          askAnswerBody.appendChild(sourcesWrap);
        } else if (isNoAnswer) {
          var bookLink = document.createElement('a');
          bookLink.className = 'btn pub-ask-book-btn';
          bookLink.setAttribute('href', data.bookingUrl || ('/book?q=' + encodeURIComponent(q)));
          bookLink.textContent = 'Book a conversation';
          askAnswerBody.appendChild(bookLink);
        }
      } catch (_) {
        if (askLive) askLive.setAttribute('data-answer-state', 'no-answer');
        askAnswerBody.innerHTML = '';
        var errP = document.createElement('p');
        errP.className = 'pub-ask-answer-prose pub-m-0';
        errP.textContent = 'Could not reach the answer service right now. You can try again or book a conversation.';
        askAnswerBody.appendChild(errP);
        var fallbackBook = document.createElement('a');
        fallbackBook.className = 'btn pub-ask-book-btn';
        fallbackBook.setAttribute('href', '/book');
        fallbackBook.textContent = 'Book a conversation';
        askAnswerBody.appendChild(fallbackBook);
      } finally {
        if (askSubmit) {
          askSubmit.removeAttribute('aria-busy');
          askSubmit.innerHTML = '<span class="pub-btn-label">Ask</span>';
        }
      }
    });
  }

  // Esc LIFO (V101) + Overlay Tab focus trap
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      if (state.menu) { e.preventDefault(); closeMenu(true); return; }
      if (openStack.length > 0) {
        e.preventDefault();
        var topPanel = openStack[openStack.length - 1];
        closePanel(topPanel, true);
        return;
      }
    }
    if (e.key === 'Tab') {
      var activeOverlay = state.menu ? menuSheet : (isOverlayViewport() ? (state.ask ? askPanel : (state.timeline ? timeRail : null)) : null);
      if (!activeOverlay) return;
      var focusables = getFocusable(activeOverlay);
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  window.addEventListener('resize', syncUI);

  // Sync URL params (?timeline=1, ?ask=1, ?q=...) without initial transition flash
  try {
    var params = new URLSearchParams(window.location.search);
    var qParam = params.get('q');
    if (qParam && askInput) {
      askInput.value = qParam;
    }
    if (params.get('timeline') === '1') {
      state.timeline = true;
      pushStack('timeline');
    }
    if (params.get('ask') === '1') {
      if (isSinglePushViewport() || isOverlayViewport()) {
        state.timeline = false;
        removeStack('timeline');
      }
      state.ask = true;
      pushStack('ask');
    }
    syncUI();
    if (state.timeline) scrollSelectedStrataIntoView();
  } catch (_) {}

  window.requestAnimationFrame(function() {
    if (frame) frame.setAttribute('data-frame-ready', 'true');
  });
})();
`;
