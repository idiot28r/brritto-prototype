import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { List, Target, Lightbulb, Sparkles, ArrowRight, MessageSquare, CheckCircle2 } from 'lucide-react';
import { Question } from '../types/question';
import { RootState, ViewSettings } from '../store';
import { subjectColor } from '../utils/constants';
import { renderMath } from '../utils/math';
import { EditableText } from './EditableText';

interface QuestionCardProps {
  question: Question;
  index?: number;
  isAdmin?: boolean;
  onUpdateField?: (field: keyof Question, value: unknown) => void;
}

const optionLetter = (i: number) => String.fromCharCode(65 + i);

export const QuestionCard: React.FC<QuestionCardProps> = ({ question, index, isAdmin = false, onUpdateField }) => {
  const settings: ViewSettings = useSelector((state: RootState) => state.app.viewSettings);
  const isDoubted = useSelector((state: RootState) => state.app.doubtedQuestionIds.includes(question.id));
  const navigate = useNavigate();

  const [selected, setSelected] = useState<number | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(true);
  const [answerOpen, setAnswerOpen] = useState(false);
  const [explainOpen, setExplainOpen] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      setOptionsOpen(true);
      setAnswerOpen(false);
      setExplainOpen(false);
    } else {
      setOptionsOpen(settings.showOpt);
      setAnswerOpen(settings.showAns);
      setExplainOpen(settings.showExp);
    }
  }, [isAdmin, settings.showOpt, settings.showAns, settings.showExp]);

  useEffect(() => {
    setSelected(null);
  }, [question.id]);

  const tokens = subjectColor(question.subject);

  const handleOptionClick = (idx: number) => {
    if (isAdmin) return;
    if (selected === null || !answerOpen) {
      setSelected(idx);
      setAnswerOpen(true);
      if (settings.autoExp) setExplainOpen(true);
    }
  };

  const handlePostDoubt = () => {
    navigate('/doubts', {
      state: {
        prefill: {
          questionId: question.id,
          subject: question.subject || 'General',
          chapter: question.topic || 'Misc',
          text: `Doubt about Q${question.serial ?? ''} from ${question.institution || ''} ${question.year || ''}: \n\n`
        }
      }
    });
  };

  const qNumber = typeof index === 'number' ? `Q${index + 1}` : question.serial !== undefined ? `#${question.serial}` : '';

  const metaBits = [
    question.subject,
    question.topic,
    question.institution,
    question.year ? String(question.year) : null
  ].filter(Boolean) as string[];

  return (
    <article
      className={`question-card relative rounded-2xl overflow-hidden border ${isDoubted ? 'border-status-success/50' : 'border-gray-800'} ${question.hidden ? 'opacity-60' : ''}`}
      style={{ backgroundColor: tokens.cardBg }}
    >
      {/* Compact meta row — Q# is the only colored anchor. Hairline white divider stays visible against the subject-tinted card bg without feeling heavy. */}
      <header className="flex items-center gap-2 px-4 pt-3 pb-2 border-b border-white/12">
        {qNumber && (
          <span className="text-[11px] font-black tabular-nums tracking-tight flex-shrink-0" style={{ color: tokens.accent }}>
            {qNumber}
          </span>
        )}
        <span className="text-[11px] font-bold text-text-secondary truncate min-w-0">
          {metaBits.join(' · ')}
        </span>
        {isDoubted && (
          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-status-success flex-shrink-0">
            <CheckCircle2 size={10} /> Doubted
          </span>
        )}
        {!isDoubted && question.serial !== undefined && question.serial !== null && typeof index === 'number' && (
          <span className="ml-auto text-[10px] font-mono text-text-tertiary flex-shrink-0">#{question.serial}</span>
        )}
      </header>

      {/* Main content — the question text is the largest, most prominent element. Symmetric pt/pb so the gaps above and below the text feel even. */}
      <div className="px-4 pt-2 pb-2">
        <EditableText
          className="text-[16.5px] leading-[1.55] text-white font-semibold question-prose"
          text={question.type === 'mcq' ? (question.question || '') : (question.stimulus || '')}
          isEditable={isAdmin}
          onSave={(v) => onUpdateField?.(question.type === 'mcq' ? 'question' : 'stimulus', v)}
        />
      </div>

      {question.type === 'mcq' ? (
        <>
          {/* End-to-end option rows. Single hairline between them — no gaps, no outer padding. A subtle bg shift + bordered letter badge keeps each row reading as clickable. */}
          {(optionsOpen || isAdmin) && question.options && (
            <div className="border-t border-gray-800">
              {question.options.map((opt, i) => {
                const isCorrect = (answerOpen || isAdmin) && i === question.answer_index;
                const isWrong = (answerOpen || isAdmin) && i === selected && i !== question.answer_index;
                const isInactive = answerOpen && !isAdmin;
                const isLast = i === (question.options?.length ?? 0) - 1;
                return (
                  <div key={i} className="flex items-stretch">
                    {isAdmin && (
                      <input
                        type="radio"
                        name={`q-${question.id}-ans`}
                        checked={question.answer_index === i}
                        onChange={() => onUpdateField?.('answer_index', i)}
                        className="w-4 h-4 ml-3 self-center accent-brand cursor-pointer"
                        title="Mark as correct answer"
                      />
                    )}
                    <button
                      onClick={() => handleOptionClick(i)}
                      disabled={isInactive}
                      className={`w-full text-left flex items-center gap-3 px-4 py-2.5 transition-colors ${
                        isLast ? '' : 'border-b border-gray-800'
                      } ${
                        isCorrect
                          ? 'bg-status-success/15 text-status-success'
                          : isWrong
                          ? 'bg-status-error/15 text-status-error'
                          : isInactive
                          ? 'bg-surface-2/30 text-text-tertiary'
                          : 'bg-surface-2/40 text-text-secondary hover:bg-surface-3/60 active:bg-surface-3 cursor-pointer'
                      }`}
                    >
                      <span
                        className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-black border ${
                          isCorrect
                            ? 'bg-status-success text-white border-status-success'
                            : isWrong
                            ? 'bg-status-error text-white border-status-error'
                            : isInactive
                            ? 'bg-surface-3 text-text-tertiary border-gray-700/60'
                            : 'bg-surface-3 text-text-primary border-gray-600'
                        }`}
                      >
                        {optionLetter(i)}
                      </span>
                      <EditableText
                        text={opt}
                        isEditable={isAdmin}
                        className="text-[14px] leading-snug flex-1 question-prose"
                        onSave={(v) => {
                          const next = [...(question.options || [])];
                          next[i] = v;
                          onUpdateField?.('options', next);
                        }}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Answer-only block (when options are hidden) */}
          {!optionsOpen && answerOpen && !isAdmin && question.options && (
            <div className="border-t border-gray-800 px-4 py-3 bg-status-success/10">
              <p className="text-[10px] font-black uppercase tracking-widest text-status-success mb-1 flex items-center gap-1.5">
                <Target size={11} /> Correct answer
              </p>
              <p className="text-sm text-status-success font-bold flex items-start gap-2">
                <span className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black bg-status-success text-white flex-shrink-0">
                  {optionLetter(question.answer_index ?? 0)}
                </span>
                <span
                  className="question-prose"
                  dangerouslySetInnerHTML={{ __html: renderMath(question.options[question.answer_index ?? 0] || '') }}
                />
              </p>
            </div>
          )}

          {/* Explanation — flat section, no inner box. "Doubt?" pill inline in the header. */}
          {(explainOpen || isAdmin) && question.explanation && (
            <div className="border-t border-gray-800 px-4 py-3 bg-surface-0/40">
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <p className="text-[10px] font-black uppercase tracking-widest text-status-warning flex items-center gap-1.5">
                  <Lightbulb size={11} /> Explanation
                </p>
                {!isAdmin && <DoubtPill isDoubted={isDoubted} onClick={handlePostDoubt} />}
              </div>
              <EditableText
                className="text-[13.5px] text-text-secondary leading-relaxed question-prose"
                text={question.explanation}
                isEditable={isAdmin}
                onSave={(v) => onUpdateField?.('explanation', v)}
              />
            </div>
          )}
        </>
      ) : (
        <>
          {/* SQ parts — flat rows, no individual cards */}
          <div className="border-t border-gray-800">
            {(question.parts || []).map((p, i) => {
              const showPartLabel = !!question.stimulus || (question.parts && question.parts.length > 1);
              return (
                <div key={i} className="flex items-start gap-3 px-4 py-2.5 border-b border-gray-800/50 last:border-b-0">
                  {showPartLabel && (
                    <span className="flex-shrink-0 w-6 h-6 rounded-md bg-surface-3 text-text-secondary flex items-center justify-center text-[11px] font-black">
                      {p.label || '?'}
                    </span>
                  )}
                  <EditableText
                    text={p.question || ''}
                    isEditable={isAdmin}
                    className="flex-1 text-[14px] text-text-primary leading-relaxed question-prose"
                    onSave={(v) => {
                      const next = [...(question.parts || [])];
                      next[i] = { ...next[i], question: v };
                      onUpdateField?.('parts', next);
                    }}
                  />
                  <span className="text-[10px] font-black uppercase tracking-wider text-text-tertiary flex-shrink-0">
                    {p.mark ?? 0} pt
                  </span>
                </div>
              );
            })}
          </div>

          {(explainOpen || isAdmin) && question.solution && (
            <div className="border-t border-gray-800 px-4 py-3 bg-surface-0/40">
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <p className="text-[10px] font-black uppercase tracking-widest text-brand flex items-center gap-1.5">
                  <Sparkles size={11} /> Solution
                </p>
                {!isAdmin && <DoubtPill isDoubted={isDoubted} onClick={handlePostDoubt} />}
              </div>
              <EditableText
                className="text-[13.5px] text-text-secondary leading-relaxed question-prose"
                text={question.solution}
                isEditable={isAdmin}
                onSave={(v) => onUpdateField?.('solution', v)}
              />
            </div>
          )}
        </>
      )}

      {/* Action row — Reddit/Facebook style — flat, no chips */}
      {!isAdmin && (
        <footer className="border-t-2 border-gray-800 bg-surface-1">
          {question.type === 'mcq' ? (
            <div className="grid grid-cols-3 divide-x divide-gray-800">
              <ActionToggle active={optionsOpen} icon={<List size={14} />} label="Options" accent={tokens.accent} onClick={() => setOptionsOpen((v) => !v)} />
              <ActionToggle
                active={answerOpen}
                icon={<Target size={14} />}
                label="Answer"
                accent={tokens.accent}
                onClick={() => {
                  const next = !answerOpen;
                  setAnswerOpen(next);
                  if (!next) setExplainOpen(false);
                }}
              />
              <ActionToggle
                active={explainOpen}
                icon={<Lightbulb size={14} />}
                label="Explain"
                accent={tokens.accent}
                onClick={() => {
                  const next = !explainOpen;
                  setExplainOpen(next);
                  if (next) setAnswerOpen(true);
                }}
              />
            </div>
          ) : (
            <button
              onClick={() => setExplainOpen((v) => !v)}
              className="w-full py-2.5 inline-flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-widest transition-colors"
              style={{ color: tokens.accent }}
            >
              <Sparkles size={13} /> {explainOpen ? 'Hide solution' : 'View solution'}
            </button>
          )}
        </footer>
      )}
    </article>
  );
};

interface ActionToggleProps {
  active: boolean;
  accent: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

interface DoubtPillProps {
  isDoubted: boolean;
  onClick: () => void;
}

const DoubtPill: React.FC<DoubtPillProps> = ({ isDoubted, onClick }) => {
  if (isDoubted) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-status-success/40 bg-status-success/10 text-status-success text-[10px] font-black uppercase tracking-wider flex-shrink-0">
        <CheckCircle2 size={11} /> Doubt posted
      </span>
    );
  }
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-brand/40 bg-brand/10 hover:bg-brand/20 text-brand text-[10px] font-black uppercase tracking-wider transition-colors flex-shrink-0"
    >
      <MessageSquare size={11} /> Doubt?
      <ArrowRight size={11} />
    </button>
  );
};

const ActionToggle: React.FC<ActionToggleProps> = ({ active, accent, icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="py-2.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors"
    style={
      active
        ? { color: accent, backgroundColor: 'rgba(255,255,255,0.04)' }
        : { color: 'var(--color-text-tertiary)', backgroundColor: 'transparent' }
    }
  >
    {icon}
    {label}
  </button>
);
