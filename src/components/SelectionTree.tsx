import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Check, Minus } from 'lucide-react';
import { chapterKey, parseTopicKey } from '../utils/keys';

type NodeState = 'NONE' | 'PARTIAL' | 'ALL';

export interface SelectionTreeProps {
  /** subject → its chapter names */
  chaptersBySubject: Record<string, string[]>;
  /**
   * Compound chapter key → topic key list.
   * Key format: "Subject::Chapter"; values are "Subject::Chapter::Topic".
   */
  topicsByChapterKey?: Record<string, string[]>;
  /** Selected chapter keys ("Subject::Chapter") */
  selectedChapters: string[];
  /** Selected topic keys ("Subject::Chapter::Topic") */
  selectedTopics: string[];
  onChaptersChange: (next: string[]) => void;
  onTopicsChange: (next: string[]) => void;
  caption?: string;
  /** Subset of subjects to display; defaults to keys of chaptersBySubject */
  subjects?: string[];
}

/**
 * Inline accordion tree (compound-key aware):
 *   ▶ ☑ Subject                  n/N
 *       ▶ ☐ Chapter               (under that specific subject)
 *           ☑ Topic
 *
 * Selection keys are compound (`Subject::Chapter[::Topic]`) so identical
 * chapter names under different subjects stay independent.
 */
