import { escapeHtml } from '../lib/html.js';

const ICON_CLOCK =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

const ICON_ASK =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';

const ICON_MENU =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>';

const ICON_CLOSE =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

const ICON_RSS =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg>';

export { ICON_CLOCK, ICON_ASK, ICON_MENU, ICON_CLOSE, ICON_RSS };

export function extractEntryScopeSlug(activePath: string): string | null {
  const m = /^\/(?:work|writing|build)\/([^/?#]+)/.exec(activePath);
  return m ? decodeURIComponent(m[1]) : null;
}

export function renderTimeRailPanelHtml(): string {
  const todayIso = new Date().toISOString().slice(0, 10);
  return `<aside id="pub-time-rail" data-c="Panel" data-panel="timeline" class="pub-side-panel pub-time-rail" aria-label="Time rail" hidden></aside>
  <template id="pub-time-rail-tpl">
    <div class="pub-side-panel-header">
      <h2 class="pub-side-panel-title">Time rail</h2>
      <button type="button" class="pub-icon-btn" data-panel-close="timeline" aria-label="Close time rail" title="Close time rail">${ICON_CLOSE}</button>
    </div>
    <div class="pub-side-panel-body pub-stack-md">
      <p class="pub-muted pub-m-0">View this portfolio as of a specific date. Defaults to today (Now).</p>
      <form id="pub-time-rail-form" action="/timeline" method="get" class="pub-stack-sm">
        <label for="pub-as-of-input" class="pub-panel-label">As of date</label>
        <input id="pub-as-of-input" name="as_of" type="date" class="pub-input" value="${escapeHtml(todayIso)}" />
        <div class="pub-row">
          <button type="submit" class="btn btn-primary">Apply date</button>
          <a id="pub-return-now" href="/" class="btn">Return to now</a>
        </div>
      </form>
      <div class="pub-stack-sm">
        <a href="/timeline" class="pub-panel-link">Open full timeline &amp; strata list view</a>
      </div>
    </div>
  </template>`;
}

export function renderAskPanelHtml(activePath: string): string {
  const scopeSlug = extractEntryScopeSlug(activePath);
  const scopeLabel = scopeSlug ? 'About this entry' : 'About everything';
  const scopeAttr = scopeSlug ? ` data-scope-slug="${escapeHtml(scopeSlug)}"` : '';
  return `<aside id="pub-ask-panel" data-c="Panel" data-panel="ask" class="pub-side-panel pub-ask-panel" aria-label="Conversation panel"${scopeAttr} hidden></aside>
  <template id="pub-ask-panel-tpl">
    <div class="pub-side-panel-header">
      <h2 class="pub-side-panel-title">Ask</h2>
      <button type="button" class="pub-icon-btn" data-panel-close="ask" aria-label="Close conversation panel" title="Close conversation panel">${ICON_CLOSE}</button>
    </div>
    <div class="pub-side-panel-body pub-stack-md">
      <div class="pub-row">
        <span class="chip" id="pub-ask-scope-badge">${escapeHtml(scopeLabel)}</span>
        <span class="pub-muted" id="pub-ask-date-badge">As of today</span>
      </div>
      <p class="pub-muted pub-m-0">Answers come from published entries and cite them.</p>
      <form id="pub-ask-panel-form" action="/ask" method="get" class="pub-stack-sm">
        <label for="pub-ask-panel-q" class="pub-panel-label">Your question</label>
        <input id="pub-ask-panel-q" name="q" type="text" class="pub-input" placeholder="Ask about this work..." required />
        <button type="submit" class="btn btn-primary" id="pub-ask-panel-submit">Ask</button>
      </form>
      <div id="pub-ask-panel-live" aria-live="polite" class="pub-stack-sm"></div>
      <div class="pub-stack-sm">
        <a href="/ask${scopeSlug ? `?scope=${encodeURIComponent(scopeSlug)}` : ''}" class="pub-panel-link">Open full Ask page</a>
      </div>
    </div>
  </template>`;
}

export function renderMenuSheetHtml(activePath: string): string {
  const destinations = [
    { href: '/about', label: 'About' },
    { href: '/work', label: 'Work' },
    { href: '/writing', label: 'Writing' },
    { href: '/build', label: 'Build' },
    { href: '/book', label: 'Book' },
    { href: '/rss.xml', label: 'RSS' },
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
      <div class="pub-side-panel-header">
        <span class="pub-side-panel-title">Menu</span>
        <button type="button" class="pub-icon-btn" data-menu-close="true" aria-label="Close navigation menu" title="Close menu">${ICON_CLOSE}</button>
      </div>
      <nav aria-label="Mobile navigation" class="pub-menu-sheet-nav">
        ${linksHtml}
      </nav>
    </div>
  </div>`;
}

export const PUBLIC_SHELL_INTERACTION_SCRIPT = `
(function() {
  var frame = document.getElementById('pub-frame');
  var timeRail = document.getElementById('pub-time-rail');
  var askPanel = document.getElementById('pub-ask-panel');
  var scrim = document.getElementById('pub-panel-scrim');
  var timeTrigger = document.getElementById('pub-timeline-trigger');
  var askTrigger = document.getElementById('pub-ask-trigger');
  var menuBtn = document.getElementById('pub-menu-btn');
  var menuSheet = document.getElementById('pub-menu-sheet');
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  var state = { timeline: false, ask: false, menu: false };
  var hydrated = { timeline: false, ask: false };
  var lastTrigger = null;

  function hydratePanel(which) {
    if (hydrated[which]) return;
    var el = which === 'timeline' ? timeRail : askPanel;
    var tpl = document.getElementById(which === 'timeline' ? 'pub-time-rail-tpl' : 'pub-ask-panel-tpl');
    if (!el || !tpl || !('content' in tpl)) return;
    el.appendChild(tpl.content.cloneNode(true));
    hydrated[which] = true;
    el.querySelectorAll('[data-panel-close]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var w = btn.getAttribute('data-panel-close');
        if (w === 'timeline' || w === 'ask') closePanel(w, true);
      });
    });
    try {
      var params = new URLSearchParams(window.location.search);
      var asOfParam = params.get('as_of');
      if (which === 'timeline' && asOfParam) {
        var asOfInput = document.getElementById('pub-as-of-input');
        if (asOfInput) asOfInput.value = asOfParam.slice(0, 10);
      }
      if (which === 'ask') {
        var pathMatch = new RegExp('^/(?:work|writing|build)/([^/?#]+)').exec(window.location.pathname);
        var scopeBadge = document.getElementById('pub-ask-scope-badge');
        if (pathMatch && askPanel) {
          var slug = decodeURIComponent(pathMatch[1]);
          askPanel.setAttribute('data-scope-slug', slug);
          if (scopeBadge) scopeBadge.textContent = 'About this entry';
        }
        var askDateBadge = document.getElementById('pub-ask-date-badge');
        if (asOfParam && askDateBadge) askDateBadge.textContent = 'As of ' + asOfParam.slice(0, 10);
        var askForm = document.getElementById('pub-ask-panel-form');
        var askInput = document.getElementById('pub-ask-panel-q');
        var askLive = document.getElementById('pub-ask-panel-live');
        if (askForm && askInput && askLive) {
          askForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            var q = askInput.value.trim();
            if (!q) return;
            askLive.textContent = 'Searching records...';
            try {
              var scopeSlug = askPanel ? askPanel.getAttribute('data-scope-slug') : null;
              var asOfVal = (new URLSearchParams(window.location.search)).get('as_of') || undefined;
              var res = await fetch('/api/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: q, scope_slug: scopeSlug || undefined, as_of: asOfVal }),
              });
              var data = await res.json().catch(function() { return {}; });
              askLive.textContent = data.answer || data.message || (res.ok ? 'Answer ready.' : 'Could not answer right now.');
            } catch (_) {
              askLive.textContent = 'Network error. Try the full Ask page.';
            }
          });
        }
      }
    } catch (_) {}
  }

  function isOverlayViewport() { return window.innerWidth < 1024; }
  function isSinglePushViewport() { return window.innerWidth >= 1024 && window.innerWidth < 1280; }

  function getFocusable(root) {
    if (!root) return [];
    return Array.prototype.slice.call(root.querySelectorAll(FOCUSABLE)).filter(function(el) {
      return !el.hasAttribute('hidden') && el.offsetParent !== null;
    });
  }

  function syncUI() {
    if (frame) {
      frame.setAttribute('data-timeline-open', state.timeline ? 'true' : 'false');
      frame.setAttribute('data-ask-open', state.ask ? 'true' : 'false');
    }
    if (timeRail) {
      if (state.timeline) { hydratePanel('timeline'); timeRail.removeAttribute('hidden'); }
      else timeRail.setAttribute('hidden', '');
    }
    if (askPanel) {
      if (state.ask) { hydratePanel('ask'); askPanel.removeAttribute('hidden'); }
      else askPanel.setAttribute('hidden', '');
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
      var fallback = which === 'timeline' ? timeTrigger : askTrigger;
      var target = lastTrigger || fallback;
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
  if (scrim) {
    scrim.addEventListener('click', function() {
      if (state.ask) closePanel('ask', true);
      else if (state.timeline) closePanel('timeline', true);
    });
  }
  document.querySelectorAll('[data-panel-close]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var which = btn.getAttribute('data-panel-close');
      if (which === 'timeline' || which === 'ask') closePanel(which, true);
    });
  });
  document.querySelectorAll('[data-menu-close]').forEach(function(el) {
    el.addEventListener('click', function() { closeMenu(true); });
  });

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

  // Sync URL params (?timeline=1, ?ask=1) without initial transition flash
  try {
    var params = new URLSearchParams(window.location.search);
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
