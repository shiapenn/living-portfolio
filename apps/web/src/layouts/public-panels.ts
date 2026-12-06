import { escapeHtml } from '../lib/html.js';
import type { AskEntryContext, PublicFrameContext } from '../lib/public-frame-context.js';
import { renderVerticalStrataRailHtml } from '../components/strata-timeline.js';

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

export function renderTimeRailPanelHtml(
  frameCtx?: PublicFrameContext,
  activePath: string = '/'
): string {
  const currentPath = frameCtx?.currentPath || activePath || '/';
  const bodyHtml = renderVerticalStrataRailHtml(frameCtx?.strataTimelineData, currentPath);
  return `<aside id="pub-time-rail" data-c="Panel" data-panel="timeline" data-open="false" class="pub-side-panel pub-time-rail" aria-label="Time rail">
    <div class="pub-side-panel-top">
      <button type="button" id="pub-timeline-trigger" class="pub-icon-btn pub-panel-toggle" aria-label="Toggle time rail" aria-expanded="false" aria-controls="pub-time-rail-content" title="Time rail">${ICON_CLOCK}</button>
      <h2 class="pub-side-panel-title">Time rail</h2>
    </div>
    <div id="pub-time-rail-content" class="pub-side-panel-body pub-stack-md" hidden>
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
  const scopeAttr = scopeSlug ? ` data-scope-slug="${escapeHtml(scopeSlug)}"` : '';
  const asOfRaw = frameCtx?.asOfParam;
  const whenText = asOfRaw ? `As of ${asOfRaw.slice(0, 10)}` : 'As of today';

  const whereHtml = effectiveEntry
    ? `<a href="${escapeHtml(effectiveEntry.href)}" id="pub-ask-where-link">${escapeHtml(effectiveEntry.title)}</a>`
    : 'About everything';

  const facets = effectiveEntry?.facets ?? [];
  const whatHtml =
    facets.length > 0
      ? `<div class="pub-ask-context-row pub-ask-what" data-ask-slot="what">
        <span class="pub-ask-meta-label">What</span>
        <div class="pub-row">
          ${facets.map((f) => `<span class="chip"><strong>${escapeHtml(f.key)}:</strong> ${escapeHtml(f.value)}</span>`).join('\n          ')}
        </div>
      </div>`
      : '';

  return `<aside id="pub-ask-panel" data-c="Panel" data-panel="ask" data-open="false" class="pub-side-panel pub-ask-panel" aria-label="Conversation panel"${scopeAttr}>
    <div class="pub-side-panel-top">
      <h2 class="pub-side-panel-title">Ask</h2>
      <button type="button" id="pub-ask-trigger" class="pub-icon-btn pub-panel-toggle" aria-label="Toggle conversation panel" aria-expanded="false" aria-controls="pub-ask-panel-content" title="Ask">${ICON_ASK}</button>
    </div>
    <div id="pub-ask-panel-content" class="pub-side-panel-body pub-stack-md" hidden>
      <div class="pub-ask-context pub-stack-sm">
        <div class="pub-ask-context-row pub-ask-when" data-ask-slot="when">
          <span class="pub-ask-meta-label">When</span>
          <span id="pub-ask-date-badge">${escapeHtml(whenText)}</span>
        </div>
        <div class="pub-ask-context-row pub-ask-where" data-ask-slot="where">
          <span class="pub-ask-meta-label">Where</span>
          <span id="pub-ask-scope-badge">${whereHtml}</span>
        </div>
        ${whatHtml}
      </div>
      <form id="pub-ask-panel-form" action="/" method="get" class="pub-stack-sm">
        <input type="hidden" name="ask" value="1" />
        <label for="pub-ask-panel-q" class="pub-panel-label">Your question</label>
        <textarea id="pub-ask-panel-q" name="q" class="pub-textarea pub-textarea-compact" placeholder="Ask about this work..." required></textarea>
        <button type="submit" class="btn btn-primary" id="pub-ask-panel-submit">Ask</button>
      </form>
      <div id="pub-ask-panel-live" class="pub-ask-answer pub-stack-sm" role="region" aria-label="Answer" aria-live="polite">
        <p id="pub-ask-status" class="pub-ask-answer-status pub-muted pub-m-0">Ready — answers come from published entries and cite them.</p>
        <div id="pub-ask-answer-body" class="pub-ask-answer-body"></div>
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

  var state = { timeline: false, ask: false, menu: false };
  var lastTrigger = null;

  function isOverlayViewport() { return window.innerWidth < 1024; }
  function isSinglePushViewport() { return window.innerWidth >= 1024 && window.innerWidth < 1280; }

  function getFocusable(root) {
    if (!root) return [];
    return Array.prototype.slice.call(root.querySelectorAll(FOCUSABLE)).filter(function(el) {
      return !el.hasAttribute('hidden') && el.offsetParent !== null;
    });
  }

  function syncUI() {
    if (isSinglePushViewport() && state.timeline && state.ask) {
      state.timeline = false;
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
  }

  function openPanel(which, trigger) {
    lastTrigger = trigger || document.activeElement;
    state.menu = false;
    if (isSinglePushViewport() || isOverlayViewport()) {
      if (which === 'timeline') state.ask = false;
      if (which === 'ask') state.timeline = false;
    }
    state[which] = true;
    syncUI();
    var targetPanel = which === 'timeline' ? timeRail : askPanel;
    if (isOverlayViewport() && targetPanel) {
      var focusables = getFocusable(targetPanel);
      if (focusables.length) focusables[0].focus();
    }
  }

  function closePanel(which, restoreFocus) {
    state[which] = false;
    syncUI();
    if (restoreFocus) {
      var fallback = isOverlayViewport() ? menuBtn : (which === 'timeline' ? timeTrigger : askTrigger);
      var target = (lastTrigger && lastTrigger.offsetParent !== null) ? lastTrigger : fallback;
      if (target && typeof target.focus === 'function') target.focus();
      lastTrigger = null;
    }
  }

  function togglePanel(which, trigger) {
    if (state[which]) closePanel(which, true);
    else openPanel(which, trigger);
  }

  function openMenu() {
    lastTrigger = menuBtn;
    state.timeline = false;
    state.ask = false;
    state.menu = true;
    syncUI();
    var focusables = getFocusable(menuSheet);
    if (focusables.length) focusables[0].focus();
  }

  function closeMenu(restoreFocus) {
    state.menu = false;
    syncUI();
    if (restoreFocus && menuBtn && typeof menuBtn.focus === 'function') menuBtn.focus();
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
      if (state.ask) closePanel('ask', true);
      else if (state.timeline) closePanel('timeline', true);
    });
  }
  document.querySelectorAll('[data-menu-close]').forEach(function(el) {
    el.addEventListener('click', function() { closeMenu(true); });
  });

  // Vertical strata timeline keyboard navigation inside Time rail (reusing Home strata semantics)
  if (timeRail) {
    var railBands = Array.prototype.slice.call(timeRail.querySelectorAll('.pub-rail-strata-band'));
    railBands.forEach(function(band, idx) {
      band.addEventListener('keydown', function(e) {
        var targetIdx = -1;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') targetIdx = Math.min(railBands.length - 1, idx + 1);
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') targetIdx = Math.max(0, idx - 1);
        else if (e.key === 'Home') targetIdx = 0;
        else if (e.key === 'End') targetIdx = railBands.length - 1;
        else if (e.key === 'PageUp') targetIdx = Math.max(0, idx - 12);
        else if (e.key === 'PageDown') targetIdx = Math.min(railBands.length - 1, idx + 12);
        else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          band.click();
          return;
        }
        if (targetIdx !== -1 && targetIdx !== idx) {
          e.preventDefault();
          railBands[targetIdx].focus();
        }
      });
    });
  }

  // Ask panel submit handler (with double-submit lockout, provider disclosure, and citations)
  var askForm = document.getElementById('pub-ask-panel-form');
  var askInput = document.getElementById('pub-ask-panel-q');
  var askSubmit = document.getElementById('pub-ask-panel-submit');
  var askStatus = document.getElementById('pub-ask-status');
  var askAnswerBody = document.getElementById('pub-ask-answer-body');
  if (askForm && askInput && askStatus && askAnswerBody) {
    askForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      var q = askInput.value.trim();
      if (!q) return;
      if (askSubmit) askSubmit.setAttribute('disabled', 'disabled');
      askStatus.textContent = 'Searching records...';
      askAnswerBody.textContent = '';
      try {
        var scopeSlug = askPanel ? askPanel.getAttribute('data-scope-slug') : null;
        var asOfVal = (new URLSearchParams(window.location.search)).get('as_of') || undefined;
        var res = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q, scope_slug: scopeSlug || undefined, as_of: asOfVal }),
        });
        var data = await res.json().catch(function() { return {}; });
        if (res.ok) {
          var disclosure = data.provider_disclosure || data.aiDisclosure || '';
          askStatus.textContent = disclosure || (data.status ? ('Status: ' + data.status) : 'Answered from published entries.');
          var p = document.createElement('p');
          p.className = 'pub-m-0';
          p.textContent = data.answer || data.message || 'Answer ready.';
          askAnswerBody.appendChild(p);
          if (Array.isArray(data.citations) && data.citations.length > 0) {
            var ul = document.createElement('ul');
            ul.className = 'pub-mt-sm';
            data.citations.forEach(function(cit) {
              var li = document.createElement('li');
              var a = document.createElement('a');
              a.setAttribute('href', '/work/' + encodeURIComponent(cit.slug || ''));
              a.textContent = cit.title || cit.slug || 'Source';
              li.appendChild(a);
              ul.appendChild(li);
            });
            askAnswerBody.appendChild(ul);
          }
        } else {
          askStatus.textContent = 'Could not answer right now.';
          askAnswerBody.textContent = data.message || 'Please try again.';
        }
      } catch (_) {
        askStatus.textContent = 'Could not reach the answer service.';
        askAnswerBody.textContent = 'Please try again in a moment.';
      } finally {
        if (askSubmit) askSubmit.removeAttribute('disabled');
      }
    });
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      if (state.menu) { e.preventDefault(); closeMenu(true); return; }
      if (state.ask) { e.preventDefault(); closePanel('ask', true); return; }
      if (state.timeline) { e.preventDefault(); closePanel('timeline', true); return; }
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

  // Sync URL params (?timeline=1, ?ask=1, ?q=..., ?as_of=...) without initial transition flash
  try {
    var params = new URLSearchParams(window.location.search);
    var asOfParam = params.get('as_of');
    if (asOfParam) {
      var asOfInput = document.getElementById('pub-as-of-input');
      if (asOfInput) asOfInput.value = asOfParam.slice(0, 10);
      var askDateBadge = document.getElementById('pub-ask-date-badge');
      if (askDateBadge) askDateBadge.textContent = 'As of ' + asOfParam.slice(0, 10);
    }
    var qParam = params.get('q');
    if (qParam && askInput) {
      askInput.value = qParam;
    }
    if (params.get('timeline') === '1') state.timeline = true;
    if (params.get('ask') === '1') {
      if (isSinglePushViewport() || isOverlayViewport()) state.timeline = false;
      state.ask = true;
    }
    syncUI();
  } catch (_) {}

  window.requestAnimationFrame(function() {
    if (frame) frame.setAttribute('data-frame-ready', 'true');
  });
})();
`;
