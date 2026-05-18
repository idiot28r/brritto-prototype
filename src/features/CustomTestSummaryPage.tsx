import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  Edit3,
  GraduationCap,
  Layers,
  Loader2,
  Play,
  Sparkles,
  Star,
  Tag,
  Timer
} from 'lucide-react';
import { RootState, TestConfig, toggleFavoriteTest } from '../store';
import { chapterKey, parseChapterKey, parseTopicKey } from '../utils/keys';
import { useQuestionMetadata } from '../hooks/useScrollLoader';
import { supabase } from '../store/supabase';

interface LocationState {
  config?: TestConfig;
}

export const CustomTestSummaryPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const meta = useQuestionMetadata();
  const favoriteTests = useSelector((state: RootState) => state.app.favoriteTests);

  const state = location.state as LocationState | null;
  const config = state?.config;

  // If the user lands here directly without a config, kick back to the designer.
  if (!config) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/custom-test')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-black tracking-tight">Nothing to review</h2>
        </div>
        <p className="text-text-tertiary text-sm">
          Design a test first. <button className="text-brand underline" onClick={() => navigate('/custom-test')}>Open the designer →</button>
        </p>
      </div>
    );
  }

  // Group selections by subject for the read-only tree.
  const tree = useMemo(() => groupSelections(config, meta.chaptersBySubject), [config, meta.chaptersBySubject]);

  const totalMin = Math.round(config.totalTimeSeconds / 60);
  const matchedFavorite = useMemo(() => findEquivalentFavorite(favoriteTests, config), [favoriteTests, config]);
  const [favBusy, setFavBusy] = useState(false);
  const pool = useTestQuestionPool(config);

  const handleFavorite = () => {
    setFavBusy(true);
    const payload: TestConfig = matchedFavorite
      ? matchedFavorite
      : { ...config, id: `T-${Date.now()}`, label: defaultLabel(tree, config) };
    dispatch(toggleFavoriteTest(payload));
    setTimeout(() => setFavBusy(false), 200);
  };

  const canStart = !pool.loading && pool.count >= config.questionCount && pool.count > 0;

  const handleStart = () => {
    if (!canStart) return;
    navigate('/custom-test/run', { state: { config } });
  };

  return (
    <div className="space-y-5 pb-32">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/custom-test', { state: { config } })} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-widest text-status-warning">Review &amp; start</p>
          <h2 className="text-xl font-black tracking-tight truncate">Your test, ready to go</h2>
        </div>
      </div>

      <section className="rounded-3xl border border-status-warning/30 bg-gradient-to-br from-surface-2 to-status-warning/10 p-5 space-y-3">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-status-warning/20 text-status-warning flex items-center justify-center flex-shrink-0">
            <Timer size={24} />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-status-warning">Preview</p>
            <h3 className="text-lg font-black text-white tracking-tight leading-tight">
              {config.questionCount} questions · {totalMin} min total
            </h3>
            <p className="text-[11px] text-text-secondary mt-0.5">
              {config.difficulty === 'ALL' ? 'Mixed difficulty' : config.difficulty.charAt(0) + config.difficulty.slice(1).toLowerCase() + ' difficulty'}
              {config.shuffleOrder ? ' · Shuffled' : ' · Source order'}
            </p>
          </div>
        </div>

        <PoolBadge pool={pool} required={config.questionCount} />

        <div className="flex gap-2">
          <button
            onClick={handleFavorite}
            disabled={favBusy}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 text-[11px] font-black uppercase tracking-widest transition-colors ${
              matchedFavorite
                ? 'border-status-warning bg-status-warning/15 text-status-warning'
                : 'border-gray-800 bg-surface-1 text-text-secondary hover:border-gray-700 hover:text-white'
            }`}
          >
            <Star size={13} fill={matchedFavorite ? 'currentColor' : 'none'} />
            {matchedFavorite ? 'Favorited' : 'Favorite this test'}
          </button>
          <button
            onClick={() => navigate('/custom-test', { state: { config } })}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-gray-800 bg-surface-1 text-text-secondary hover:border-gray-700 hover:text-white text-[11px] font-black uppercase tracking-widest transition-colors"
          >
            <Edit3 size={13} /> Edit
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-gray-800 bg-surface-2 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen size={14} className="text-brand" />
          <h3 className="text-sm font-black text-white tracking-tight">Content</h3>
          <span className="ml-auto text-[10px] font-black uppercase tracking-widest text-text-tertiary">
            {tree.subjectCount} subjects · {tree.chapterCount} chapters
          </span>
        </div>
        {tree.subjects.length === 0 ? (
          <p className="text-[11px] text-text-tertiary">No specific content picked — using source filters only.</p>
        ) : (
          <SelectionReadout tree={tree} />
        )}
      </section>

      <section className="rounded-3xl border border-gray-800 bg-surface-2 p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-brand" />
          <h3 className="text-sm font-black text-white tracking-tight">Filters</h3>
        </div>
        <SummaryRow icon={<Calendar size={11} className="text-status-success" />} label="Years" values={config.years} />
        <SummaryRow icon={<Building2 size={11} className="text-status-info" />} label="Institutions" values={config.institutions} />
        <SummaryRow icon={<GraduationCap size={11} className="text-status-warning" />} label="Exams" values={config.exams} />
      </section>

      <section className="rounded-3xl border border-gray-800 bg-surface-2 p-4 space-y-1.5">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={14} className="text-brand" />
          <h3 className="text-sm font-black text-white tracking-tight">Settings</h3>
        </div>
        <KvRow k="Difficulty" v={config.difficulty === 'ALL' ? 'Mixed' : config.difficulty.charAt(0) + config.difficulty.slice(1).toLowerCase()} />
        <KvRow k="Total time" v={`${totalMin} min`} />
        <KvRow k="Questions" v={String(config.questionCount)} />
        <KvRow k="Shuffle order" v={config.shuffleOrder ? 'Yes' : 'No'} />
        <KvRow k="Show answers at end" v={config.showAnswersAtEnd ? 'Yes' : 'No'} />
      </section>

      <div className="sticky bottom-24 z-10">
        <button
          onClick={handleStart}
          disabled={!canStart}
          className="w-full px-5 py-4 rounded-2xl bg-brand text-white font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 shadow-2xl shadow-brand/40 active:scale-[0.98] transition-transform disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
        >
          <Play size={16} fill="currentColor" strokeWidth={0} />
          {pool.loading
            ? 'Checking the question pool…'
            : pool.count === 0
            ? 'No questions in pool'
            : pool.count < config.questionCount
            ? `Need ${config.questionCount - pool.count} more questions`
            : 'Start test now'}
        </button>
        {!pool.loading && pool.count < config.questionCount && (
          <p className="text-center text-[11px] text-text-secondary mt-2 leading-relaxed">
            {pool.count === 0
              ? 'No MCQs match this selection. Broaden the content or filters.'
              : `Pool has ${pool.count} MCQs but you asked for ${config.questionCount}. Go back and reduce the count or pick more chapters.`}
          </p>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Pool calculation — counts MCQs that match the test config                  */
/* -------------------------------------------------------------------------- */

interface PoolState {
  count: number;
  loading: boolean;
  capped: boolean;
  error?: string;
}

function useTestQuestionPool(config: TestConfig): PoolState {
  const [state, setState] = useState<PoolState>({ count: 0, loading: true, capped: false });
  const filterKey = JSON.stringify({
    c: config.chapterKeys,
    t: config.topicKeys,
    y: config.years,
    i: config.institutions
  });

  useEffect(() => {
    let active = true;
    const run = async () => {
      setState((s) => ({ ...s, loading: true }));
      const subjects = new Set<string>();
      config.chapterKeys.forEach((k) => subjects.add(k.split('::')[0]));
      config.topicKeys.forEach((k) => subjects.add(k.split('::')[0]));

      let q = supabase
        .from('questions')
        .select('subject, topic')
        .eq('hidden', false)
        .eq('type', 'mcq');
      if (subjects.size > 0) q = q.in('subject', Array.from(subjects));
      if (config.years.length > 0) q = q.in('year', config.years);
      if (config.institutions.length > 0) q = q.in('institution', config.institutions);

      const FETCH_CAP = 1000;
      const { data, error } = await q.limit(FETCH_CAP);
      if (!active) return;

      if (error || !data) {
        setState({ count: 0, loading: false, capped: false, error: error?.message });
        return;
      }

      const wantedChapters = new Set(config.chapterKeys);
      const wantedTopics = new Set(config.topicKeys);
      const hasContent = wantedChapters.size > 0 || wantedTopics.size > 0;

      let matched = 0;
      for (const row of data) {
        if (!hasContent) {
          matched++;
          continue;
        }
        const cKey = `${row.subject}::${row.topic || ''}`;
        if (wantedChapters.has(cKey)) {
          matched++;
          continue;
        }
        let topicHit = false;
        for (const t of wantedTopics) {
          if (t.startsWith(cKey + '::')) {
            topicHit = true;
            break;
          }
        }
        if (topicHit) matched++;
      }
      setState({ count: matched, loading: false, capped: data.length >= FETCH_CAP });
    };
    run();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  return state;
}

interface PoolBadgeProps {
  pool: PoolState;
  required: number;
}

const PoolBadge: React.FC<PoolBadgeProps> = ({ pool, required }) => {
  if (pool.loading) {
    return (
      <div className="rounded-2xl border border-gray-800 bg-surface-1/60 px-3 py-2.5 flex items-center gap-2">
        <Loader2 size={14} className="text-text-tertiary animate-spin" />
        <span className="text-[11px] font-bold text-text-tertiary">Counting questions in your pool…</span>
      </div>
    );
  }

  const enough = pool.count >= required && pool.count > 0;
  const accent = enough ? 'border-status-success/40 bg-status-success/10' : 'border-status-error/40 bg-status-error/10';
  const Icon = enough ? CheckCircle2 : AlertTriangle;
  const iconColor = enough ? 'text-status-success' : 'text-status-error';

  return (
    <div className={`rounded-2xl border ${accent} px-3 py-2.5 flex items-center gap-2`}>
      <Database size={14} className="text-text-tertiary flex-shrink-0" />
      <span className="text-[11px] font-black uppercase tracking-widest text-text-tertiary flex-shrink-0">Pool</span>
      <span className={`text-[12px] font-black ${enough ? 'text-status-success' : 'text-status-error'}`}>
        {pool.capped ? `${pool.count.toLocaleString()}+` : pool.count.toLocaleString()} MCQ{pool.count === 1 ? '' : 's'}
      </span>
      <span className="text-[10px] font-bold text-text-tertiary">/ need {required}</span>
      <Icon size={14} className={`ml-auto flex-shrink-0 ${iconColor}`} />
    </div>
  );
};

interface GroupedTree {
  subjects: SubjectGroup[];
  subjectCount: number;
  chapterCount: number;
}
interface SubjectGroup {
  subject: string;
  whole: boolean;
  chapters: ChapterGroup[];
}
interface ChapterGroup {
  chapter: string;
  whole: boolean;
  topics: string[];
}

function groupSelections(config: TestConfig, chaptersBySubject: Record<string, string[]>): GroupedTree {
  // Compute whole subjects.
  const wholeSubjects = new Set(
    Object.entries(chaptersBySubject)
      .filter(([s, chs]) => chs.length > 0 && chs.every((c) => config.chapterKeys.includes(chapterKey(s, c))))
      .map(([s]) => s)
  );

  // Buckets per subject.
  const bySubject = new Map<string, SubjectGroup>();
  const ensureSubject = (s: string): SubjectGroup => {
    if (!bySubject.has(s)) {
      bySubject.set(s, { subject: s, whole: wholeSubjects.has(s), chapters: [] });
    }
    return bySubject.get(s)!;
  };

  // If whole subject, include all its chapters under it (so the read-out is complete).
  wholeSubjects.forEach((s) => {
    const group = ensureSubject(s);
    (chaptersBySubject[s] || []).forEach((c) => {
      group.chapters.push({ chapter: c, whole: true, topics: [] });
    });
  });

  // Partial chapters (chapter keys whose subject is NOT a whole subject).
  config.chapterKeys.forEach((cKey) => {
    const { subject, chapter } = parseChapterKey(cKey);
    if (wholeSubjects.has(subject)) return; // already counted
    const group = ensureSubject(subject);
    if (!group.chapters.find((cg) => cg.chapter === chapter)) {
      group.chapters.push({ chapter, whole: true, topics: [] });
    }
  });

  // Topics: attach to their chapter, creating chapter entry if missing.
  config.topicKeys.forEach((tKey) => {
    const { subject, chapter, topic } = parseTopicKey(tKey);
    if (wholeSubjects.has(subject)) return; // chapter is implicitly included as whole-of-subject
    const group = ensureSubject(subject);
    let chapterGroup = group.chapters.find((cg) => cg.chapter === chapter);
    if (!chapterGroup) {
      chapterGroup = { chapter, whole: false, topics: [] };
      group.chapters.push(chapterGroup);
    }
    if (!chapterGroup.topics.includes(topic)) chapterGroup.topics.push(topic);
  });

  // Sort + count
  const subjects = Array.from(bySubject.values()).sort((a, b) => a.subject.localeCompare(b.subject));
  subjects.forEach((sg) => sg.chapters.sort((a, b) => a.chapter.localeCompare(b.chapter)));
  const chapterCount = subjects.reduce((n, sg) => n + sg.chapters.length, 0);
  return { subjects, subjectCount: subjects.length, chapterCount };
}

interface SelectionReadoutProps {
  tree: GroupedTree;
}

const SelectionReadout: React.FC<SelectionReadoutProps> = ({ tree }) => {
  // Start collapsed — students manually open subjects they want to inspect.
  const [openSubjects, setOpenSubjects] = useState<Set<string>>(() => new Set());
  const toggle = (s: string) => {
    const next = new Set(openSubjects);
    if (next.has(s)) next.delete(s);
    else next.add(s);
    setOpenSubjects(next);
  };

  return (
    <div className="rounded-2xl border border-gray-800 bg-surface-1 overflow-hidden">
      {tree.subjects.map((sg, idx) => {
        const isOpen = openSubjects.has(sg.subject);
        return (
          <div key={sg.subject} className={idx > 0 ? 'border-t border-gray-800/60' : ''}>
            <button
              onClick={() => toggle(sg.subject)}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-surface-2/40 transition-colors"
            >
              <span className="text-text-tertiary flex-shrink-0">
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </span>
              <span className="text-sm font-black tracking-tight truncate flex-1">{sg.subject}</span>
              {sg.whole ? (
                <span className="text-[10px] font-black uppercase tracking-widest text-brand px-2 py-0.5 rounded-full bg-brand/10">
                  All chapters
                </span>
              ) : (
                <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">
                  {sg.chapters.length} {sg.chapters.length === 1 ? 'chapter' : 'chapters'}
                </span>
              )}
            </button>
            {isOpen && (
              <div className="bg-surface-0/40">
                {sg.chapters.map((cg) => (
                  <div key={cg.chapter} className="px-3 py-2 pl-8 border-t border-gray-800/30 first:border-t-0">
                    <div className="flex items-center gap-2">
                      <Layers size={11} className="text-brand-light flex-shrink-0" />
                      <span className="text-xs font-bold text-text-primary truncate flex-1">{cg.chapter}</span>
                      {cg.topics.length === 0 ? (
                        <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">All topics</span>
                      ) : (
                        <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">
                          {cg.topics.length} {cg.topics.length === 1 ? 'topic' : 'topics'}
                        </span>
                      )}
                    </div>
                    {cg.topics.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1 pl-5">
                        {cg.topics.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indicator-qr/15 text-indicator-qr text-[10px] font-bold"
                          >
                            <Tag size={9} /> {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const KvRow: React.FC<{ k: string; v: string }> = ({ k, v }) => (
  <div className="flex items-center justify-between text-[12px]">
    <span className="text-text-tertiary">{k}</span>
    <span className="font-black text-white">{v}</span>
  </div>
);

const SummaryRow: React.FC<{ icon: React.ReactNode; label: string; values: string[] }> = ({ icon, label, values }) => (
  <div className="flex items-start gap-2">
    <span className="mt-0.5">{icon}</span>
    <span className="text-[11px] font-black uppercase tracking-widest text-text-tertiary w-20 flex-shrink-0 mt-0.5">{label}</span>
    <div className="flex-1 min-w-0">
      {values.length === 0 ? (
        <span className="text-[11px] text-text-tertiary">Any</span>
      ) : (
        <div className="flex flex-wrap gap-1">
          {values.map((v) => (
            <span key={v} className="px-2 py-0.5 rounded-full bg-surface-1 border border-gray-800 text-[10px] font-bold text-text-secondary">
              {v}
            </span>
          ))}
        </div>
      )}
    </div>
  </div>
);

function findEquivalentFavorite(list: TestConfig[], cfg: TestConfig): TestConfig | undefined {
  const cmp = (a: string[], b: string[]) => a.length === b.length && a.every((v) => b.includes(v));
  return list.find(
    (f) =>
      cmp(f.chapterKeys, cfg.chapterKeys) &&
      cmp(f.topicKeys, cfg.topicKeys) &&
      cmp(f.years, cfg.years) &&
      cmp(f.institutions, cfg.institutions) &&
      cmp(f.exams, cfg.exams) &&
      f.difficulty === cfg.difficulty &&
      f.questionCount === cfg.questionCount &&
      f.totalTimeSeconds === cfg.totalTimeSeconds
  );
}

function defaultLabel(tree: GroupedTree, cfg: TestConfig): string {
  if (tree.subjects.length === 0) return `Custom test · ${cfg.questionCount} q`;
  const heads = tree.subjects.slice(0, 2).map((s) => s.subject).join(' + ');
  const more = tree.subjects.length > 2 ? ` +${tree.subjects.length - 2}` : '';
  return `${heads}${more} · ${cfg.questionCount} q`;
}
