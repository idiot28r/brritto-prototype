import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { List, Target, Lightbulb, Sparkles, Building2, CalendarDays } from 'lucide-react';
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

  const colorTokens = subjectColor(question.subject);
  const showPartLabel = !!question.stimulus || (question.parts && question.parts.length > 1);

  const handleOptionClick = (idx: number) => {
    if (isAdmin) return;
    if (selected === null || !answerOpen) {
      setSelected(idx);
      setAnswerOpen(true);
      if (settings.autoExp) setExplainOpen(true);
    }
  };

  return (
    <article
      className={`relative rounded-3xl border bg-surface-2 overflow-hidden transition-all ${question.hidden ? 'opacity-60' : ''}`}
      style={{ borderColor: 'rgba(255,255,255,0.06)' }}
    >
      <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, ${colorTokens.accent}, transparent)` }} />

      <header className="flex items-center gap-2 flex-wrap px-5 pt-4 pb-3">
        <span
          className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full"
          style={{ background: colorTokens.bg, color: colorTokens.text }}
        >
          {question.subject || 'General'}
        </span>
        <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-surface-3 text-text-secondary flex items-center gap-1">
          <Building2 size={10} /> {question.institution || '—'}
        </span>
        <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-surface-3 text-text-secondary flex items-center gap-1">
          <CalendarDays size={10} /> {question.year || '—'}
        </span>
        {question.serial !== undefined && question.serial !== null && (
          <span className="ml-auto text-[10px] font-black tracking-wider px-2.5 py-1 rounded-full bg-surface-1 border border-gray-800 text-text-tertiary">
            #{question.serial}
          </span>
        )}
        {typeof index === 'number' && question.serial === undefined && (
          <span className="ml-auto text-[10px] font-black tracking-wider px-2.5 py-1 rounded-full bg-surface-1 border border-gray-800 text-text-tertiary">
            Q{index + 1}
          </span>
        )}
      </header>

      <div className="px-5 pb-4">
        <EditableText
          className="text-[15px] leading-relaxed text-white font-semibold question-prose"
          text={question.type === 'mcq' ? (question.question || '') : (question.stimulus || '')}
          isEditable={isAdmin}
          onSave={(v) => onUpdateField?.(question.type === 'mcq' ? 'question' : 'stimulus', v)}
        />
      </div>

      {question.type === 'mcq' ? (
        <>
          {(optionsOpen || isAdmin) && question.options && (
            <div className="px-5 pb-4 space-y-2.5">
              {question.options.map((opt, i) => {
                const isCorrect = (answerOpen || isAdmin) && i === question.answer_index;
                const isWrong = (answerOpen || isAdmin) && i === selected && i !== question.answer_index;
                const isInactive = answerOpen && !isAdmin;
                return (
                  <div key={i} className="flex items-center gap-2">
                    {isAdmin && (
                      <input
                        type="radio"
                        name={`q-${question.id}-ans`}
                        checked={question.answer_index === i}
                        onChange={() => onUpdateField?.('answer_index', i)}
                        className="w-4 h-4 accent-brand cursor-pointer"
                        title="Mark as correct answer"
                      />
                    )}
                    <button
                      onClick={() => handleOptionClick(i)}
                      disabled={isInactive}
                      className={`flex-1 text-left px-4 py-3 rounded-2xl border transition-all flex items-start gap-3 ${
                        isCorrect
                          ? 'border-status-success/60 bg-status-success/10 text-status-success'
                          : isWrong
                          ? 'border-status-error/60 bg-status-error/10 text-status-error'
                          : 'border-gray-800 bg-surface-1 text-text-secondary hover:border-gray-600 hover:bg-surface-3 active:scale-[0.99]'
                      }`}
                    >
                      <span
                        className={`flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black ${
                          isCorrect
                            ? 'bg-status-success text-white'
                            : isWrong
                            ? 'bg-status-error text-white'
                            : 'bg-surface-3 text-text-tertiary'
                        }`}
                      >
                        {optionLetter(i)}
                      </span>
                      <EditableText
                        text={opt}
                        isEditable={isAdmin}
                        className="text-sm font-medium leading-snug flex-1 question-prose"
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

          {!optionsOpen && answerOpen && !isAdmin && question.options && (
            <div className="px-5 pb-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary mb-2">Correct answer</p>
              <div className="px-4 py-3 rounded-2xl border border-status-success/60 bg-status-success/10 text-status-success text-sm font-bold flex items-start gap-3">
                <span className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black bg-status-success text-white flex-shrink-0">
                  {optionLetter(question.answer_index ?? 0)}
                </span>
                <span
                  className="question-prose"
                  dangerouslySetInnerHTML={{ __html: renderMath(question.options[question.answer_index ?? 0] || '') }}
                />
              </div>
            </div>
          )}

          {(explainOpen || isAdmin) && question.explanation && (
            <div className="px-5 pb-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary mb-2 flex items-center gap-1.5">
                <Lightbulb size={12} className="text-status-warning" /> Explanation
              </p>
              <EditableText
                className="px-4 py-3 rounded-2xl border border-status-warning/30 bg-status-warning/5 text-sm text-text-secondary leading-relaxed question-prose"
                text={question.explanation}
                isEditable={isAdmin}
                onSave={(v) => onUpdateField?.('explanation', v)}
              />
            </div>
          )}
        </>
      ) : (
        <>
          <div className="px-5 pb-4 space-y-3">
            {(question.parts || []).map((p, i) => (
              <div key={i} className="px-4 py-3 rounded-2xl border border-gray-800 bg-surface-1">
                <div className="flex items-start gap-3">
                  {showPartLabel && (
                    <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-surface-3 text-text-secondary flex items-center justify-center text-xs font-black">
                      {p.label || '?'}
                    </span>
                  )}
                  <EditableText
                    text={p.question || ''}
                    isEditable={isAdmin}
                    className="flex-1 text-sm font-medium text-text-primary leading-relaxed question-prose"
                    onSave={(v) => {
                      const next = [...(question.parts || [])];
                      next[i] = { ...next[i], question: v };
                      onUpdateField?.('parts', next);
                    }}
                  />
                  <span className="ml-auto text-[10px] font-black uppercase tracking-wider text-text-tertiary px-2 py-0.5 rounded-full bg-surface-3 flex-shrink-0">
                    {p.mark ?? 0} pt
                  </span>
                </div>
              </div>
            ))}
          </div>
          {(explainOpen || isAdmin) && question.solution && (
            <div className="px-5 pb-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary mb-2 flex items-center gap-1.5">
                <Sparkles size={12} className="text-brand" /> Solution
              </p>
              <EditableText
                className="px-4 py-3 rounded-2xl border border-brand/30 bg-brand/5 text-sm text-text-secondary leading-relaxed question-prose"
                text={question.solution}
                isEditable={isAdmin}
                onSave={(v) => onUpdateField?.('solution', v)}
              />
            </div>
          )}
        </>
      )}

      {!isAdmin && (
        <footer className="px-3 pb-3 pt-2 border-t border-gray-800/60 bg-surface-1/40">
          {question.type === 'mcq' ? (
            <div className="flex gap-1.5">
              <ToggleChip
                active={optionsOpen}
                icon={<List size={14} />}
                label="Options"
                onClick={() => setOptionsOpen((v) => !v)}
              />
              <ToggleChip
                active={answerOpen}
                icon={<Target size={14} />}
                label="Answer"
                onClick={() => {
                  const next = !answerOpen;
                  setAnswerOpen(next);
                  if (!next) setExplainOpen(false);
                }}
              />
              <ToggleChip
                active={explainOpen}
                icon={<Lightbulb size={14} />}
                label="Explain"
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
              className="w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 text-brand hover:bg-brand/10 transition-colors"
            >
              <Sparkles size={14} /> {explainOpen ? 'Hide solution' : 'View solution'}
            </button>
          )}
        </footer>
      )}
    </article>
  );
};

interface ToggleChipProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

const ToggleChip: React.FC<ToggleChipProps> = ({ active, icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all ${
      active ? 'bg-brand text-white shadow-md shadow-brand/30' : 'bg-surface-2 text-text-tertiary hover:text-text-primary'
    }`}
  >
    {icon}
    {label}
  </button>
);
