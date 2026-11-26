/**
 * fit-text.js - Universal Accessible Text Scaling & Fallback Engine (Schema v2.0)
 * Standardized across the 7 Canonical Educational Game Templates:
 * mole-audio-2choice, fill-blank, memory-card-matching, categorize,
 * finish-line-race, subway-correct-lane, fishing-correct-answer
 *
 * Requirements:
 * 1. Reduce font-size down to the active profile's minPx only (>= 16px).
 * 2. If it still overflows: switch .choices to single column (.choices--single-col).
 * 3. If it still overflows: allow internal scrolling (overflow-y: auto), NEVER clip with ellipsis.
 * 4. Logs structured warning { qid, type: "text-overflow" } into manifest/event.
 * 5. Supports in-memory Accessibility Controls (text-size, contrast, motion).
 */

(function (global) {
  'use strict';

  // Global overflow audit log
  global.__GAME_OVERFLOW_LOG__ = global.__GAME_OVERFLOW_LOG__ || [];

  /**
   * Reads the active profile's min choice and prompt sizes from CSS variables.
   */
  function getProfileMinSizes() {
    const computed = window.getComputedStyle(document.documentElement);
    const choiceMin = parseFloat(computed.getPropertyValue('--font-choice-min')) || 16;
    const promptMin = parseFloat(computed.getPropertyValue('--font-prompt-min')) || 20;
    const textScale = parseFloat(computed.getPropertyValue('--text-scale')) || 1;
    return {
      choiceMin: Math.max(16, choiceMin * textScale),
      promptMin: Math.max(18, promptMin * textScale),
      textScale: textScale
    };
  }

  /**
   * Scales text down to minPx. If still overflowing, triggers column collapse and scroll fallback.
   * Never clips or ellipsizes text.
   *
   * @param {HTMLElement} el
   * @param {Object} [options]
   */
  function fitText(el, options = {}) {
    if (!el || !(el instanceof HTMLElement)) return;

    const profileMins = getProfileMinSizes();
    const isPrompt = el.classList.contains('prompt') || el.hasAttribute('data-fit-prompt');
    const minPx = options.minPx || (isPrompt ? profileMins.promptMin : profileMins.choiceMin);
    const maxPx = options.maxPx || (minPx * 1.4);

    // Baseline safe wrap rules
    el.style.overflowWrap = 'break-word';
    el.style.wordBreak = 'normal';
    el.style.whiteSpace = 'normal';
    el.style.hyphens = 'none';

    // Start testing at maxPx
    let currentSize = Math.max(minPx, maxPx);
    el.style.fontSize = currentSize + 'px';

    // Step 1: Decrement down to profile's minPx only
    while (currentSize > minPx) {
      const isHeightOverflow = el.scrollHeight > el.clientHeight + 1;
      const isWidthOverflow = el.scrollWidth > el.clientWidth + 1;
      if (!isHeightOverflow && !isWidthOverflow) {
        break;
      }
      currentSize -= 1;
      el.style.fontSize = currentSize + 'px';
    }

    // Step 2: If still overflowing at minPx, check container and collapse columns
    const stillOverflowing = el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2;
    if (stillOverflowing) {
      const choicesContainer = el.closest('.choices');
      if (choicesContainer && !choicesContainer.classList.contains('choices--single-col')) {
        choicesContainer.classList.add('choices--single-col');
        // Re-check after column collapse
        if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) {
          return;
        }
      }

      // Step 3: If still overflowing after single-col collapse, enable internal scrolling
      const choiceParent = el.closest('.choice, .prompt-card, .game-card');
      if (choiceParent) {
        choiceParent.style.minHeight = 'auto';
        choiceParent.style.height = 'auto';
      }
      el.style.overflowY = 'auto';
      el.style.maxHeight = '240px';

      // Step 4: Record structured warning in manifest audit log
      const qId = el.getAttribute('data-qid') || el.closest('[data-qid]')?.getAttribute('data-qid') || 'unknown';
      const warningEntry = {
        qid: qId,
        type: 'text-overflow',
        element: el.className,
        fontSize: currentSize + 'px',
        minPx: minPx + 'px',
        timestamp: new Date().toISOString()
      };
      global.__GAME_OVERFLOW_LOG__.push(warningEntry);

      if (typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('game:text-overflow', { detail: warningEntry }));
      }
      console.warn('[fitText] Accessible overflow accommodated (switched to scroll):', warningEntry);
    }
  }

  /**
   * Fits all choice texts, word bank buttons, and prompts across the document.
   * @param {Document|HTMLElement} [root=document]
   */
  function fitAllChoices(root = document) {
    if (!root || !root.querySelectorAll) return;

    const profileMins = getProfileMinSizes();

    // 1. Prompts
    const prompts = root.querySelectorAll('.prompt, #prompt-text, #math-question-display, #q, [data-fit-prompt]');
    prompts.forEach(p => fitText(p, { minPx: profileMins.promptMin, maxPx: profileMins.promptMin * 1.35 }));

    // 2. Choices and Word Bank text
    const choices = root.querySelectorAll('.choice__text, .choice-text, .word-bank .choice, [data-fit-text]');
    choices.forEach(c => fitText(c, { minPx: profileMins.choiceMin, maxPx: profileMins.choiceMin * 1.35 }));

    // 3. Choice Images - fallback check
    const images = root.querySelectorAll('.choice__img');
    images.forEach(img => {
      if (!img.getAttribute('alt')) {
        img.setAttribute('alt', 'รูปภาพประกอบตัวเลือก');
      }
      img.onerror = function () {
        this.style.display = 'none';
        const fallback = document.createElement('span');
        fallback.className = 'choice__img-fallback';
        fallback.setAttribute('aria-hidden', 'true');
        fallback.innerText = '🖼️';
        if (this.parentNode && !this.parentNode.querySelector('.choice__img-fallback')) {
          this.parentNode.insertBefore(fallback, this);
        }
      };
    });
  }

  /**
   * Initializes In-Memory Accessibility Controls toolbar.
   */
  function initA11yControls() {
    const bar = document.querySelector('.a11y-bar');
    if (!bar) return;

    // Text Size Selector
    const sizeBtns = bar.querySelectorAll('[data-a11y-size]');
    sizeBtns.forEach(btn => {
      btn.onclick = () => {
        const size = btn.getAttribute('data-a11y-size');
        document.documentElement.setAttribute('data-text-size', size);
        sizeBtns.forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        setTimeout(fitAllChoices, 40);
      };
    });

    // Contrast Toggle
    const contrastBtn = bar.querySelector('[data-a11y-contrast]');
    if (contrastBtn) {
      contrastBtn.onclick = () => {
        const current = document.documentElement.getAttribute('data-contrast');
        const next = current === 'high' ? 'normal' : 'high';
        document.documentElement.setAttribute('data-contrast', next);
        contrastBtn.setAttribute('aria-pressed', next === 'high' ? 'true' : 'false');
      };
    }

    // Motion Toggle
    const motionBtn = bar.querySelector('[data-a11y-motion]');
    if (motionBtn) {
      motionBtn.onclick = () => {
        const current = document.documentElement.getAttribute('data-motion');
        const next = current === 'reduced' ? 'normal' : 'reduced';
        document.documentElement.setAttribute('data-motion', next);
        motionBtn.setAttribute('aria-pressed', next === 'reduced' ? 'true' : 'false');
      };
    }
  }

  // Export to global scope
  global.fitText = fitText;
  global.fitAllChoices = fitAllChoices;
  global.initA11yControls = initA11yControls;

  // Auto-run on load and resize
  function onReady() {
    initA11yControls();
    fitAllChoices();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }

  window.addEventListener('resize', () => {
    clearTimeout(window.__fitTextResizeTimer);
    window.__fitTextResizeTimer = setTimeout(fitAllChoices, 100);
  });
})(typeof window !== 'undefined' ? window : this);
