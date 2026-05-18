import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Filter, Sparkles } from 'lucide-react';
import { RootState, resetFilters } from '../store';
import { useQuestionFeed, useQuestionMetadata } from '../hooks/useScrollLoader';
import { QuestionCard } from '../components/QuestionCard';
import { FeedFilterBar } from '../components/FeedFilterBar';
import { SettingsSidebar } from '../components/SettingsSidebar';

export const HomeLearnContent: React.FC = () => {
  const filters = useSelector((state: RootState) => state.app.filters);
  const dispatch = useDispatch();

  const meta = useQuestionMetadata();
  const feed = useQuestionFeed(filters, { pageSize: 20 });
  const [settingsOpen, setSettingsOpen] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) feed.loadMore();
      },
      { threshold: 0, rootMargin: '600px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [feed.loadMore]);

  const showSkeleton = feed.loading && feed.questions.length === 0;
  const showEmpty = !feed.loading && feed.questions.length === 0;

  return (
    <section className="relative">
      <FeedFilterBar
        meta={meta}
        filteredCount={feed.filteredCount}
        totalCount={feed.totalCount}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="pt-4 pb-32 space-y-4">
        {showSkeleton && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-3xl border border-gray-800 bg-surface-2 overflow-hidden animate-pulse">
                <div className="h-[3px] bg-gray-700" />
                <div className="p-5 space-y-3">
                  <div className="flex gap-2">
                    <div className="h-5 w-16 rounded-full bg-surface-3" />
                    <div className="h-5 w-24 rounded-full bg-surface-3" />
                    <div className="h-5 w-14 rounded-full bg-surface-3" />
                  </div>
                  <div className="h-4 w-11/12 bg-surface-3 rounded" />
                  <div className="h-4 w-9/12 bg-surface-3 rounded" />
                  <div className="space-y-2 pt-2">
                    <div className="h-11 bg-surface-3 rounded-2xl" />
                    <div className="h-11 bg-surface-3 rounded-2xl" />
                    <div className="h-11 bg-surface-3 rounded-2xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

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
            <div key={`${q.id}-${idx}`} data-question-card="true">
              <QuestionCard question={q} index={idx} />
            </div>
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

      <SettingsSidebar isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </section>
  );
};
