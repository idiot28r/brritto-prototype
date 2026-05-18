import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  PauseCircle,
  PlayCircle,
  Sparkles,
  Trophy,
  X
} from 'lucide-react';
import { supabase } from '../store/supabase';
import { Question } from '../types/question';
import { TestConfig } from '../store';
import { chapterKey, topicKey } from '../utils/keys';
import { renderMath } from '../utils/math';

interface LocationState {
  config?: TestConfig;
}

type Phase = 'LOADING' | 'EMPTY' | 'RUNNING' | 'PAUSED' | 'SUBMITTED';

export const CustomTestRunnerPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const config = state?.config;

  const [phase, setPhase] = useState<Phase>('LOADING');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(config?.totalTimeSeconds ?? 0);
  const [confirmExit, setConfirmExit] = useState<'CANCEL' | 'SUBMIT' | null>(null);
  const startedRef = useRef<number | null>(null);

  // 1. Load questions matching the test config.
  useEffect(() => {
    if (!config) return;
    let active = true;
    const load = async () => {
      try {
        // Subjects derived from the chapter keys (and topic keys if any).
        const subjects = new Set<string>();
        config.chapterKeys.forEach((k) => subjects.add(k.split('::')[0]));
        config.topicKeys.forEach((k) => subjects.add(k.split('::')[0]));

        // Tests currently only support MCQs — SQs are excluded.
        let q = supabase.from('questions').select('*').eq('hidden', false).eq('type', 'mcq');
        if (subjects.size > 0) q = q.in('subject', Array.from(subjects));
        if (config.years.length > 0) q = q.in('year', config.years);
        if (config.institutions.length > 0) q = q.in('institution', config.institutions);

        // Fetch up to a sane upper bound for client-side compound filtering.
        const FETCH_CAP = 500;
        const { data, error } = await q.limit(FETCH_CAP);
        if (error || !data) {
          if (active) {
            setPhase('EMPTY');
          }
          return;
        }

        const wantedChapters = new Set(config.chapterKeys);
        const wantedTopics = new Set(config.topicKeys);
        const hasContent = wantedChapters.size > 0 || wantedTopics.size > 0;

        const matches = (row: Question) => {
          if (!hasContent) return true; // year/institution-only test
          const cKey = chapterKey(String(row.subject), String(row.topic || ''));
          if (wantedChapters.has(cKey)) return true;
          if (wantedTopics.size === 0) return false;
          // Match any topic that belongs to this row's chapter.
          for (const t of wantedTopics) {
            if (t.startsWith(cKey + '::')) return true;
          }
          return false;
        };

        let filtered = data.filter(matches);

        if (config.shuffleOrder) {
          for (let i = filtered.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
          }
        }

        // Limit to the configured count.
        filtered = filtered.slice(0, config.questionCount);

        if (!active) return;
        if (filtered.length === 0) {
          setPhase('EMPTY');
        } else {
          setQuestions(filtered);
          setPhase('RUNNING');
          startedRef.current = Date.now();
        }
      } catch {
        if (active) setPhase('EMPTY');
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [config]);

  // 2. Tick the countdown.
  useEffect(() => {
    if (phase !== 'RUNNING') return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          setPhase('SUBMITTED');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const score = useMemo(() => {
    let correct = 0;
    let answered = 0;
    questions.forEach((q) => {
      if (q.type !== 'mcq') return;
      const a = answers[q.id];
      if (a == null) return;
      answered++;
      if (a === q.answer_index) correct++;
    });
    return { correct, answered, total: questions.length };
  }, [answers, questions]);

  const onPick = (qid: string, optionIdx: number) => {
    if (phase !== 'RUNNING') return;
    setAnswers((a) => ({ ...a, [qid]: optionIdx }));
  };

  const submit = () => {
    setPhase('SUBMITTED');
    setConfirmExit(null);
  };

  const cancel = () => {
    navigate('/custom-test', { state: { config } });
  };

  if (!config) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/custom-test')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-black tracking-tight">No test loaded</h2>
        </div>
        <p className="text-text-tertiary text-sm">
          Design a test first. <button className="text-brand underline" onClick={() => navigate('/custom-test')}>Open the designer →</button>
        </p>
      </div>
    );
  }

  if (phase === 'LOADING') {
    return (
      <div className="py-32 flex flex-col items-center text-center gap-4 text-text-tertiary">
        <Loader2 size={28} className="animate-spin text-brand" />
        <p className="text-xs font-black uppercase tracking-widest">Preparing your test…</p>
      </div>
    );
  }

  if (phase === 'EMPTY') {
    return (
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/custom-test', { state: { config } })} className="p-2 rounded-xl bg-surface-2">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-black tracking-tight">No matching questions</h2>
        </div>
        <div className="rounded-3xl border border-dashed border-status-warning/40 bg-status-warning/5 p-8 text-center space-y-3">
          <AlertTriangle size={32} className="mx-auto text-status-warning" />
          <p className="text-sm text-text-secondary">The current selection didn&apos;t return any questions.</p>
          <button
            onClick={() => navigate('/custom-test', { state: { config } })}
            className="mx-auto px-4 py-2 rounded-xl bg-brand text-white text-xs font-black uppercase tracking-widest"
          >
            Adjust selection
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'SUBMITTED') {
    return (
      <ResultsScreen
        config={config}
        questions={questions}
        answers={answers}
        score={score}
        elapsed={Math.max(0, (config.totalTimeSeconds ?? 0) - secondsLeft)}
        onClose={() => navigate('/')}
      />
    );
  }

  // RUNNING / PAUSED
  return (
    <div className="space-y-4 pb-32">
      <RunnerHeader
        secondsLeft={secondsLeft}
        totalSeconds={config.totalTimeSeconds}
        answered={Object.keys(answers).length}
        total={questions.length}
        paused={phase === 'PAUSED'}
        onTogglePause={() => setPhase((p) => (p === 'RUNNING' ? 'PAUSED' : 'RUNNING'))}
        onExit={() => setConfirmExit('CANCEL')}
        onSubmit={() => setConfirmExit('SUBMIT')}
      />

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <RunnerQuestionCard
            key={q.id}
            index={idx}
            question={q}
            selected={answers[q.id]}
            onPick={(i) => onPick(q.id, i)}
            disabled={phase !== 'RUNNING'}
          />
        ))}
      </div>

      <button
        onClick={() => setConfirmExit('SUBMIT')}
        className="w-full px-5 py-4 rounded-2xl bg-brand text-white font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 shadow-2xl shadow-brand/40 active:scale-[0.98] transition-transform"
      >
        Submit test
      </button>

      {confirmExit && (
        <ConfirmModal
          title={confirmExit === 'SUBMIT' ? 'Submit this test?' : 'Cancel and discard?'}
          body={
            confirmExit === 'SUBMIT'
              ? `You've answered ${Object.keys(answers).length} of ${questions.length}.`
              : 'Your progress will be lost.'
          }
          primaryLabel={confirmExit === 'SUBMIT' ? 'Submit' : 'Discard'}
          primaryClassName={confirmExit === 'SUBMIT' ? 'bg-brand' : 'bg-status-error'}
          onPrimary={confirmExit === 'SUBMIT' ? submit : cancel}
          onCancel={() => setConfirmExit(null)}
        />
      )}
    </div>
  );
};

