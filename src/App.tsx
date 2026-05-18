import React, { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  BookOpen,
  Calendar as CalendarIcon,
  Clock,
  MessageSquare,
  Play,
  QrCode,
  Sparkles,
  Target,
  Trophy,
  Archive,
  User as UserIcon,
  Wand2
} from 'lucide-react';
import { RootState, setLearnMode, setSelectionMode } from './store';
import { HomeLearnContent } from './features/HomeLearnContent';
import { DoubtsPage, DoubtDetailPage } from './features/DoubtsPage';
import { ProfilePage, SwitchExamPage } from './features/ProfilePage';
import { ExamsCenterPage } from './features/ExamsCenterPage';
import { SubjectSelectionPage } from './features/SubjectSelectionPage';
import { PlaceholderPage } from './features/PlaceholderPage';
import { CustomTestPage } from './features/CustomTestPage';
import { CustomTestSummaryPage } from './features/CustomTestSummaryPage';
import { CustomTestRunnerPage } from './features/CustomTestRunnerPage';
import { useGlobalSettings } from './hooks/useGlobalSettings';
import { useAutoHideHeader } from './hooks/useAutoHideHeader';
import { ExperimentalBanner } from './components/ExperimentalBanner';
import { QuickFlowsSheet } from './components/QuickFlowsSheet';
import { AdDeck, AdItem } from './components/AdDeck';

const App: React.FC = () => {
  useGlobalSettings();
  return <MainShell />;
};

