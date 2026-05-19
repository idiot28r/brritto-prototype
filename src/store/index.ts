import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string;
  name: string;
  email: string;
  examType: 'SSC' | 'HSC' | 'Admission' | 'Job';
  stream?: string;
  packageTier: 'Free' | 'Premium';
  qrUnlocks: string[];
  streak: number;
}

interface Doubt {
  id: string;
  questionId?: string;
  subject: string;
  chapter: string;
  text: string;
  status: 'PENDING' | 'ANSWERED';
  createdAt: string;
  answer?: string;
}

export interface Exam {
  id: string;
  title: string;
  examType: string;
  subject: string;
  status: 'RUNNING' | 'UPCOMING' | 'EXPIRED';
  timeInfo: string;
  participants?: string;
  date: string;
  score?: number;
}

export interface Topic {
  id: string;
  title: string;
  content?: string;
}

export type LearnStep = 'LEARN' | 'TEST';

export interface QuestionFilters {
  subjects: string[];
  chapters: string[];
  topics: string[];
  years: string[];
  exams: string[];
  institutions: string[];
}

export type FilterMode = 'CHAPTER' | 'EXAM';

export interface FilterFlow {
  id: string;
  label: string;
  subtitle?: string;
  filters: Partial<QuestionFilters>;
  at?: number;
}

/** Single source of truth for a custom-test configuration. */
export type TestDifficulty = 'ALL' | 'EASY' | 'MEDIUM' | 'HARD';

export interface TestConfig {
  id?: string;
  label?: string;
  /** Selected chapter keys ("Subject::Chapter") */
  chapterKeys: string[];
  /** Selected topic keys ("Subject::Chapter::Topic") */
  topicKeys: string[];
  years: string[];
  institutions: string[];
  exams: string[];
  difficulty: TestDifficulty;
  questionCount: number;
  /** Total seconds for the whole test (not per question) */
  totalTimeSeconds: number;
  shuffleOrder: boolean;
  showAnswersAtEnd: boolean;
  savedAt?: number;
}

export interface ViewSettings {
  autoExp: boolean;
  showOpt: boolean;
  showAns: boolean;
  showExp: boolean;
}

interface AppState {
  user: User | null;
  doubts: Doubt[];
  selectedDoubtId: string | null;
  recentActivity: {
    title: string;
    chapter: string;
    progress: number;
    chapterId: string;
  } | null;
  learnStep: LearnStep;
  isInLearnMode: boolean;
  exams: Exam[];
  selectionMode: 'CHAPTER' | 'YEAR' | null;
  filters: QuestionFilters;
  recentFlows: FilterFlow[];
  favoriteFlows: FilterFlow[];
  favoriteTests: TestConfig[];
  /** Question IDs the student has already posted a doubt about */
  doubtedQuestionIds: string[];
  viewSettings: ViewSettings;
  selectedTopic: Topic | null;
  isTimerActive: boolean;
  timerSeconds: number;
}