interface RunnerHeaderProps {
  secondsLeft: number;
  totalSeconds: number;
  answered: number;
  total: number;
  paused: boolean;
  onTogglePause: () => void;
  onExit: () => void;
  onSubmit: () => void;
}

const RunnerHeader: React.FC<RunnerHeaderProps> = ({
  secondsLeft,
  totalSeconds,
  answered,
  total,
  paused,
  onTogglePause,
  onExit,
  onSubmit
}) => {
  const pct = totalSeconds > 0 ? Math.max(0, Math.min(100, (secondsLeft / totalSeconds) * 100)) : 0;
  const urgent = secondsLeft <= 60;
  return (
    <div className="sticky top-[60px] z-30 -mx-4 px-4 pt-3 pb-3 bg-surface-0/95 backdrop-blur-xl border-b border-gray-800/60">
      <div className="flex items-center gap-2">
        <button onClick={onExit} className="p-1.5 rounded-lg text-text-tertiary hover:text-status-error hover:bg-status-error/10 transition-colors">
          <X size={16} />
        </button>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-black text-sm ${urgent ? 'bg-status-error/15 text-status-error pulse-red' : 'bg-surface-2 text-white'}`}>
          <Clock size={14} /> {formatHMS(secondsLeft)}
        </div>
        <div className="flex-1" />
        <button onClick={onTogglePause} className="p-1.5 rounded-lg text-text-tertiary hover:text-white hover:bg-surface-3 transition-colors">
          {paused ? <PlayCircle size={18} /> : <PauseCircle size={18} />}
        </button>
        <button
          onClick={onSubmit}
          className="px-3 py-1.5 rounded-lg bg-brand text-white text-[10px] font-black uppercase tracking-widest"
        >
          Submit
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="flex-1 h-1.5 rounded-full bg-surface-2 overflow-hidden">
          <div
            className={`h-full transition-all ${urgent ? 'bg-status-error' : 'bg-brand'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">
          {answered}/{total}
        </span>
      </div>
    </div>
  );
};

interface RunnerQuestionCardProps {
  question: Question;
  index: number;
  selected?: number;
  onPick: (i: number) => void;
  disabled?: boolean;
}

const RunnerQuestionCard: React.FC<RunnerQuestionCardProps> = ({ question, index, selected, onPick, disabled }) => {
  const isMcq = question.type === 'mcq';
  return (
    <article className="rounded-3xl border border-gray-800 bg-surface-2 overflow-hidden">
      <header className="flex items-center gap-2 px-4 pt-3 pb-2">
        <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Q{index + 1}</span>
        <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary truncate">
          {question.subject}{question.topic ? ' · ' + question.topic : ''}
        </span>
        {selected != null && <span className="ml-auto text-[10px] font-black uppercase tracking-widest text-brand">Answered</span>}
      </header>
      <div
        className="px-4 pb-3 text-[14px] leading-relaxed text-white font-semibold question-prose"
        dangerouslySetInnerHTML={{ __html: renderMath(isMcq ? (question.question || '') : (question.stimulus || '')) }}
      />
      {isMcq && question.options && (
        <div className="px-4 pb-4 space-y-2">
          {question.options.map((opt, i) => {
            const isPicked = selected === i;
            return (
              <button
                key={i}
                onClick={() => onPick(i)}
                disabled={disabled}
                className={`w-full text-left px-3 py-2.5 rounded-2xl border transition-colors flex items-start gap-3 ${
                  isPicked ? 'border-brand bg-brand/10 text-white' : 'border-gray-800 bg-surface-1 text-text-secondary hover:border-gray-600'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black flex-shrink-0 ${
                    isPicked ? 'bg-brand text-white' : 'bg-surface-3 text-text-tertiary'
                  }`}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <span
                  className="text-sm font-medium flex-1 question-prose"
                  dangerouslySetInnerHTML={{ __html: renderMath(opt) }}
                />
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
};

interface ResultsScreenProps {
  config: TestConfig;
  questions: Question[];
  answers: Record<string, number>;
  score: { correct: number; answered: number; total: number };
  elapsed: number;
  onClose: () => void;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ config, questions, answers, score, elapsed, onClose }) => {
  const pct = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  return (
    <div className="space-y-5 pb-32">
      <div className="flex items-center gap-3">
        <button onClick={onClose} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-brand">Results</p>
          <h2 className="text-xl font-black tracking-tight">How you did</h2>
        </div>
      </div>

      <section className="rounded-3xl border border-brand/30 bg-gradient-to-br from-surface-2 to-brand/10 p-6 flex items-center gap-4">
        <div className="w-20 h-20 rounded-3xl bg-brand text-white font-black flex items-center justify-center text-2xl shadow-lg shadow-brand/30">
          {pct}%
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <p className="text-[10px] font-black uppercase tracking-widest text-brand flex items-center gap-1">
            <Trophy size={11} /> Score
          </p>
          <p className="text-sm font-black text-white">
            {score.correct} / {score.total} correct
          </p>
          <p className="text-[11px] text-text-secondary">
            {score.answered} answered · {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')} elapsed
          </p>
        </div>
      </section>

      {config.showAnswersAtEnd && (
        <section className="space-y-3">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-text-tertiary px-1">Per-question breakdown</h3>
          {questions.map((q, idx) => {
            if (q.type !== 'mcq' || !q.options) return null;
            const picked = answers[q.id];
            const correct = q.answer_index ?? -1;
            const isRight = picked === correct;
            return (
              <article key={q.id} className="rounded-2xl border border-gray-800 bg-surface-2 overflow-hidden">
                <header className="flex items-center gap-2 px-4 pt-3 pb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Q{idx + 1}</span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary truncate">
                    {q.subject}{q.topic ? ' · ' + q.topic : ''}
                  </span>
                  <span
                    className={`ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      picked == null
                        ? 'bg-surface-3 text-text-tertiary'
                        : isRight
                        ? 'bg-status-success/15 text-status-success'
                        : 'bg-status-error/15 text-status-error'
                    }`}
                  >
                    {picked == null ? 'Skipped' : isRight ? <><CheckCircle2 size={10} /> Correct</> : <><X size={10} /> Wrong</>}
                  </span>
                </header>
                <div
                  className="px-4 pb-3 text-sm leading-relaxed text-white font-semibold question-prose"
                  dangerouslySetInnerHTML={{ __html: renderMath(q.question || '') }}
                />
                <div className="px-4 pb-4 space-y-2">
                  {q.options.map((opt, i) => {
                    const isCorrect = i === correct;
                    const isPicked = i === picked;
                    const klass = isCorrect
                      ? 'border-status-success/60 bg-status-success/10 text-status-success'
                      : isPicked
                      ? 'border-status-error/60 bg-status-error/10 text-status-error'
                      : 'border-gray-800 bg-surface-1 text-text-secondary';
                    return (
                      <div key={i} className={`px-3 py-2.5 rounded-2xl border flex items-start gap-3 ${klass}`}>
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black flex-shrink-0 ${
                            isCorrect ? 'bg-status-success text-white' : isPicked ? 'bg-status-error text-white' : 'bg-surface-3 text-text-tertiary'
                          }`}
                        >
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span
                          className="text-sm font-medium flex-1 question-prose"
                          dangerouslySetInnerHTML={{ __html: renderMath(opt) }}
                        />
                      </div>
                    );
                  })}
                </div>
                {q.explanation && (
                  <div className="px-4 pb-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary mb-1.5 flex items-center gap-1">
                      <Sparkles size={10} /> Explanation
                    </p>
                    <div
                      className="text-[12px] text-text-secondary leading-relaxed question-prose px-3 py-2 rounded-xl border border-status-warning/30 bg-status-warning/5"
                      dangerouslySetInnerHTML={{ __html: renderMath(q.explanation) }}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      <button
        onClick={onClose}
        className="w-full px-5 py-4 rounded-2xl bg-brand text-white font-black uppercase tracking-widest text-sm"
      >
        Done
      </button>
    </div>
  );
};

interface ConfirmModalProps {
  title: string;
  body: string;
  primaryLabel: string;
  primaryClassName: string;
  onPrimary: () => void;
  onCancel: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ title, body, primaryLabel, primaryClassName, onPrimary, onCancel }) => (
  <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4" onClick={onCancel}>
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-sm rounded-3xl bg-surface-2 border border-gray-800 shadow-2xl p-5 space-y-4"
    >
      <div>
        <h3 className="text-base font-black text-white tracking-tight">{title}</h3>
        <p className="text-[12px] text-text-secondary mt-1 leading-relaxed">{body}</p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl border border-gray-700 text-xs font-black uppercase tracking-widest text-text-secondary hover:text-white"
        >
          Cancel
        </button>
        <button
          onClick={onPrimary}
          className={`flex-1 py-2.5 rounded-xl text-white text-xs font-black uppercase tracking-widest ${primaryClassName}`}
        >
          {primaryLabel}
        </button>
      </div>
    </div>
  </div>
);

function formatHMS(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}
