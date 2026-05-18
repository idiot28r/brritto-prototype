import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bookmark,
  BookOpen,
  Building2,
  Calendar,
  Clock,
  Layers,
  Sparkles,
  Star,
  X
} from 'lucide-react';
import {
  RootState,
  applyFlow,
  toggleFavoriteFlow,
  FilterFlow,
  QuestionFilters
} from '../store';

interface QuickFlowsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onApplied?: () => void;
}

const filterChips = (filters: Partial<QuestionFilters>) => {
  const chips: { icon: React.ReactNode; label: string }[] = [];
  if (filters.subjects && filters.subjects.length) chips.push({ icon: <BookOpen size={10} />, label: filters.subjects.join(' · ') });
  if (filters.chapters && filters.chapters.length) chips.push({ icon: <Layers size={10} />, label: filters.chapters.join(' · ') });
  if (filters.years && filters.years.length) chips.push({ icon: <Calendar size={10} />, label: filters.years.join(' · ') });
  if (filters.institutions && filters.institutions.length) chips.push({ icon: <Building2 size={10} />, label: filters.institutions.join(' · ') });
  return chips;
};

export const QuickFlowsSheet: React.FC<QuickFlowsSheetProps> = ({ isOpen, onClose, onApplied }) => {
  const recent = useSelector((state: RootState) => state.app.recentFlows);
  const favorites = useSelector((state: RootState) => state.app.favoriteFlows);
  const dispatch = useDispatch();
  const [tab, setTab] = useState<'RECENT' | 'FAVORITES'>('RECENT');

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const list = tab === 'RECENT' ? recent : favorites;
  const favSet = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const handleApply = (flow: FilterFlow) => {
    dispatch(applyFlow(flow));
    onApplied?.();
    onClose();
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm sheet-overlay" onClick={onClose} />
      <div className="fixed left-0 right-0 bottom-0 z-[125] sheet-slide-up">
        <div className="mx-auto max-w-md bg-surface-2 border-t border-gray-800 rounded-t-3xl shadow-2xl flex flex-col" style={{ maxHeight: '78vh' }}>
          <div className="flex items-center justify-center pt-2 pb-1">
            <span className="w-10 h-1 bg-gray-700 rounded-full" />
          </div>
          <div className="px-5 pt-2 pb-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Quick play</p>
              <h3 className="text-lg font-black text-white tracking-tight">Pick a learn-feed flow</h3>
            </div>
            <button onClick={onClose} className="p-2 rounded-full text-text-tertiary hover:text-white hover:bg-surface-3 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="px-5 pb-3">
            <div className="relative grid grid-cols-2 rounded-2xl border border-gray-800 bg-surface-1 p-1">
              <span
                className="absolute top-1 bottom-1 w-[calc(50%-0.25rem)] rounded-xl bg-brand shadow-md shadow-brand/30 transition-transform duration-300 ease-out"
                style={{ transform: tab === 'RECENT' ? 'translateX(0%)' : 'translateX(100%)' }}
              />
              <button
                onClick={() => setTab('RECENT')}
                className={`relative z-10 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-black uppercase tracking-widest transition-colors ${tab === 'RECENT' ? 'text-white' : 'text-text-tertiary hover:text-text-primary'}`}
              >
                <Clock size={13} /> Recent
              </button>
              <button
                onClick={() => setTab('FAVORITES')}
                className={`relative z-10 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-black uppercase tracking-widest transition-colors ${tab === 'FAVORITES' ? 'text-white' : 'text-text-tertiary hover:text-text-primary'}`}
              >
                <Star size={13} /> Favorites
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-6 custom-scrollbar">
            {list.length === 0 ? (
              <div className="py-12 flex flex-col items-center text-center gap-2 text-text-tertiary">
                <Bookmark size={28} />
                <p className="text-xs font-black uppercase tracking-widest">No {tab.toLowerCase()} yet</p>
                <p className="text-[11px] max-w-[260px]">
                  {tab === 'RECENT'
                    ? 'Apply a filter combination from the learn feed and it will show up here.'
                    : 'Star a recent flow to save it for later.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {list.map((flow) => {
                  const chips = filterChips(flow.filters);
                  const isFav = favSet.has(flow.id);
                  return (
                    <div key={flow.id} className="rounded-2xl border border-gray-800 bg-surface-1 hover:border-gray-700 transition-colors">
                      <button onClick={() => handleApply(flow)} className="w-full text-left p-4 flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-2xl bg-brand/10 text-brand flex items-center justify-center flex-shrink-0">
                          <Sparkles size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-black text-white tracking-tight leading-tight truncate">{flow.label}</p>
                          {flow.subtitle && (
                            <p className="text-[10px] font-black uppercase tracking-wider text-text-tertiary mt-0.5 truncate">{flow.subtitle}</p>
                          )}
                          {chips.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {chips.map((c, i) => (
                                <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-3 text-[10px] font-bold text-text-secondary">
                                  {c.icon}
                                  <span className="truncate max-w-[110px]">{c.label}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-brand opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          Open →
                        </span>
                      </button>
                      <div className="flex items-center border-t border-gray-800/60">
                        <button
                          onClick={() => dispatch(toggleFavoriteFlow(flow))}
                          className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors ${isFav ? 'text-status-warning' : 'text-text-tertiary hover:text-text-primary'}`}
                        >
                          <Star size={12} fill={isFav ? 'currentColor' : 'none'} />
                          {isFav ? 'Favorited' : 'Favorite'}
                        </button>
                        <span className="w-px h-5 bg-gray-800" />
                        <button onClick={() => handleApply(flow)} className="flex-1 py-2 text-[10px] font-black uppercase tracking-widest text-brand hover:bg-brand/10 transition-colors">
                          Open in feed
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>,
    document.body
  );
};