const initialAppState: AppState = {
  user: {
    id: 'U001',
    name: 'John Doe',
    email: 'john@example.com',
    examType: 'SSC',
    stream: 'Science',
    packageTier: 'Premium',
    qrUnlocks: [],
    streak: 12,
  },
  doubts: [
    {
      id: 'D001',
      questionId: 'Q-SSC-01',
      subject: 'Science',
      chapter: 'Physics: Force',
      text: 'Why is it Newton instead of Joule?',
      status: 'ANSWERED',
      createdAt: '2026-05-15T10:00:00Z',
      answer: 'Joule is for work/energy, Newton is specifically for force (Mass x Acceleration).'
    }
  ],
  selectedDoubtId: null,
  recentActivity: {
    title: 'Physics',
    chapter: 'Force & Motion',
    chapterId: 'C-PHY-01',
    progress: 65
  },
  learnStep: 'LEARN',
  isInLearnMode: false,
  exams: [
    { id: 'E1', title: 'Physics Weekly Mock', examType: 'SSC', subject: 'Science', status: 'RUNNING', timeInfo: '04:22:15 remaining', participants: '1.2k', date: '2026-05-17' },
    { id: 'E2', title: 'Math Speed Test', examType: 'SSC', subject: 'Math', status: 'RUNNING', timeInfo: '08:15:00 remaining', participants: '850', date: '2026-05-17' },
    { id: 'E3', title: 'English Grammar Quiz', examType: 'SSC', subject: 'English', status: 'RUNNING', timeInfo: '12:45:30 remaining', participants: '2.4k', date: '2026-05-17' },
    { id: 'E4', title: 'Chemistry Foundation', examType: 'SSC', subject: 'Science', status: 'UPCOMING', timeInfo: 'Starts 18 May, 10:00 AM', date: '2026-05-18' },
    { id: 'E5', title: 'General Knowledge 1', examType: 'SSC', subject: 'GK', status: 'UPCOMING', timeInfo: 'Starts 19 May, 04:00 PM', date: '2026-05-19' },
    { id: 'E6', title: 'Social Studies Final', examType: 'SSC', subject: 'Arts', status: 'EXPIRED', timeInfo: 'Ended 15 May', score: 85, date: '2026-05-15' },
    { id: 'E7', title: 'Math Model Test 1', examType: 'SSC', subject: 'Math', status: 'EXPIRED', timeInfo: 'Ended 14 May', score: 72, date: '2026-05-14' }
  ],
  selectionMode: null,
  filters: {
    subjects: [],
    chapters: [],
    topics: [],
    years: [],
    exams: [],
    institutions: []
  },
  recentFlows: [
    {
      id: 'R-1',
      label: 'Physics · Force & Motion',
      subtitle: 'Today, 2:30 PM',
      filters: { subjects: ['Physics'], chapters: ['Physics: Force'] },
      at: Date.now() - 1000 * 60 * 30
    },
    {
      id: 'R-2',
      label: 'HSC 2024 · Math',
      subtitle: 'Yesterday',
      filters: { subjects: ['Math'], years: ['2024'] },
      at: Date.now() - 1000 * 60 * 60 * 18
    },
    {
      id: 'R-3',
      label: 'All English questions',
      subtitle: '2 days ago',
      filters: { subjects: ['English'] },
      at: Date.now() - 1000 * 60 * 60 * 48
    }
  ],
  favoriteFlows: [
    {
      id: 'F-1',
      label: 'My HSC bank pack',
      subtitle: 'Physics + Chemistry · 2023, 2024',
      filters: { subjects: ['Physics', 'Chemistry'], years: ['2023', '2024'] }
    }
  ],
  favoriteTests: [],
  doubtedQuestionIds: [],
  viewSettings: {
    autoExp: false,
    showOpt: true,
    showAns: false,
    showExp: false
  },
  selectedTopic: { id: 'T1', title: 'Newton\'s Laws', content: 'Newton\'s Laws of Motion describe the relationship between a body and the forces acting upon it, and its motion in response to those forces.' },
  isTimerActive: false,
  timerSeconds: 900
};

