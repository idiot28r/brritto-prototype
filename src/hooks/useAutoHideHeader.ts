import { useEffect } from 'react';

/**
 * Facebook-style auto-hide header.
 *
 * Updates two CSS variables on <html>:
 *   --header-y         transform target ('0%' visible, '-100%' hidden)
 *   --header-offset    sticky-top reference for elements that sit below
 *                      the header (filter bar, tree section headers). When
 *                      the header is hidden this falls to 0 so the next
 *                      sticky row slides up to the viewport edge.
 *
 * Direction detection has a small dead-band so it doesn't oscillate when
 * the user holds at a single scroll position. We always reveal near the top.
 */
const HEADER_HEIGHT = 60;
const SHOW_BELOW = 40;
const HIDE_AFTER = 80;
const DEADBAND = 5;

export function useAutoHideHeader() {
  useEffect(() => {
    const root = document.documentElement;
    let lastY = window.scrollY;
    let hidden = false;
    let ticking = false;

    const show = () => {
      if (!hidden) return;
      hidden = false;
      root.style.setProperty('--header-y', '0%');
      root.style.setProperty('--header-offset', `${HEADER_HEIGHT}px`);
    };
    const hide = () => {
      if (hidden) return;
      hidden = true;
      root.style.setProperty('--header-y', '-100%');
      root.style.setProperty('--header-offset', '0px');
    };

    // Initial state: visible.
    root.style.setProperty('--header-y', '0%');
    root.style.setProperty('--header-offset', `${HEADER_HEIGHT}px`);

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const dy = y - lastY;
        if (y < SHOW_BELOW) {
          show();
        } else if (dy > DEADBAND && y > HIDE_AFTER) {
          hide();
        } else if (dy < -DEADBAND) {
          show();
        }
        lastY = y;
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
}
