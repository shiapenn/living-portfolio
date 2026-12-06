export interface PublicCardOptions {
  title: string;
  bodyHtml: string;
  className?: string;
}

export function renderPublicCard(opts: PublicCardOptions): string {
  const cls = opts.className ? `pub-card ${opts.className}` : 'pub-card';
  return `<article class="${cls}" data-pub="Card"><h3>${opts.title}</h3>${opts.bodyHtml}</article>`;
}

/**
 * Tiny ResizeObserver fit-text utility for the public footer owner signature (WP-19.1c V103).
 * - Progressive enhancement over CSS clamp fallback; zero layout shift.
 * - Uses a dynamic <style id="pub-footer-fit-style"> rule (zero inline style= attributes).
 * - Normal names fit on one line spanning >= 95% of the container width at 320/1280/1920.
 * - Long names (e.g. 40 chars) wrap cleanly to at most 2 lines with zero horizontal overflow.
 */
export const FOOTER_FIT_TEXT_SCRIPT = `
(function() {
  var el = document.querySelector('.pub-footer-monument');
  if (!el) return;

  function setRule(fontSizePx, whiteSpace) {
    var st = document.getElementById('pub-footer-fit-style');
    if (!st) {
      st = document.createElement('style');
      st.id = 'pub-footer-fit-style';
      document.head.appendChild(st);
    }
    st.textContent = fontSizePx
      ? '.pub-footer-monument{font-size:' + fontSizePx + 'px;white-space:' + whiteSpace + ';}'
      : '';
  }

  function fitFooterSignature() {
    var inner = el.querySelector('.pub-footer-monument-text') || el;
    var boxW = el.clientWidth;
    if (!boxW || boxW < 40) return;
    var text = (inner.textContent || '').trim();
    if (!text) return;

    // Measure single-line natural width at 100px reference font size
    setRule(100, 'nowrap');
    var measured = inner.getBoundingClientRect().width;
    if (!measured || measured <= 0) {
      setRule(0, 'normal');
      return;
    }

    var singleLinePx = (boxW / measured) * 100 * 0.985;
    var allowWrap = text.length > 26 || singleLinePx < 22;

    if (!allowWrap) {
      var clampedSingle = Math.max(16, Math.min(240, Math.floor(singleLinePx * 10) / 10));
      setRule(clampedSingle, 'normal');
      var singleLh = parseFloat(getComputedStyle(el).lineHeight) || clampedSingle * 1.05;
      while ((el.scrollWidth > boxW + 1 || Math.round(el.getBoundingClientRect().height / singleLh) > 1) && clampedSingle > 14) {
        clampedSingle = Math.round((clampedSingle - 0.5) * 10) / 10;
        setRule(clampedSingle, 'normal');
        singleLh = parseFloat(getComputedStyle(el).lineHeight) || clampedSingle * 1.05;
      }
      return;
    }

    // Multi-line fit (<= 2 lines, zero horizontal overflow) for long names (e.g. 40 chars)
    var lo = 12;
    var hi = Math.min(180, Math.max(20, Math.floor(singleLinePx * 2.1)));
    var best = lo;
    for (var i = 0; i < 12; i++) {
      var mid = Math.round(((lo + hi) / 2) * 10) / 10;
      setRule(mid, 'normal');
      var lh = parseFloat(getComputedStyle(el).lineHeight) || mid * 1.05;
      var lines = Math.round(el.getBoundingClientRect().height / lh);
      if (lines <= 2 && el.scrollWidth <= boxW + 1) {
        best = mid;
        lo = mid + 0.5;
      } else {
        hi = mid - 0.5;
      }
    }
    setRule(best, 'normal');
  }

  fitFooterSignature();
  if (typeof ResizeObserver !== 'undefined') {
    var ro = new ResizeObserver(function() { fitFooterSignature(); });
    ro.observe(el);
  } else {
    window.addEventListener('resize', fitFooterSignature);
  }
  if (typeof MutationObserver !== 'undefined') {
    var mo = new MutationObserver(function() { fitFooterSignature(); });
    mo.observe(el, { characterData: true, childList: true, subtree: true });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitFooterSignature);
  }
})();
`;
