import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../store/supabase';
import { Question } from '../types/question';

export interface FeedFilters {
  subjects: string[];
  chapters: string[];
  topics: string[];
  years: string[];
  exams: string[];
  institutions: string[];
}

interface UseFeedOptions {
  pageSize?: number;
  includeHidden?: boolean;
}

export interface FeedState {
  questions: Question[];
  loading: boolean;
  hasMore: boolean;
  isFetchingMore: boolean;
  filteredCount: number;
  totalCount: number;
  reset: () => void;
  loadMore: () => void;
}

// Module-level cache so HomePage remounts (e.g. coming back from /doubts)
// don't trigger a full re-fetch and reset the document height. The scroll
// memory hook relies on this to restore the user's exact position.
interface CachedFeed {
  questions: Question[];
  hasMore: boolean;
  filteredCount: number;
  page: number;
}
const feedCache = new Map<string, CachedFeed>();

export function useQuestionFeed(filters: FeedFilters, options: UseFeedOptions = {}): FeedState {
  const { pageSize = 20, includeHidden = false } = options;
  const filtersKey = JSON.stringify(filters) + '|' + includeHidden;
  const cached = feedCache.get(filtersKey);

  const [questions, setQuestions] = useState<Question[]>(cached?.questions ?? []);
  const [loading, setLoading] = useState(!cached);
  const [hasMore, setHasMore] = useState<boolean>(cached?.hasMore ?? true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [filteredCount, setFilteredCount] = useState<number>(cached?.filteredCount ?? 0);
  const [totalCount, setTotalCount] = useState(0);

  const pageRef = useRef(cached?.page ?? 0);
  const inFlightRef = useRef(false);

  const fetchPage = useCallback(async (isNew: boolean) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    const currentPage = isNew ? 0 : pageRef.current;
    const start = currentPage * pageSize;
    const end = start + pageSize - 1;

    if (isNew) {
      setLoading(true);
      setQuestions([]);
      setHasMore(true);
      pageRef.current = 0;
    } else {
      setIsFetchingMore(true);
    }

    let query = supabase.from('questions').select('*', { count: 'exact' });

    if (filters.subjects.length > 0) query = query.in('subject', filters.subjects);
    // "Chapter" filter maps to the DB `topic` column for now — current data is chapter-grain.
    if (filters.chapters.length > 0) query = query.in('topic', filters.chapters);
    // "Topics" (finer-grain than chapter) and "Exams" are UI-only until the schema adds them.
    if (filters.years.length > 0) query = query.in('year', filters.years);
    if (filters.institutions.length > 0) query = query.in('institution', filters.institutions);
    if (!includeHidden) query = query.eq('hidden', false);

    query = query
      .order('institution', { ascending: true })
      .order('year', { ascending: false })
      .order('subject', { ascending: true })
      .order('type', { ascending: true })
      .order('serial', { ascending: true })
      .range(start, end);

    const { data, error, count } = await query;

    if (data && !error) {
      setQuestions((prev) => (isNew ? data : [...prev, ...data]));
      setHasMore(count ? start + data.length < count : data.length === pageSize);
      if (isNew) setFilteredCount(count || 0);
      pageRef.current = currentPage + 1;
    }

    setLoading(false);
    setIsFetchingMore(false);
    inFlightRef.current = false;
  }, [filtersKey, pageSize, includeHidden]);

  // Independent total count + realtime updates.
  useEffect(() => {
    let active = true;
    const refreshTotal = async () => {
      const { count, error } = await supabase
        .from('questions')
        .select('*', { count: 'exact', head: true })
        .eq('hidden', false);
      if (active && !error) setTotalCount(count || 0);
    };
    refreshTotal();
    const channel = supabase
      .channel('public:questions_count')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'questions' }, refreshTotal)
      .subscribe();
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // On filtersKey change, hydrate from cache if we have it, otherwise fetch fresh.
  useEffect(() => {
    const c = feedCache.get(filtersKey);
    if (c) {
      setQuestions(c.questions);
      setHasMore(c.hasMore);
      setFilteredCount(c.filteredCount);
      pageRef.current = c.page;
      setLoading(false);
    } else {
      fetchPage(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey]);

  // Mirror state back to the cache so the next mount can resume.
  useEffect(() => {
    feedCache.set(filtersKey, { questions, hasMore, filteredCount, page: pageRef.current });
  }, [filtersKey, questions, hasMore, filteredCount]);

  return {
    questions,
    loading,
    hasMore,
    isFetchingMore,
    filteredCount,
    totalCount,
    reset: () => fetchPage(true),
    loadMore: () => {
      if (!loading && hasMore && !isFetchingMore) fetchPage(false);
    }
  };
}

export interface QuestionMetadata {
  subjects: string[];
  chaptersBySubject: Record<string, string[]>;
  allChapters: string[];
  topics: string[];
  /**
   * Compound-key map: "Subject::Chapter" → list of topic keys
   *   "Subject::Chapter::Topic" — so chapters that share a name across
   *   subjects (e.g. Math::Vector vs Physics::Vector) stay distinct.
   */
  topicsByChapterKey: Record<string, string[]>;
  years: string[];
  exams: string[];
  institutions: string[];
}

const EMPTY_META: QuestionMetadata = {
  subjects: [],
  chaptersBySubject: {},
  allChapters: [],
  topics: [],
  topicsByChapterKey: {},
  years: [],
  exams: ['Board', 'Admission', 'Bank', 'BCS'],
  institutions: []
};

const TOPIC_PARTS = ['Concepts', 'Worked examples', 'Practice problems'];

/**
 * Synthesize three topic keys per (subject, chapter) pair until the schema
 * gives us real sub-topics. Keys are compound — "Subject::Chapter::Topic" —
 * so each (subject, chapter, topic) triple is globally unique.
 */
const buildTopicsByChapterKey = (chaptersBySubject: Record<string, string[]>): Record<string, string[]> => {
  const out: Record<string, string[]> = {};
  Object.entries(chaptersBySubject).forEach(([subject, chapters]) => {
    chapters.forEach((chapter) => {
      const cKey = `${subject}::${chapter}`;
      out[cKey] = TOPIC_PARTS.map((p) => `${cKey}::${p}`);
    });
  });
  return out;
};

export function useQuestionMetadata(): QuestionMetadata {
  const [meta, setMeta] = useState<QuestionMetadata>(EMPTY_META);

  useEffect(() => {
    let active = true;
    const run = async () => {
      const rows: { subject?: string; topic?: string; institution?: string; year?: string }[] = [];
      let from = 0;
      const step = 1000;
      while (true) {
        const { data, error } = await supabase
          .from('questions')
          .select('subject, topic, institution, year')
          .eq('hidden', false)
          .range(from, from + step - 1);
        if (error || !data) break;
        rows.push(...data);
        if (data.length < step) break;
        from += step;
      }
      if (!active) return;

      const clean = (v: unknown) => String(v ?? '').trim();
      const uniqueSorted = (arr: string[]) => Array.from(new Set(arr.filter(Boolean))).sort();

      const subjects = uniqueSorted(rows.map((r) => clean(r.subject)));
      const institutions = uniqueSorted(rows.map((r) => clean(r.institution)));
      const years = uniqueSorted(rows.map((r) => clean(r.year))).reverse();

      const chaptersBySubject: Record<string, Set<string>> = {};
      rows.forEach((r) => {
        const s = clean(r.subject);
        const t = clean(r.topic);
        if (!s || !t) return;
        if (!chaptersBySubject[s]) chaptersBySubject[s] = new Set();
        chaptersBySubject[s].add(t);
      });
      const chaptersOut: Record<string, string[]> = {};
      Object.entries(chaptersBySubject).forEach(([s, set]) => {
        chaptersOut[s] = Array.from(set).sort();
      });
      const allChapters = uniqueSorted(rows.map((r) => clean(r.topic)));

      const topicsByChapterKey = buildTopicsByChapterKey(chaptersOut);
      const topics = Array.from(new Set(Object.values(topicsByChapterKey).flat())).sort();

      setMeta({
        subjects,
        chaptersBySubject: chaptersOut,
        allChapters,
        topics,
        topicsByChapterKey,
        years,
        exams: EMPTY_META.exams,
        institutions
      });
    };
    run();
    return () => {
      active = false;
    };
  }, []);

  return meta;
}