const appSlice = createSlice({
  name: 'app',
  initialState: initialAppState,
  reducers: {
    setExamType: (state, action: PayloadAction<{ type: User['examType']; stream?: string }>) => {
      if (state.user) {
        state.user.examType = action.payload.type;
        state.user.stream = action.payload.stream;
        state.isInLearnMode = false;
      }
    },
    setLearnStep: (state, action: PayloadAction<LearnStep>) => {
      state.learnStep = action.payload;
    },
    setLearnMode: (state, action: PayloadAction<boolean>) => {
      state.isInLearnMode = action.payload;
    },
    setSelectionMode: (state, action: PayloadAction<AppState['selectionMode']>) => {
      state.selectionMode = action.payload;
    },
    setFilter: (state, action: PayloadAction<{ key: keyof QuestionFilters; values: string[] }>) => {
      state.filters[action.payload.key] = action.payload.values;
    },
    toggleFilterValue: (state, action: PayloadAction<{ key: keyof QuestionFilters; value: string }>) => {
      const arr = state.filters[action.payload.key];
      const idx = arr.indexOf(action.payload.value);
      if (idx === -1) arr.push(action.payload.value);
      else arr.splice(idx, 1);
    },
    resetFilters: (state) => {
      state.filters = { subjects: [], chapters: [], topics: [], years: [], exams: [], institutions: [] };
    },
    setFilters: (state, action: PayloadAction<Partial<QuestionFilters>>) => {
      state.filters = {
        subjects: [],
        chapters: [],
        topics: [],
        years: [],
        exams: [],
        institutions: [],
        ...action.payload
      };
    },
    applyFlow: (state, action: PayloadAction<FilterFlow>) => {
      state.filters = {
        subjects: [],
        chapters: [],
        topics: [],
        years: [],
        exams: [],
        institutions: [],
        ...action.payload.filters
      };
      const idx = state.recentFlows.findIndex((f) => f.id === action.payload.id);
      if (idx >= 0) state.recentFlows.splice(idx, 1);
      state.recentFlows.unshift({ ...action.payload, at: Date.now() });
      state.recentFlows = state.recentFlows.slice(0, 8);
    },
    toggleFavoriteFlow: (state, action: PayloadAction<FilterFlow>) => {
      const idx = state.favoriteFlows.findIndex((f) => f.id === action.payload.id);
      if (idx >= 0) state.favoriteFlows.splice(idx, 1);
      else state.favoriteFlows.unshift({ ...action.payload });
    },
    toggleFavoriteTest: (state, action: PayloadAction<TestConfig>) => {
      const id = action.payload.id;
      const idx = id ? state.favoriteTests.findIndex((f) => f.id === id) : -1;
      if (idx >= 0) state.favoriteTests.splice(idx, 1);
      else
        state.favoriteTests.unshift({
          ...action.payload,
          id: id || `T-${Date.now()}`,
          savedAt: Date.now()
        });
    },
    setViewSetting: (state, action: PayloadAction<{ key: keyof ViewSettings; value: boolean }>) => {
      const { key, value } = action.payload;
      state.viewSettings[key] = value;
      if (key === 'showExp' && value) state.viewSettings.showAns = true;
      if (key === 'showAns' && !value) state.viewSettings.showExp = false;
    },
    setSelectedTopic: (state, action: PayloadAction<Topic>) => {
      state.selectedTopic = action.payload;
    },
    setTimerActive: (state, action: PayloadAction<boolean>) => {
      state.isTimerActive = action.payload;
    },
    decrementTimer: (state) => {
      if (state.timerSeconds > 0) state.timerSeconds -= 1;
    },
    addDoubt: (state, action: PayloadAction<Omit<Doubt, 'id' | 'status' | 'createdAt'>>) => {
      state.doubts.unshift({
        ...action.payload,
        id: `D${Date.now()}`,
        status: 'PENDING',
        createdAt: new Date().toISOString()
      });
    },
    selectDoubt: (state, action: PayloadAction<string>) => {
      state.selectedDoubtId = action.payload;
    },
    markQuestionDoubted: (state, action: PayloadAction<string>) => {
      if (!state.doubtedQuestionIds.includes(action.payload)) {
        state.doubtedQuestionIds.push(action.payload);
      }
    }
  }
});

export const {
  setExamType,
  setLearnStep,
  setLearnMode,
  setSelectionMode,
  setFilter,
  setFilters,
  toggleFilterValue,
  resetFilters,
  applyFlow,
  toggleFavoriteFlow,
  toggleFavoriteTest,
  setViewSetting,
  setSelectedTopic,
  setTimerActive,
  decrementTimer,
  addDoubt,
  selectDoubt,
  markQuestionDoubted
} = appSlice.actions;

export const store = configureStore({
  reducer: {
    app: appSlice.reducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
