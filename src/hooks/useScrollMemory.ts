import { RefObject, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Two module-level memories. Both survive React remounts.
const windowMemory = new Map<string, number>();
const containerMemory = new Map<string, number>();

/**
 * Save and restore window.scrollY per pathname. Mount once at the app shell.
 */
export function useScrollMemory() {
  const { pathname } = useLocation();

  useEffect(() => {
    const saved = windowMemory.get(pathname);
    if (saved !== undefined && saved > 0) {
      // Two rAFs to let layout settle before scrolling.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => window.scrollTo({ top: saved, left: 0, behavior: 'auto' }));
      });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }

    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        windowMemory.set(pathname, window.scrollY);
        rafId = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      windowMemory.set(pathname, window.scrollY);
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [pathname]);
}

/**
 * Save and restore an element's scrollTop, keyed by `key`. Useful for a
 * scroll container nested inside the page that has its own overflow.
 *
 * Restoration runs both immediately and again after a short delay so the
 * value sticks even when content (e.g. an infinite feed) is still streaming
 * into the container at mount time.
 */
export function useContainerScrollMemory(
  ref: RefObject<HTMLElement | null>,
  key: string,
  /**
   * Optional trigger — when this value changes, restoration runs again. Use it
   * when the container only becomes scrollable after a layout decision (e.g. a
   * `docked` flag that toggles overflow from hidden to auto), so the saved
   * scrollTop can take effect once the container is actually scrollable.
   */
  trigger?: unknown
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const restore = () => {
      // Re-read each attempt so the latest saved value wins if the user has
      // scrolled in the meantime.
      const saved = containerMemory.get(key);
      if (saved === undefined || saved <= 0) return;
      el.scrollTop = saved;
    };
    // Try immediately, after first paint, and after content has likely loaded.
    restore();
    requestAnimationFrame(() => {
      requestAnimationFrame(restore);
    });
    const lateRestore = window.setTimeout(restore, 300);

    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        containerMemory.set(key, el.scrollTop);
        rafId = null;
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      // Don't write on cleanup — the element may already be detached and
      // scrollTop would read 0, clobbering the live value the scroll listener
      // already saved.
      el.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(lateRestore);
    };
  }, [ref, key, trigger]);
}

export function clearScrollMemory(pathname?: string) {
  if (pathname) windowMemory.delete(pathname);
  else windowMemory.clear();
}