export const SelectionTree: React.FC<SelectionTreeProps> = ({
  chaptersBySubject,
  topicsByChapterKey = {},
  selectedChapters,
  selectedTopics,
  onChaptersChange,
  onTopicsChange,
  caption,
  subjects: subjectsProp
}) => {
  const subjects = useMemo(
    () => (subjectsProp ?? Object.keys(chaptersBySubject)).slice().sort(),
    [chaptersBySubject, subjectsProp]
  );

  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set());
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set()); // stores chapter keys

  const subjectRowRefs = useRef(new Map<string, HTMLDivElement | null>());
  const chapterRowRefs = useRef(new Map<string, HTMLDivElement | null>());

  const toggleInSet = (s: Set<string>, key: string) => {
    const next = new Set(s);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  };

  const anchoredToggle = (el: HTMLElement | null | undefined, apply: () => void) => {
    if (!el) {
      apply();
      return;
    }
    const before = el.getBoundingClientRect().top;
    apply();
    requestAnimationFrame(() => {
      const after = el.getBoundingClientRect().top;
      const delta = after - before;
      if (Math.abs(delta) > 1) {
        window.scrollBy({ top: delta, left: 0, behavior: 'auto' });
      }
    });
  };

  const subjectState = (subject: string): NodeState => {
    const chs = chaptersBySubject[subject] || [];
    if (chs.length === 0) return 'NONE';
    let count = 0;
    for (const c of chs) if (selectedChapters.includes(chapterKey(subject, c))) count++;
    if (count === 0) return 'NONE';
    if (count === chs.length) return 'ALL';
    return 'PARTIAL';
  };

  const chapterStateFor = (subject: string, chapter: string): NodeState => {
    const cKey = chapterKey(subject, chapter);
    const tps = topicsByChapterKey[cKey] || [];
    if (selectedChapters.includes(cKey)) return 'ALL';
    if (tps.length === 0) return 'NONE';
    let count = 0;
    for (const t of tps) if (selectedTopics.includes(t)) count++;
    if (count === 0) return 'NONE';
    if (count === tps.length) return 'ALL';
    return 'PARTIAL';
  };

  const toggleSubject = (subject: string) => {
    const chs = chaptersBySubject[subject] || [];
    const keys = chs.map((c) => chapterKey(subject, c));
    const state = subjectState(subject);
    if (state === 'ALL') {
      onChaptersChange(selectedChapters.filter((k) => !keys.includes(k)));
      // Drop topics under this subject too
      const subjectTopicKeys = chs.flatMap((c) => topicsByChapterKey[chapterKey(subject, c)] || []);
      if (subjectTopicKeys.length) {
        onTopicsChange(selectedTopics.filter((t) => !subjectTopicKeys.includes(t)));
      }
    } else {
      const merged = new Set(selectedChapters);
      keys.forEach((k) => merged.add(k));
      onChaptersChange(Array.from(merged));
    }
  };

  const toggleChapter = (subject: string, chapter: string) => {
    const cKey = chapterKey(subject, chapter);
    if (selectedChapters.includes(cKey)) {
      onChaptersChange(selectedChapters.filter((k) => k !== cKey));
      const tps = topicsByChapterKey[cKey] || [];
      if (tps.length) onTopicsChange(selectedTopics.filter((t) => !tps.includes(t)));
    } else {
      onChaptersChange([...selectedChapters, cKey]);
    }
  };

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) onTopicsChange(selectedTopics.filter((t) => t !== topic));
    else onTopicsChange([...selectedTopics, topic]);
  };

  const toggleSubjectExpanded = (subject: string) => {
    anchoredToggle(subjectRowRefs.current.get(subject), () =>
      setExpandedSubjects((s) => toggleInSet(s, subject))
    );
  };

  const toggleChapterExpanded = (cKey: string) => {
    anchoredToggle(chapterRowRefs.current.get(cKey), () =>
      setExpandedChapters((s) => toggleInSet(s, cKey))
    );
  };

  const topicDisplay = (topicK: string): string => {
    const { topic } = parseTopicKey(topicK);
    return topic;
  };

  if (subjects.length === 0) {
    return (
      <p className="text-center text-xs text-text-tertiary py-6 rounded-2xl border border-gray-800 bg-surface-1">
        No subjects in the question bank yet.
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-800 bg-surface-1">
      {caption && (
        <p className="sticky top-[var(--header-offset,60px)] transition-[top] duration-200 z-30 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-text-tertiary border-b border-gray-800/60 bg-surface-1/95 backdrop-blur rounded-t-2xl">
          {caption}
        </p>
      )}

      {subjects.map((subject, sIdx) => {
        const chs = chaptersBySubject[subject] || [];
        const sState = subjectState(subject);
        const isExpanded = expandedSubjects.has(subject);
        const selectedCount = chs.filter((c) => selectedChapters.includes(chapterKey(subject, c))).length;
        const isLastSubject = sIdx === subjects.length - 1;

        return (
          <div
            key={subject}
            className={`relative ${sIdx > 0 ? 'border-t border-gray-800/60' : ''} ${isLastSubject ? 'rounded-b-2xl' : ''}`}
          >
            <div
              ref={(el) => {
                if (el) subjectRowRefs.current.set(subject, el);
                else subjectRowRefs.current.delete(subject);
              }}
              className={`sticky top-[var(--header-offset,60px)] transition-[top] duration-200 z-20 bg-surface-2 border-b border-gray-800/60 ${
                sIdx === 0 && !caption ? 'rounded-t-2xl' : ''
              } ${isExpanded ? 'shadow-[0_2px_8px_-4px_rgba(0,0,0,0.6)]' : ''}`}
            >
              <div className="flex items-stretch">
                <button
                  onClick={() => toggleSubject(subject)}
                  className="pl-3 pr-2 flex items-center flex-shrink-0 hover:bg-surface-3/40 transition-colors"
                  aria-label={`Toggle ${subject}`}
                >
                  <TristateBox state={sState} />
                </button>
                <button
                  onClick={() => toggleSubjectExpanded(subject)}
                  className="flex-1 min-w-0 flex items-center gap-2 py-3 pr-3 text-left hover:bg-surface-3/40 transition-colors"
                  aria-label={isExpanded ? `Collapse ${subject}` : `Expand ${subject}`}
                >
                  <span className="text-sm font-black tracking-tight truncate flex-1">{subject}</span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary flex-shrink-0">
                    {selectedCount}/{chs.length}
                  </span>
                  <span className="text-text-tertiary flex-shrink-0">
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </span>
                </button>
              </div>
            </div>

            {isExpanded && chs.length > 0 && (
              <div className="bg-surface-0/40">
                {chs.map((chapter) => {
                  const cKey = chapterKey(subject, chapter);
                  const tps = topicsByChapterKey[cKey] || [];
                  const cState = chapterStateFor(subject, chapter);
                  const chExpanded = expandedChapters.has(cKey);
                  const selectedTopicCount = tps.filter((t) => selectedTopics.includes(t)).length;

                  return (
                    <div key={cKey} className="border-t border-gray-800/30 first:border-t-0">
                      <div
                        ref={(el) => {
                          if (el) chapterRowRefs.current.set(cKey, el);
                          else chapterRowRefs.current.delete(cKey);
                        }}
                        className={`flex items-stretch ${
                          chExpanded ? 'sticky top-[calc(var(--header-offset,60px)+50px)] transition-[top] duration-200 z-10 bg-surface-1/95 backdrop-blur border-b border-gray-800/40' : ''
                        }`}
                      >
                        <button
                          onClick={() => toggleChapter(subject, chapter)}
                          className="pl-9 pr-2 flex items-center flex-shrink-0 hover:bg-surface-2/30 transition-colors"
                          aria-label={`Toggle ${chapter}`}
                        >
                          <TristateBox state={cState} small />
                        </button>
                        {tps.length > 0 ? (
                          <button
                            onClick={() => toggleChapterExpanded(cKey)}
                            className="flex-1 min-w-0 flex items-center gap-2 py-2.5 pr-3 text-left hover:bg-surface-2/30 transition-colors"
                          >
                            <span className="text-xs font-bold text-text-secondary truncate flex-1">{chapter}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary flex-shrink-0">
                              {selectedTopicCount}/{tps.length}
                            </span>
                            <span className="text-text-tertiary flex-shrink-0">
                              {chExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                            </span>
                          </button>
                        ) : (
                          <div className="flex-1 min-w-0 flex items-center py-2.5 pr-3">
                            <span className="text-xs font-bold text-text-secondary truncate">{chapter}</span>
                          </div>
                        )}
                      </div>

                      {chExpanded && tps.length > 0 && (
                        <div className="bg-surface-0/60">
                          {tps.map((topicK) => {
                            const tSelected = selectedTopics.includes(topicK);
                            return (
                              <button
                                key={topicK}
                                onClick={() => toggleTopic(topicK)}
                                className="w-full flex items-center gap-2 py-2 pl-16 pr-3 text-left hover:bg-surface-2/20 transition-colors border-t border-gray-800/20 first:border-t-0"
                              >
                                <TristateBox state={tSelected ? 'ALL' : 'NONE'} small />
                                <span className="text-[11px] font-medium text-text-secondary truncate">
                                  {topicDisplay(topicK)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

interface TristateBoxProps {
  state: NodeState;
  small?: boolean;
}

const TristateBox: React.FC<TristateBoxProps> = ({ state, small }) => {
  const size = small ? 'w-[18px] h-[18px]' : 'w-5 h-5';
  const iconSize = small ? 11 : 13;
  if (state === 'ALL') {
    return (
      <span className={`${size} rounded-md bg-brand flex items-center justify-center flex-shrink-0`}>
        <Check size={iconSize} className="text-white" strokeWidth={3} />
      </span>
    );
  }
  if (state === 'PARTIAL') {
    return (
      <span className={`${size} rounded-md bg-brand/40 border-2 border-brand flex items-center justify-center flex-shrink-0`}>
        <Minus size={iconSize} className="text-white" strokeWidth={3} />
      </span>
    );
  }
  return <span className={`${size} rounded-md border-2 border-gray-700 bg-surface-1 flex-shrink-0`} />;
};