const scrollToFeed = () => {
  requestAnimationFrame(() => {
    const el = document.getElementById('learn-anchor');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
};

const MainShell: React.FC = () => {
  useAutoHideHeader();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [quickOpen, setQuickOpen] = useState(false);

  // Hide the bottom nav during a focused exam — and any other immersive page that
  // shouldn't compete with the runner UI.
  const immersiveRoute = location.pathname === '/custom-test/run';

  const goToFeed = () => {
    if (location.pathname !== '/') navigate('/');
    dispatch(setLearnMode(true));
    scrollToFeed();
  };

  return (
    <div className={`min-h-screen bg-surface-0 text-text-primary ${immersiveRoute ? 'pb-8' : 'pb-32'}`}>
      <Header />
      <div className="max-w-md mx-auto px-4 pt-4">
        <div key={location.pathname} className="route-transition">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/doubts" element={<DoubtsPage />} />
            <Route path="/doubts/:id" element={<DoubtDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/switch" element={<SwitchExamPage />} />
            <Route path="/exams" element={<ExamsCenterPage />} />
            <Route path="/subject" element={<SubjectSelectionPage />} />
            <Route path="/custom-test" element={<CustomTestPage />} />
            <Route path="/custom-test/summary" element={<CustomTestSummaryPage />} />
            <Route path="/custom-test/run" element={<CustomTestRunnerPage />} />
            <Route path="/years" element={<PlaceholderPage title="Year practice" />} />
            <Route path="/ai" element={<PlaceholderPage title="Brritto AI" />} />
            <Route path="/qr" element={<PlaceholderPage title="QR scanner" />} />
            <Route path="/exam-runner" element={<PlaceholderPage title="Live exam runner" />} />
            <Route path="/experiments" element={<PlaceholderPage title="Experimental features" />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </div>
      </div>
      {!immersiveRoute && <BottomNav onOpenQuick={() => setQuickOpen(true)} quickOpen={quickOpen} />}
      <QuickFlowsSheet
        isOpen={quickOpen}
        onClose={() => setQuickOpen(false)}
        onApplied={goToFeed}
      />
    </div>
  );
};

const Header: React.FC = () => {
  const user = useSelector((state: RootState) => state.app.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleBrandClick = () => {
    navigate('/');
    dispatch(setLearnMode(false));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!user) return null;

  return (
    <header
      className="sticky top-0 z-50 bg-surface-1/85 backdrop-blur-2xl border-b border-gray-800/60 transition-transform duration-200 will-change-transform"
      style={{ transform: 'translateY(var(--header-y, 0%))' }}
    >
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        <button onClick={handleBrandClick} className="flex items-center gap-2.5 group">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand to-brand-dark text-white font-black flex items-center justify-center shadow-lg shadow-brand/30 group-hover:scale-105 transition-transform">
            b
          </span>
          <span className="text-xl font-black tracking-tighter lowercase text-white">brritto</span>
        </button>

        <button onClick={() => navigate('/profile')} className="flex items-center gap-2 rounded-full bg-surface-2 border border-gray-800 pl-3 pr-1 py-1 hover:bg-surface-3 transition-colors group">
          <div className="text-right">
            <p className="text-[11px] font-black text-white leading-tight">{user.name.split(' ')[0]}</p>
            <p className="text-[9px] font-black uppercase tracking-wider text-text-tertiary">{user.examType}{user.stream ? ` · ${user.stream}` : ''}</p>
          </div>
          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-brand to-brand-dark flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <UserIcon size={15} className="text-white" />
          </span>
        </button>
      </div>
    </header>
  );
};

interface BottomNavProps {
  onOpenQuick: () => void;
  quickOpen: boolean;
}

const BottomNav: React.FC<BottomNavProps> = ({ onOpenQuick, quickOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isInLearnMode = useSelector((state: RootState) => state.app.isInLearnMode);
  const onHome = location.pathname === '/';

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4 pointer-events-none">
      <div className="max-w-md mx-auto bg-surface-3 border border-gray-600/70 rounded-3xl shadow-2xl shadow-black/60 ring-1 ring-white/10 px-2 py-1.5 pointer-events-auto">
        <div className="grid grid-cols-5 items-center">
          <NavButton
            label="Home"
            icon={<BookOpen size={20} />}
            active={onHome && !isInLearnMode && !quickOpen}
            onClick={() => {
              navigate('/');
              dispatch(setLearnMode(false));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
          <NavButton
            label="Doubts"
            icon={<MessageSquare size={20} />}
            active={location.pathname.startsWith('/doubts')}
            onClick={() => navigate('/doubts')}
          />
          <PlayNavButton active={quickOpen} onClick={onOpenQuick} />
          <NavButton
            label="AI"
            icon={<Sparkles size={20} />}
            active={location.pathname === '/ai'}
            onClick={() => navigate('/ai')}
          />
          <NavButton
            label="QR"
            icon={<QrCode size={20} />}
            active={location.pathname === '/qr'}
            onClick={() => navigate('/qr')}
          />
        </div>
      </div>
    </nav>
  );
};

interface NavButtonProps {
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({ label, icon, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-0.5 px-2 py-2 rounded-2xl transition-all ${active ? 'text-brand bg-brand/10' : 'text-text-tertiary hover:text-text-primary'}`}
  >
    {icon}
    <span className="text-[9px] font-black uppercase tracking-wider">{label}</span>
  </button>
);

interface PlayNavButtonProps {
  active: boolean;
  onClick: () => void;
}

const PlayNavButton: React.FC<PlayNavButtonProps> = ({ active, onClick }) => (
  <button
    onClick={onClick}
    aria-label="Open quick play"
    title="Quick play — recent and saved filters"
    className="flex justify-center items-center"
  >
    <span
      className={`relative flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-brand-light via-brand to-brand-dark text-white shadow-lg shadow-brand/40 ring-4 ring-surface-2 active:scale-[0.94] transition-transform ${active ? 'ring-brand-light' : ''}`}
    >
      <Play size={22} fill="currentColor" strokeWidth={0} />
    </span>
  </button>
);

const HomePage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.app.user);
  const exams = useSelector((state: RootState) => state.app.exams);
  const isInLearnMode = useSelector((state: RootState) => state.app.isInLearnMode);

  const runningExams = exams.filter((e) => e.examType === user?.examType && e.status === 'RUNNING');

  const handleScroll = useCallback(() => {
    if (isInLearnMode) return;
    if (window.scrollY > 220) dispatch(setLearnMode(true));
  }, [isInLearnMode, dispatch]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [handleScroll]);

  if (!user) return <div className="py-20 text-center text-text-tertiary">Loading…</div>;

  const openSubject = (mode: 'CHAPTER' | 'YEAR') => {
    dispatch(setSelectionMode(mode));
    navigate('/subject');
  };

  return (
    <main className="space-y-6">
      <section
        className="rounded-3xl border bg-surface-2 overflow-hidden shadow-xl shadow-black/20"
        style={{ borderColor: runningExams.length > 0 ? 'rgba(239,83,80,0.35)' : 'rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center justify-between gap-2 px-5 pt-4 pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative inline-flex">
              <Clock size={16} className={runningExams.length > 0 ? 'text-status-error' : 'text-text-tertiary'} />
              {runningExams.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-status-error rounded-full pulse-red border border-surface-2" />
              )}
            </span>
            <h2
              className={`text-[11px] font-black uppercase tracking-widest truncate ${
                runningExams.length > 0 ? 'text-status-error' : 'text-text-tertiary'
              }`}
            >
              Live exams
            </h2>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <PillButton icon={<Trophy size={10} />} label="Results" onClick={() => navigate('/exams?tab=results')} />
            <PillButton icon={<Archive size={10} />} label="Archive" onClick={() => navigate('/exams?tab=past')} />
            <PillButton icon={<CalendarIcon size={10} />} label="Upcoming" onClick={() => navigate('/exams?view=calendar')} />
          </div>
        </div>

        {runningExams.length > 0 ? (
          <div className="flex gap-3 overflow-x-auto px-5 pb-5 snap-x no-scrollbar">
            {runningExams.map((exam) => (
              <div key={exam.id} className="min-w-[270px] rounded-2xl border border-gray-800 bg-surface-1 p-4 snap-start">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-base font-black tracking-tight leading-tight text-white">{exam.title}</h3>
                    <p className="text-[10px] font-black uppercase tracking-wider text-text-tertiary mt-1">
                      {exam.subject} · {exam.participants} live
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-status-error/15 text-status-error text-[9px] font-black uppercase tracking-widest">
                    Running
                  </span>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="font-mono text-[11px] font-black text-status-error flex items-center gap-1.5">
                    <Clock size={12} /> {exam.timeInfo.split(' ')[0]}
                  </div>
                  <button
                    onClick={() => navigate('/exam-runner')}
                    className="px-3 py-1.5 rounded-xl bg-status-error text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-status-error/30 active:scale-95 transition-transform"
                  >
                    Attempt
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 pb-4 text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">
              No active exams for {user.examType} right now.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-gray-800 bg-surface-2 p-3 space-y-2.5 shadow-lg shadow-black/20">
        <header className="flex items-end justify-between px-1 pt-1">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Question bank</p>
            <h3 className="text-sm font-black tracking-tight text-white">Practice your way</h3>
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest text-text-tertiary">3 ways · same data</span>
        </header>
        <div className="grid grid-cols-3 gap-2">
          <CompactPathButton accent="brand" icon={<BookOpen size={18} />} label="Chapters" sublabel="Syllabus" onClick={() => openSubject('CHAPTER')} />
          <CompactPathButton accent="warning" icon={<Target size={18} />} label="Year / Exam" sublabel="Past papers" onClick={() => openSubject('YEAR')} />
          <CompactPathButton accent="info" icon={<Wand2 size={18} />} label="Custom" sublabel="Build a test" onClick={() => navigate('/custom-test')} />
        </div>
      </section>

      <AdDeck items={HOME_ADS} />

      <ExperimentalBanner onClick={() => navigate('/experiments')} />

      <div id="learn-anchor" className="pt-2">
        <HomeLearnContent />
      </div>
    </main>
  );
};

interface PillButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

const PillButton: React.FC<PillButtonProps> = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-gray-800 bg-surface-1 text-[9px] font-black uppercase tracking-widest text-text-secondary hover:text-white hover:border-gray-600 transition-colors"
  >
    {icon}
    {label}
  </button>
);

type CompactAccent = 'brand' | 'warning' | 'info' | 'success';

interface CompactPathButtonProps {
  accent: CompactAccent;
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  onClick: () => void;
}

const COMPACT_ACCENTS: Record<CompactAccent, { tile: string; border: string }> = {
  brand:   { tile: 'bg-brand/12 text-brand',                       border: 'hover:border-brand/40' },
  warning: { tile: 'bg-status-warning/12 text-status-warning',     border: 'hover:border-status-warning/40' },
  info:    { tile: 'bg-status-info/12 text-status-info',           border: 'hover:border-status-info/40' },
  success: { tile: 'bg-status-success/12 text-status-success',     border: 'hover:border-status-success/40' }
};

const CompactPathButton: React.FC<CompactPathButtonProps> = ({ accent, icon, label, sublabel, onClick }) => {
  const a = COMPACT_ACCENTS[accent];
  return (
    <button
      onClick={onClick}
      className={`group relative rounded-2xl border-2 border-gray-800 bg-surface-1 ${a.border} px-2.5 py-3 flex flex-col items-center text-center gap-1.5 transition-colors active:scale-[0.98]`}
    >
      <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${a.tile}`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-black uppercase tracking-tight leading-none truncate">{label}</p>
        {sublabel && (
          <p className="text-[9px] font-black uppercase tracking-widest text-text-tertiary mt-1 truncate">
            {sublabel}
          </p>
        )}
      </div>
    </button>
  );
};

/* -------------------------------------------------------------------------- */
/*  Mock ad / info deck content. Replace `background` with `image: '<url>'`    */
/*  to use a real picture once design assets are ready.                        */
/* -------------------------------------------------------------------------- */
const HOME_ADS: AdItem[] = [
  {
    id: 'ad-1',
    tag: 'New',
    title: 'SSC Live Mock Series',
    subtitle: 'Six full-length mocks every week. Starting May 21.',
    cta: 'Join',
    background:
      'linear-gradient(135deg, #4F46E5 0%, #7C7BFF 45%, #06B6D4 100%)'
  },
  {
    id: 'ad-2',
    tag: 'Offer',
    title: 'Brritto Premium · 50% off',
    subtitle: 'Unlock the full archive and every chapter through May 31.',
    cta: 'Claim',
    background:
      'linear-gradient(135deg, #F97316 0%, #EC4899 50%, #6366F1 100%)'
  },
  {
    id: 'ad-3',
    tag: 'Event',
    title: 'Doubt Night · Wednesday',
    subtitle: 'Teachers answering live, 8–10 PM. Tag your questions today.',
    cta: 'Register',
    background:
      'linear-gradient(135deg, #10B981 0%, #06B6D4 50%, #7C7BFF 100%)'
  }
];

export default App;
