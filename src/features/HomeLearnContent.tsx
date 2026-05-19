import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Filter, Sparkles, Flag } from 'lucide-react';
import { RootState, resetFilters } from '../store';
import { useQuestionFeed, useQuestionMetadata } from '../hooks/useScrollLoader';
import { useContainerScrollMemory } from '../hooks/useScrollMemory';
import { QuestionCard } from '../components/QuestionCard';
import { FeedFilterBar } from '../components/FeedFilterBar';
import { SettingsSidebar } from '../components/SettingsSidebar';

export const HomeLearnContent: React.FC = () => {
  const filters = useSelector((state: RootState) => state.app.filters);
  const dispatch = useDispatch();

  const meta = useQuestionMetadata();
  const feed = useQuestionFeed(filters, { pageSize: 20 });
  const [settingsOpen, setSettingsOpen] = useState(false);

  // The filter bar sits OUTSIDE the scroll container as a window-sticky element.
  // - Before it docks at the top: container is overflow:hidden so the feed scroll
  //   stays locked and only the homepage (window) scrolls.
  // - Once it docks (top hits the header offset): container becomes overflow:auto
  //   and further scroll engages the feed internally.
  // - Swipes on the filter bar always scroll the window (it's not inside the
  //   scroll container), never the feed.
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const filterStickyRef = useRef<HTMLDivElement | null>(null);

  const [docked, setDocked] = useState(false);
  const [barHeight, setBarHeight] = useState(120);

  // Measure the filter bar so the container can subtract its height.
  useLayoutEffect(() => {
    const el = filterStickyRef.current;
    if (!el) return;
    const measure = () => setBarHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Watch the filter bar's position; flip to docked when it reaches the header.
  useEffect(() => {
    let raf: number | null = null;
    const check = () => {
      raf = null;
      const el = filterStickyRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cssVar = getComputedStyle(document.documentElement).getPropertyValue('--header-offset');
      const offset = parseFloat(cssVar) || 60;
      setDocked(rect.top <= offset + 1);
    };
    const onScroll = () => {
      if (raf !== null) return;
      raf = requestAnimationFrame(check);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    check();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);

  // Restore feed's internal scroll position across navigations.
  // `docked` is the trigger — once the filter bar reaches the top and the
  // container flips to overflow:auto, the saved scrollTop becomes applicable
  // and restoration runs again so the user lands on the same scroll position
  // they left.
  useContainerScrollMemory(containerRef, 'home-feed-container', docked);

  // Infinite scroll observer scoped to the container.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    const root = containerRef.current;
    if (!sentinel || !root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) feed.loadMore();
      },
      { root, threshold: 0, rootMargin: '600px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [feed.loadMore]);

  const showSkeleton = feed.loading && feed.questions.length === 0;
  const showEmpty = !feed.loading && feed.questions.length === 0;

  return (
    <section className="relative">
      <div
        ref={filterStickyRef}
        className="sticky z-30"
        style={{ top: 'var(--header-offset, 60px)', transition: 'top 200ms ease-out' }}
      >
        <FeedFilterBar
          meta={meta}
          filteredCount={feed.filteredCount}
          totalCount={feed.totalCount}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      </div>

      <div
        ref={containerRef}
        className="learn-feed-container no-scrollbar"
        style={{
          height: `calc(100dvh - var(--header-offset, 60px) - ${barHeight}px)`,
          overflowY: docked ? 'auto' : 'hidden',
          overscrollBehaviorY: 'auto',
          transition: 'height 200ms ease-out'
        }}
      >
        <div className="pt-4 pb-32 px-2 space-y-5">
          {showSkeleton && <FeedSkeleton />}

          {showEmpty && (
            <div className="rounded-3xl border border-dashed border-gray-800 bg-surface-2/40 p-10 flex flex-col items-center text-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-brand/10 text-brand flex items-center justify-center">
                <Filter size={28} />
              </div>
              <div>
                <p className="text-sm font-black text-white uppercase tracking-widest">No questions match</p>
                <p className="text-xs text-text-tertiary mt-1">Try widening your filter selection.</p>
              </div>
              <button
                onClick={() => dispatch(resetFilters())}
                className="px-4 py-2 rounded-xl border border-gray-700 text-xs font-black uppercase tracking-widest text-text-secondary hover:text-white hover:border-gray-500 transition-colors"
              >
                Clear filters
              </button>
            </div>
          )}

          {!showSkeleton &&
            feed.questions.map((q, idx) => (
              <React.Fragment key={`${q.id}-${idx}`}>
                <div data-question-card="true">
                  <QuestionCard question={q} index={idx} />
                </div>
                {(idx + 1) % 10 === 0 && idx + 1 < feed.questions.length && (
                  <ProgressDivider count={idx + 1} total={feed.filteredCount} />
                )}
              </React.Fragment>
            ))}

          {!showSkeleton && feed.questions.length > 0 && (
            <div ref={sentinelRef} className="h-12 flex items-center justify-center">
              {feed.isFetchingMore ? (
                <div className="flex items-center gap-2 text-text-tertiary text-xs font-black uppercase tracking-widest">
                  <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                  Loading more
                </div>
              ) : feed.hasMore ? (
                <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Scroll for more</span>
              ) : (
                <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary flex items-center gap-1.5">
                  <Sparkles size={12} className="text-brand" /> You&apos;ve reached the end
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <SettingsSidebar isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </section>
  );
};

interface ProgressDividerProps {
  count: number;
  total: number;
}

const ProgressDivider: React.FC<ProgressDividerProps> = ({ count, total }) => {
  const ratio = total > 0 ? (count / total) * 100 : 0;
  const pctLabel = ratio === 0 ? '0%' : ratio < 1 ? '<1%' : `${Math.round(ratio)}%`;
  return (
    <div className="flex items-center gap-3 px-1 py-1">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent" />
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-2 border border-white/[0.06] text-[10px] font-black uppercase tracking-widest text-text-tertiary">
        <Flag size={10} className="text-brand" />
        {count} of {total.toLocaleString()}
        <span className="text-text-tertiary/60">· {pctLabel}</span>
      </span>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent" />
    </div>
  );
};

const FeedSkeleton: React.FC = () => (
  <div className="space-y-5 px-2">
    {[0, 1, 2].map((i) => {
      const accents = ['#60A5FA', '#34D399', '#FBBF24'];
      return (
        <div
          key={i}
          className="relative rounded-2xl bg-surface-2 border border-gray-800 overflow-hidden animate-pulse"
        >
          <div className="absolute inset-y-0 left-0 w-1.5" style={{ background: accents[i] }} />
          <div className="relative p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="h-7 w-9 rounded bg-surface-3" />
              <div className="flex-1 space-y-2">
                <div className="flex gap-1.5">
                  <div className="h-4 w-16 rounded-full bg-surface-3" />
                  <div className="h-4 w-24 rounded-full bg-surface-3" />
                </div>
                <div className="h-3 w-32 rounded bg-surface-3/60" />
              </div>
            </div>
            <div className="space-y-2 pt-1">
              <div className="h-4 w-11/12 bg-surface-3 rounded" />
              <div className="h-4 w-9/12 bg-surface-3 rounded" />
            </div>
            <div className="space-y-2 pt-2">
              <div className="h-11 bg-surface-3 rounded-2xl" />
              <div className="h-11 bg-surface-3 rounded-2xl" />
              <div className="h-11 bg-surface-3 rounded-2xl" />
            </div>
          </div>
        </div>
      );
    })}
  </div>
);
