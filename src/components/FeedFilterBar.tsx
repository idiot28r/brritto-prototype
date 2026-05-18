import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  BookOpen,
  Layers,
  Tag,
  Calendar,
  GraduationCap,
  Building2,
  ChevronDown,
  RotateCcw,
  Settings as SettingsIcon
} from 'lucide-react';
import { RootState, resetFilters, setFilter, QuestionFilters, FilterMode } from '../store';
import { MultiSelectSheet } from './MultiSelectSheet';
import { QuestionMetadata } from '../hooks/useScrollLoader';

interface FeedFilterBarProps {
  meta: QuestionMetadata;
  filteredCount: number;
  totalCount: number;
  onOpenSettings?: () => void;
}

type FilterKey = keyof QuestionFilters;

interface ChipConfig {
  key: FilterKey;
  label: string;
  icon: React.ReactNode;
  options: string[];
  accent: string;
  emptyHint: string;
}

export const FeedFilterBar: React.FC<FeedFilterBarProps> = ({
  meta,
  filteredCount,
  totalCount,
  onOpenSettings
}) => {
  const filters = useSelector((state: RootState) => state.app.filters);
  const dispatch = useDispatch();
  const [activeChip, setActiveChip] = useState<FilterKey | null>(null);
  const [mode, setMode] = useState<FilterMode>('CHAPTER');
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  // Chapter options narrow to selected subjects when subjects are picked.
  const chapterOptions = useMemo(() => {
    if (filters.subjects.length === 0) return meta.allChapters;
    const merged = new Set<string>();
    filters.subjects.forEach((s) => {
      (meta.chaptersBySubject[s] || []).forEach((c) => merged.add(c));
    });
    return Array.from(merged).sort();
  }, [filters.subjects, meta.allChapters, meta.chaptersBySubject]);

  const chipsByMode: Record<FilterMode, ChipConfig[]> = {
    CHAPTER: [
      {
        key: 'subjects',
        label: 'Subject',
        icon: <BookOpen size={14} />,
        options: meta.subjects,
        accent: 'var(--color-brand)',
        emptyHint: 'No subjects in this question bank yet.'
      },
      {
        key: 'chapters',
        label: 'Chapter',
        icon: <Layers size={14} />,
        options: chapterOptions,
        accent: 'var(--color-brand-light)',
        emptyHint: filters.subjects.length > 0 ? 'No chapters under the selected subject(s).' : 'No chapters available.'
      },
      {
        key: 'topics',
        label: 'Topic',
        icon: <Tag size={14} />,
        options: meta.topics,
        accent: 'var(--color-indicator-qr)',
        emptyHint: 'Sub-topics will appear here once the question schema adds them.'
      }
    ],
    EXAM: [
      {
        key: 'years',
        label: 'Year',
        icon: <Calendar size={14} />,
        options: meta.years,
        accent: 'var(--color-status-success)',
        emptyHint: 'No years in the question bank yet.'
      },
      {
        key: 'exams',
        label: 'Exam',
        icon: <GraduationCap size={14} />,
        options: meta.exams,
        accent: 'var(--color-status-warning)',
        emptyHint: 'Add an exam category column to wire this filter.'
      },
      {
        key: 'institutions',
        label: 'Institution',
        icon: <Building2 size={14} />,
        options: meta.institutions,
        accent: 'var(--color-status-info)',
        emptyHint: 'No institutions in the question bank yet.'
      }
    ]
  };

  const totalSelected = Object.values(filters).reduce((n, arr) => n + arr.length, 0);

  const goToMode = (m: FilterMode) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: m === 'CHAPTER' ? 0 : el.clientWidth, behavior: 'smooth' });
  };

  const handlePagerScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    const next: FilterMode = idx === 0 ? 'CHAPTER' : 'EXAM';
    if (next !== mode) setMode(next);
  };

  // If the user opens a chip on one mode, make sure the visible mode matches.
  useEffect(() => {
    if (!activeChip) return;
    const onChapterMode = chipsByMode.CHAPTER.some((c) => c.key === activeChip);
    if (onChapterMode && mode !== 'CHAPTER') setMode('CHAPTER');
    if (!onChapterMode && mode !== 'EXAM') setMode('EXAM');
  }, [activeChip]);

  const allChips = [...chipsByMode.CHAPTER, ...chipsByMode.EXAM];
  const activeConfig = allChips.find((c) => c.key === activeChip) || null;

  const chipLabel = (cfg: ChipConfig) => {
    const sel = filters[cfg.key];
    if (sel.length === 0) return cfg.label;
    if (sel.length === 1) return sel[0];
    return `${sel[0]} +${sel.length - 1}`;
  };

  return (
    <div
      className="filter-bar sticky z-40 -mx-4 px-4 pt-3 pb-3 bg-surface-0/92 backdrop-blur-xl border-b border-gray-800/60 transition-[top] duration-200"
      style={{ top: 'var(--header-offset, 60px)' }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="relative flex w-2 h-2">
          <span className="absolute inline-flex w-full h-full rounded-full bg-brand opacity-60 animate-ping" />
          <span className="relative inline-flex w-2 h-2 rounded-full bg-brand" />
        </span>
        <span className="text-[10px] font-black uppercase tracking-[0.18em] text-brand">Learn feed</span>
        <span className="text-[10px] font-black uppercase tracking-wider text-text-tertiary truncate">
          {filteredCount.toLocaleString()} / {totalCount.toLocaleString()}
        </span>
        <div className="ml-auto flex items-center gap-1">
          {totalSelected > 0 && (
            <button
              onClick={() => dispatch(resetFilters())}
              className="p-1.5 rounded-lg text-status-warning hover:bg-status-warning/10 transition-colors"
              title="Reset filters"
            >
              <RotateCcw size={14} />
            </button>
          )}
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="p-1.5 rounded-lg text-text-tertiary hover:text-white hover:bg-surface-3 transition-colors"
              title="View settings"
            >
              <SettingsIcon size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Mode segmented tabs */}
      <div className="relative grid grid-cols-2 mb-3 rounded-2xl border border-gray-800/80 bg-surface-2 p-1">
        <span
          className="absolute top-1 bottom-1 w-[calc(50%-0.25rem)] rounded-xl bg-brand shadow-md shadow-brand/30 transition-transform duration-300 ease-out"
          style={{ transform: mode === 'CHAPTER' ? 'translateX(0%)' : 'translateX(100%)' }}
        />
        {(['CHAPTER', 'EXAM'] as const).map((m) => (
          <button
            key={m}
            onClick={() => goToMode(m)}
            className={`relative z-10 py-1.5 text-[11px] font-black uppercase tracking-widest transition-colors ${
              mode === m ? 'text-white' : 'text-text-tertiary hover:text-text-primary'
            }`}
          >
            {m === 'CHAPTER' ? 'Chapterwise' : 'Examwise'}
          </button>
        ))}
      </div>

      {/* Horizontal pager with two snap panels of 3 chips each */}
      <div
        ref={scrollerRef}
        onScroll={handlePagerScroll}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-1 px-1"
      >
        {(['CHAPTER', 'EXAM'] as const).map((m) => (
          <div key={m} className="flex-shrink-0 w-full snap-center pr-2">
            <div className="grid grid-cols-3 gap-2">
              {chipsByMode[m].map((cfg) => {
                const sel = filters[cfg.key];
                const isActive = sel.length > 0;
                return (
                  <button
                    key={cfg.key}
                    onClick={() => setActiveChip(cfg.key)}
                    className={`relative flex items-center gap-1.5 px-2.5 py-2 rounded-2xl border-2 text-[11px] font-bold transition-all min-w-0 ${
                      isActive ? 'text-white' : 'border-gray-800 bg-surface-2 text-text-secondary hover:border-gray-700'
                    }`}
                    style={isActive ? { borderColor: cfg.accent, background: `${cfg.accent}1c` } : undefined}
                  >
                    <span
                      className={`flex-shrink-0 ${isActive ? '' : 'text-text-tertiary'}`}
                      style={isActive ? { color: cfg.accent } : undefined}
                    >
                      {cfg.icon}
                    </span>
                    <span className="truncate flex-1 text-left leading-tight">{chipLabel(cfg)}</span>
                    {isActive ? (
                      <span
                        className="ml-0.5 inline-flex items-center justify-center min-w-[16px] h-[16px] rounded-full text-[9px] font-black px-1 text-white flex-shrink-0"
                        style={{ background: cfg.accent }}
                      >
                        {sel.length}
                      </span>
                    ) : (
                      <ChevronDown size={11} className="text-text-tertiary flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Dot indicator */}
      <div className="flex justify-center gap-1.5 mt-3">
        {(['CHAPTER', 'EXAM'] as const).map((m) => (
          <button
            key={m}
            onClick={() => goToMode(m)}
            aria-label={`Switch to ${m} filters`}
            className={`h-1.5 rounded-full transition-all ${mode === m ? 'w-5 bg-brand' : 'w-1.5 bg-gray-700 hover:bg-gray-600'}`}
          />
        ))}
      </div>

      {activeConfig && (
        <MultiSelectSheet
          title={activeConfig.label}
          isOpen={activeChip !== null}
          onClose={() => setActiveChip(null)}
          options={activeConfig.options}
          selected={filters[activeConfig.key]}
          onToggle={(v) => {
            const current = filters[activeConfig.key];
            const next = current.includes(v) ? current.filter((x) => x !== v) : [...current, v];
            dispatch(setFilter({ key: activeConfig.key, values: next }));
          }}
          onSelectAll={() => dispatch(setFilter({ key: activeConfig.key, values: activeConfig.options }))}
          onClear={() => dispatch(setFilter({ key: activeConfig.key, values: [] }))}
          emptyHint={activeConfig.emptyHint}
          accent={activeConfig.accent}
        />
      )}
    </div>
  );
};
