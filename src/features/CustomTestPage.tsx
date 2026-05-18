import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  ChevronRight,
  GraduationCap,
  Search,
  Timer,
  Trophy,
  Wand2,
  X
} from 'lucide-react';
import { useQuestionMetadata } from '../hooks/useScrollLoader';
import { SelectionTree } from '../components/SelectionTree';
import { TestConfig, TestDifficulty } from '../store';
import { chapterKey, parseChapterKey, parseTopicKey } from '../utils/keys';

const QUESTION_COUNTS = [10, 20, 30, 50];
/** Total time options in seconds */
const TOTAL_TIME_OPTIONS: { label: string; value: number }[] = [
  { label: '5 min', value: 5 * 60 },
  { label: '15 min', value: 15 * 60 },
  { label: '30 min', value: 30 * 60 },
  { label: '60 min', value: 60 * 60 }
];
const DIFFICULTIES: { id: TestDifficulty; label: string; color: string }[] = [
  { id: 'ALL', label: 'Mixed', color: 'text-text-secondary' },
  { id: 'EASY', label: 'Easy', color: 'text-status-success' },
  { id: 'MEDIUM', label: 'Medium', color: 'text-status-warning' },
  { id: 'HARD', label: 'Hard', color: 'text-status-error' }
];

export const CustomTestPage: React.FC = () => {
  const navigate = useNavigate();
  const meta = useQuestionMetadata();

  // Compound keys throughout. selectedChapters items look like "Math::Vector".
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [selectedInstitutions, setSelectedInstitutions] = useState<string[]>([]);
  const [selectedExams, setSelectedExams] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<TestDifficulty>('ALL');
  const [questionCount, setQuestionCount] = useState<number>(20);
  const [totalTimeSeconds, setTotalTimeSeconds] = useState<number>(30 * 60);
  const [shuffleOrder, setShuffleOrder] = useState<boolean>(true);
  const [showAnswersAtEnd, setShowAnswersAtEnd] = useState<boolean>(true);
  const [treeSearch, setTreeSearch] = useState('');

  const filteredChaptersBySubject = useMemo(() => {
    const q = treeSearch.trim().toLowerCase();
    if (!q) return meta.chaptersBySubject;
    const out: Record<string, string[]> = {};
    Object.entries(meta.chaptersBySubject).forEach(([s, chs]) => {
      const matched = chs.filter((c) => c.toLowerCase().includes(q));
      if (s.toLowerCase().includes(q)) out[s] = chs;
      else if (matched.length > 0) out[s] = matched;
    });
    return out;
  }, [meta.chaptersBySubject, treeSearch]);

  const hasContent = selectedChapters.length > 0 || selectedTopics.length > 0;
  const canStart = hasContent || selectedYears.length > 0;
  const totalMin = Math.round(totalTimeSeconds / 60);

  const clearAll = () => {
    setSelectedChapters([]);
    setSelectedTopics([]);
    setSelectedYears([]);
    setSelectedInstitutions([]);
    setSelectedExams([]);
  };

  const handleNext = () => {
    const config: TestConfig = {
      chapterKeys: selectedChapters,
      topicKeys: selectedTopics,
      years: selectedYears,
      institutions: selectedInstitutions,
      exams: selectedExams,
      difficulty,
      questionCount,
      totalTimeSeconds,
      shuffleOrder,
      showAnswersAtEnd
    };
    navigate('/custom-test/summary', { state: { config } });
  };

  const dirty =
    hasContent || selectedYears.length > 0 || selectedInstitutions.length > 0 || selectedExams.length > 0;

  return (
    <div className="space-y-5 pb-32">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-widest text-status-warning flex items-center gap-1.5">
            <Wand2 size={11} /> Custom test
          </p>
          <h2 className="text-xl font-black tracking-tight truncate">Design your test</h2>
        </div>
        {dirty && (
          <button
            onClick={clearAll}
            className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest text-status-warning hover:bg-status-warning/10 transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      <div className="rounded-3xl border border-gray-800 bg-surface-2 p-4 flex items-center gap-3">
        <span className="w-11 h-11 rounded-2xl bg-status-warning/15 text-status-warning flex items-center justify-center flex-shrink-0">
          <Timer size={20} />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Preview</p>
          <h4 className="text-sm font-black text-white tracking-tight">
            {questionCount} questions · {totalMin} min total · {difficulty === 'ALL' ? 'Mixed' : difficulty.charAt(0) + difficulty.slice(1).toLowerCase()}
          </h4>
        </div>
      </div>

      {(selectedChapters.length > 0 || selectedTopics.length > 0) && (
        <SummaryStrip
          chapters={selectedChapters}
          topics={selectedTopics}
          chaptersBySubject={meta.chaptersBySubject}
        />
      )}

      <Section title="Content" hint="Tap a subject to expand. Pick whole subjects or drill down to chapters and topics.">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            value={treeSearch}
            onChange={(e) => setTreeSearch(e.target.value)}
            placeholder="Search subjects or chapters"
            className="w-full pl-9 pr-9 py-2.5 rounded-2xl bg-surface-1 border border-gray-800 text-sm text-text-primary placeholder:text-text-tertiary focus:border-brand outline-none transition-colors"
          />
          {treeSearch && (
            <button
              onClick={() => setTreeSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-surface-3 text-text-tertiary"
            >
              <X size={12} />
            </button>
          )}
        </div>
        <SelectionTree
          chaptersBySubject={filteredChaptersBySubject}
          topicsByChapterKey={meta.topicsByChapterKey}
          selectedChapters={selectedChapters}
          selectedTopics={selectedTopics}
          onChaptersChange={setSelectedChapters}
          onTopicsChange={setSelectedTopics}
        />
      </Section>

      <Section title="Source filters" hint="Optional — narrow by exam metadata">
        <ChipRow
          label="Years"
          icon={<Calendar size={11} />}
          options={meta.years}
          selected={selectedYears}
          accent="var(--color-status-success)"
          onToggle={(v) => toggle(selectedYears, v, setSelectedYears)}
          emptyHint="No years in the bank yet."
        />
        <ChipRow
          label="Institutions"
          icon={<Building2 size={11} />}
          options={meta.institutions}
          selected={selectedInstitutions}
          accent="var(--color-status-info)"
          onToggle={(v) => toggle(selectedInstitutions, v, setSelectedInstitutions)}
          emptyHint="No institutions in the bank yet."
        />
        <ChipRow
          label="Exam types"
          icon={<GraduationCap size={11} />}
          options={meta.exams}
          selected={selectedExams}
          accent="var(--color-status-warning)"
          onToggle={(v) => toggle(selectedExams, v, setSelectedExams)}
          emptyHint="No exam tags wired yet."
        />
      </Section>

      <Section title="Difficulty">
        <div className="grid grid-cols-4 gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              onClick={() => setDifficulty(d.id)}
              className={`rounded-xl border-2 py-2.5 text-[11px] font-black uppercase tracking-widest transition-all ${
                difficulty === d.id ? 'border-brand bg-brand/10 text-white' : `border-gray-800 bg-surface-1 ${d.color} hover:border-gray-700`
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="How many questions">
        <div className="grid grid-cols-4 gap-2">
          {QUESTION_COUNTS.map((n) => (
            <button
              key={n}
              onClick={() => setQuestionCount(n)}
              className={`rounded-xl border-2 py-2.5 text-sm font-black tracking-tight transition-all ${
                questionCount === n ? 'border-brand bg-brand/10 text-white' : 'border-gray-800 bg-surface-1 text-text-secondary hover:border-gray-700'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Total time" hint="Length of the whole test — not per question">
        <div className="grid grid-cols-4 gap-2">
          {TOTAL_TIME_OPTIONS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTotalTimeSeconds(t.value)}
              className={`rounded-xl border-2 py-2.5 text-sm font-black tracking-tight transition-all ${
                totalTimeSeconds === t.value
                  ? 'border-brand bg-brand/10 text-white'
                  : 'border-gray-800 bg-surface-1 text-text-secondary hover:border-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Options">
        <ToggleRow label="Shuffle question order" checked={shuffleOrder} onChange={setShuffleOrder} />
        <ToggleRow label="Show answers + explanations at the end" checked={showAnswersAtEnd} onChange={setShowAnswersAtEnd} />
      </Section>

      <div className="sticky bottom-24 z-10">
        <button
          onClick={handleNext}
          disabled={!canStart}
          className="w-full px-5 py-4 rounded-2xl bg-brand text-white font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 shadow-2xl shadow-brand/40 active:scale-[0.98] transition-transform disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
        >
          Review &amp; start <ChevronRight size={16} />
        </button>
        {canStart && (
          <p className="text-center text-[10px] font-black uppercase tracking-widest text-text-tertiary mt-2 flex items-center justify-center gap-1.5">
            <Trophy size={11} /> {questionCount} questions · {totalMin} min
          </p>
        )}
      </div>
    </div>
  );
};

function toggle<T>(arr: T[], v: T, set: (next: T[]) => void) {
  set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
}

interface SectionProps {
  title: string;
  hint?: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ title, hint, children }) => (
  <section className="rounded-3xl border border-gray-800 bg-surface-2 p-4 space-y-3">
    <div>
      <h3 className="text-sm font-black text-white tracking-tight">{title}</h3>
      {hint && <p className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary mt-0.5">{hint}</p>}
    </div>
    {children}
  </section>
);

interface ChipRowProps {
  label: string;
  icon: React.ReactNode;
  options: string[];
  selected: string[];
  accent: string;
  onToggle: (v: string) => void;
  emptyHint?: string;
}

const ChipRow: React.FC<ChipRowProps> = ({ label, icon, options, selected, accent, onToggle, emptyHint }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between">
      <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary flex items-center gap-1.5">
        <span style={{ color: accent }}>{icon}</span>
        {label}
      </p>
      {selected.length > 0 && <span className="text-[10px] font-black text-text-tertiary">{selected.length} picked</span>}
    </div>
    {options.length === 0 ? (
      <p className="text-[11px] text-text-tertiary py-1">{emptyHint || 'No options available.'}</p>
    ) : (
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const isActive = selected.includes(opt);
          return (
            <button
              key={opt}
              onClick={() => onToggle(opt)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border-2 text-[11px] font-bold transition-all ${
                isActive ? 'text-white' : 'border-gray-800 bg-surface-1 text-text-secondary hover:border-gray-700'
              }`}
              style={isActive ? { borderColor: accent, background: `${accent}22` } : undefined}
            >
              <span className="truncate max-w-[140px]">{opt}</span>
              {isActive && (
                <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center" style={{ background: accent }}>
                  <Check size={9} strokeWidth={3} className="text-white" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    )}
  </div>
);

interface SummaryStripProps {
  chapters: string[]; // compound keys
  topics: string[]; // compound keys
  chaptersBySubject: Record<string, string[]>;
}

const SummaryStrip: React.FC<SummaryStripProps> = ({ chapters, topics, chaptersBySubject }) => {
  // Whole subjects = subjects where every chapter is selected (by compound key).
  const wholeSubjects = Object.entries(chaptersBySubject)
    .filter(([s, chs]) => chs.length > 0 && chs.every((c) => chapters.includes(chapterKey(s, c))))
    .map(([s]) => s);

  const partialChapters = chapters.filter((key) => {
    const { subject } = parseChapterKey(key);
    return !wholeSubjects.includes(subject);
  });

  return (
    <div className="rounded-2xl border border-brand/30 bg-brand/5 p-3 flex flex-wrap gap-1.5 items-center">
      <span className="text-[10px] font-black uppercase tracking-widest text-brand mr-1">In test</span>
      {wholeSubjects.map((s) => (
        <span key={`s-${s}`} className="px-2.5 py-1 rounded-full bg-brand text-white text-[10px] font-black uppercase tracking-wider">
          {s} · all
        </span>
      ))}
      {partialChapters.map((cKey) => {
        const { subject, chapter } = parseChapterKey(cKey);
        return (
          <span key={`c-${cKey}`} className="px-2.5 py-1 rounded-full bg-brand/20 text-brand text-[10px] font-bold inline-flex items-center gap-1">
            <span className="opacity-70">{subject}</span>
            <span className="opacity-40">·</span>
            <span>{chapter}</span>
          </span>
        );
      })}
      {topics.map((tKey) => {
        const { subject, chapter, topic } = parseTopicKey(tKey);
        return (
          <span key={`t-${tKey}`} className="px-2.5 py-1 rounded-full bg-indicator-qr/20 text-indicator-qr text-[10px] font-bold">
            {subject} · {chapter} · {topic}
          </span>
        );
      })}
    </div>
  );
};

interface ToggleRowProps {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, checked, onChange }) => (
  <div className="flex items-center justify-between py-1">
    <span className="text-xs font-bold text-text-primary leading-tight pr-3">{label}</span>
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${checked ? 'bg-brand' : 'bg-surface-3'}`}
      aria-pressed={checked}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  </div>
);
