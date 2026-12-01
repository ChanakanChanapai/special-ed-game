import React, { useEffect, useState } from 'react';

interface TooltipState {
  text: string;
  x: number;
  y: number;
  placement: 'top' | 'bottom';
}

/**
 * Global Field Journal Tooltip Layer
 * Intercepts all `data-tooltip` and native `title` attributes across the app
 * (excluding <iframe> elements) and renders a unified warm parchment tooltip
 * anchored right where the mouse cursor is pointing.
 */
export const FieldJournalTooltip: React.FC = () => {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  useEffect(() => {
    let showTimer: number | null = null;
    let activeEl: HTMLElement | null = null;
    let lastPointer = { x: 0, y: 0, hasPointer: false };

    const clearTimer = () => {
      if (showTimer !== null) {
        window.clearTimeout(showTimer);
        showTimer = null;
      }
    };

    const hideTooltip = () => {
      clearTimer();
      activeEl = null;
      setTooltip(null);
    };

    const computeCoords = (el: HTMLElement) => {
      if (lastPointer.hasPointer) {
        const clampedX = Math.max(120, Math.min(window.innerWidth - 120, lastPointer.x));
        const showBelow = lastPointer.y < 64;
        const posY = showBelow ? lastPointer.y + 20 : lastPointer.y - 14;
        return {
          x: clampedX,
          y: posY,
          placement: (showBelow ? 'bottom' : 'top') as 'top' | 'bottom',
        };
      }

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const clampedX = Math.max(120, Math.min(window.innerWidth - 120, centerX));
      const showBelow = rect.top < 56;
      const posY = showBelow ? rect.bottom + 10 : rect.top - 10;
      return {
        x: clampedX,
        y: posY,
        placement: (showBelow ? 'bottom' : 'top') as 'top' | 'bottom',
      };
    };

    const showForElement = (el: HTMLElement) => {
      const nativeTitle = el.getAttribute('title');
      if (nativeTitle && nativeTitle.trim().length > 0) {
        el.setAttribute('data-tooltip', nativeTitle);
        el.removeAttribute('title');
      }

      const text = el.getAttribute('data-tooltip')?.trim();
      if (!text) return;

      activeEl = el;
      clearTimer();

      showTimer = window.setTimeout(() => {
        if (!activeEl || !document.body.contains(activeEl)) return;
        const coords = computeCoords(activeEl);
        setTooltip({
          text,
          ...coords,
        });
      }, 100);
    };

    const handlePointerMove = (e: PointerEvent) => {
      lastPointer = { x: e.clientX, y: e.clientY, hasPointer: true };
      if (activeEl) {
        const coords = computeCoords(activeEl);
        setTooltip((prev) => (prev ? { ...prev, ...coords } : prev));
      }
    };

    const handlePointerOver = (e: PointerEvent) => {
      lastPointer = { x: e.clientX, y: e.clientY, hasPointer: true };
      const target = e.target as HTMLElement | null;
      if (!target || typeof target.closest !== 'function') return;

      const candidate = target.closest('[data-tooltip], [title]') as HTMLElement | null;
      if (!candidate || candidate.tagName === 'IFRAME' || candidate.tagName === 'SVG') {
        if (activeEl) hideTooltip();
        return;
      }

      if (candidate !== activeEl) {
        showForElement(candidate);
      }
    };

    const handlePointerOut = (e: PointerEvent) => {
      if (!activeEl) return;
      const related = e.relatedTarget as HTMLElement | null;
      if (!related || !activeEl.contains(related)) {
        hideTooltip();
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      lastPointer.hasPointer = false;
      const target = e.target as HTMLElement | null;
      if (!target || typeof target.closest !== 'function') return;
      const candidate = target.closest('[data-tooltip], [title]') as HTMLElement | null;
      if (candidate && candidate.tagName !== 'IFRAME') {
        showForElement(candidate);
      }
    };

    document.addEventListener('pointermove', handlePointerMove, true);
    document.addEventListener('pointerover', handlePointerOver, true);
    document.addEventListener('pointerout', handlePointerOut, true);
    document.addEventListener('pointerdown', hideTooltip, true);
    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('focusout', hideTooltip, true);
    window.addEventListener('scroll', hideTooltip, true);
    window.addEventListener('blur', hideTooltip);

    return () => {
      clearTimer();
      document.removeEventListener('pointermove', handlePointerMove, true);
      document.removeEventListener('pointerover', handlePointerOver, true);
      document.removeEventListener('pointerout', handlePointerOut, true);
      document.removeEventListener('pointerdown', hideTooltip, true);
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('focusout', hideTooltip, true);
      window.removeEventListener('scroll', hideTooltip, true);
      window.removeEventListener('blur', hideTooltip);
    };
  }, []);

  if (!tooltip) return null;

  const isTop = tooltip.placement === 'top';

  return (
    <div
      role="tooltip"
      className="fixed z-[9999] pointer-events-none select-none animate-in fade-in zoom-in-95 duration-150"
      style={{
        left: `${tooltip.x}px`,
        top: `${tooltip.y}px`,
        transform: isTop ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
      }}
    >
      <div className="relative px-3 py-1.5 bg-[#FAF3E2] border-2 border-[#5E4225] rounded-xl shadow-[0_2.5px_0_#5E4225,0_8px_18px_rgba(30,18,9,0.28)] text-xs font-extrabold text-[#3A2618] whitespace-nowrap max-w-[min(320px,90vw)] truncate">
        {tooltip.text}
        <span
          className={`absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-[#FAF3E2] border-[#5E4225] rotate-45 ${
            isTop
              ? '-bottom-[6px] border-r-2 border-b-2'
              : '-top-[6px] border-l-2 border-t-2'
          }`}
        />
      </div>
    </div>
  );
};
