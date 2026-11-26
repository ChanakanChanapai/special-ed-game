/**
 * fit-text.js - Universal Text Auto-Fit Engine (Schema v2.0)
 * Centralized script shared across all 7 educational game templates:
 * speedy-lane, hook-catch, wave-play, step-run, logic-match, memory-pair, little-writer
 *
 * Rules:
 * 1. Starts at 24px, decrements by 1px until scrollHeight <= clientHeight
 *    and scrollWidth <= clientWidth, or until reaching minPx (16px).
 * 2. If at 16px it still overflows, expands element/button height instead of truncating.
 * 3. Never truncates text or adds ellipsis (...).
 * 4. Runs on initial load, question transitions, and resize/orientationchange.
 */

(function (global) {
  'use strict';

  /**
   * Adjusts font-size of an element between maxPx down to minPx.
   * Expands height dynamically if content still overflows at minPx.
   * @param {HTMLElement} el
   * @param {Object} [options]
   */
  function fitText(el, options = {}) {
    if (!el || !(el instanceof HTMLElement)) return;

    const minPx = options.minPx || 16;
    const maxPx = options.maxPx || 24;

    // Apply baseline CSS wrapping rules
    el.style.overflowWrap = 'anywhere';
    el.style.wordBreak = 'normal';
    el.style.hyphens = 'none';

    // Start testing from maxPx
    let size = maxPx;
    el.style.fontSize = size + 'px';

    // Decrement font size 1px at a time until text fits or minPx reached
    while (size > minPx) {
      const isHeightOverflow = el.scrollHeight > el.clientHeight + 1;
      const isWidthOverflow = el.scrollWidth > el.clientWidth + 1;
      if (!isHeightOverflow && !isWidthOverflow) {
        break;
      }
      size -= 1;
      el.style.fontSize = size + 'px';
    }

    // If at minPx height still overflows, expand element/container height to prevent clipping
    if (el.scrollHeight > el.clientHeight + 1) {
      el.style.height = 'auto';
      el.style.minHeight = el.scrollHeight + 'px';

      const parentContainer = el.closest(
        '.choice, .choice-btn, .option-btn, .item-card, .btn-zone, .cat-item, .cat-cabinet'
      );
      if (parentContainer) {
        parentContainer.style.height = 'auto';
        parentContainer.style.minHeight = Math.max(56, el.scrollHeight + 24) + 'px';
      }
    }
  }

  /**
   * Scans and fits all choice texts and question prompts in the DOM.
   * @param {Document|HTMLElement} [root=document]
   */
  function fitAllChoices(root = document) {
    if (!root || !root.querySelectorAll) return;

    // 1. All choice texts (min 16px, max 24px)
    const choices = root.querySelectorAll('.choice-text, [data-fit-text]');
    choices.forEach(el => fitText(el, { minPx: 16, maxPx: 24 }));

    // 2. All question prompts (min 20px, max 28px)
    const prompts = root.querySelectorAll(
      '.question-prompt, #prompt-text, #math-question-display, #q, [data-fit-prompt]'
    );
    prompts.forEach(p => fitText(p, { minPx: 20, maxPx: 28 }));

    // 3. Fill-in-the-blank slot matching question font size
    const blanks = root.querySelectorAll('.blank-slot, #blank-slot');
    blanks.forEach(b => {
      b.style.fontSize = 'clamp(20px, 2.5vw + 8px, 28px)';
      b.style.minHeight = '48px';
    });
  }

  // Auto-run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => fitAllChoices());
  } else {
    setTimeout(() => fitAllChoices(), 60);
  }

  // Auto-run on window resize & orientation change (debounced)
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => fitAllChoices(), 100);
  });
  window.addEventListener('orientationchange', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => fitAllChoices(), 100);
  });

  // Export to global scope
  global.fitText = fitText;
  global.fitAllChoices = fitAllChoices;

})(typeof window !== 'undefined' ? window : this);
