import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft, Calendar as CalendarIcon, ChevronRight, Clock, History, Layers, Trophy } from 'lucide-react';
import { RootState, Exam } from '../store';
import { ExamCalendar } from '../components/ExamCalendar';

type Tab = 'SCHEDULE' | 'RESULTS' | 'PAST';

const formatDateHeading = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

const groupExamsByDate = (exams: Exam[]) => {
  const map = new Map<string, Exam[]>();
  exams.forEach((e) => {
    const key = e.date || 'unscheduled';
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(e);
  });
  return Array.from(map.entries()).sort((a, b) => {
    if (a[0] === 'unscheduled') return 1;
    if (b[0] === 'unscheduled') return -1;
    return a[0].localeCompare(b[0]);
  });
};

export const ExamsCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const exams = useSelector((state: RootState) => state.app.exams);
  const user = useSelector((state: RootState) => state.app.user);
  const myExams = useMemo(() => exams.filter((e) => e.examType === user?.examType), [exams, user?.examType]);

  const initialTab: Tab = params.get('tab') === 'results' ? 'RESULTS' : params.get('tab') === 'past' ? 'PAST' : 'SCHEDULE';
  const [tab, setTab] = useState<Tab>(initialTab);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const dateRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!selectedDate) return;
    const node = dateRefs.current[selectedDate];
    if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [selectedDate]);

  const scheduleExams = useMemo(
    () => myExams.filter((e) => e.status === 'RUNNING' || e.status === 'UPCOMING'),
    [myExams]
  );
  const grouped = useMemo(() => groupExamsByDate(scheduleExams), [scheduleExams]);
  const pastExams = useMemo(() => myExams.filter((e) => e.status === 'EXPIRED'), [myExams]);
  const results = useMemo(() => pastExams.filter((e) => e.score !== undefined), [pastExams]);

  const filteredGroups = useMemo(() => {
    if (!selectedDate) return grouped;
    return grouped.filter(([date]) => date === selectedDate);
  }, [grouped, selectedDate]);

  return (
    <div className="space-y-5 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Live</p>
          <h2 className="text-xl font-black tracking-tight">Exams center</h2>
        </div>
      </div>

      <div className="relative grid grid-cols-3 rounded-2xl border border-gray-800 bg-surface-2 p-1">
        <span
          className="absolute top-1 bottom-1 w-[calc(33.333%-0.25rem)] rounded-xl bg-brand shadow-md shadow-brand/30 transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${tab === 'SCHEDULE' ? 0 : tab === 'RESULTS' ? 100 : 200}%)` }}
        />
        <TabButton active={tab === 'SCHEDULE'} icon={<CalendarIcon size={13} />} label="Schedule" onClick={() => setTab('SCHEDULE')} />
        <TabButton active={tab === 'RESULTS'} icon={<Trophy size={13} />} label="Results" onClick={() => setTab('RESULTS')} />
        <TabButton active={tab === 'PAST'} icon={<History size={13} />} label="Past" onClick={() => setTab('PAST')} />
      </div>

      {tab === 'SCHEDULE' && (
        <>
          <ExamCalendar exams={[...scheduleExams, ...pastExams]} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
          {selectedDate && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Showing</span>
              <span className="px-3 py-1.5 rounded-full border border-brand/40 bg-brand/10 text-brand text-[11px] font-black uppercase tracking-widest">
                {formatDateHeading(selectedDate)}
              </span>
              <button
                onClick={() => setSelectedDate(null)}
                className="ml-auto text-[10px] font-black uppercase tracking-widest text-status-warning hover:text-status-warning/80 transition-colors"
              >
                Clear
              </button>
            </div>
          )}
          <div className="space-y-5">
            {filteredGroups.length === 0 ? (
              <EmptyState icon={<CalendarIcon size={32} />} title="Nothing scheduled" hint="Try clearing the selection above." />
            ) : (
              filteredGroups.map(([date, dayExams]) => (
                <div
                  key={date}
                  ref={(el) => {
                    dateRefs.current[date] = el;
                  }}
                  className="space-y-2"
                >
                  <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary px-1">
                    {date === 'unscheduled' ? 'Date TBA' : formatDateHeading(date)}
                  </p>
                  <div className="space-y-2">
                    {dayExams.map((exam) => (
                      <ExamRow key={exam.id} exam={exam} onAttempt={() => navigate('/exam-runner')} />
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {tab === 'RESULTS' && (
        <div className="space-y-3">
          {results.length === 0 ? (
            <EmptyState icon={<Trophy size={32} />} title="No results yet" hint="Your scores will appear here once you complete a live exam." />
          ) : (
            results.map((exam) => (
              <div key={exam.id} className="rounded-3xl border border-brand/20 bg-brand/5 p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-brand text-white font-black flex items-center justify-center text-lg shadow-lg shadow-brand/30">
                    {exam.score}%
                  </div>
                  <div>
                    <h4 className="text-sm font-black tracking-tight">{exam.title}</h4>
                    <p className="text-[10px] text-text-secondary font-black uppercase tracking-wider">{exam.subject} · {exam.timeInfo}</p>
                  </div>
                </div>
                <button className="text-brand text-[10px] font-black uppercase tracking-widest border-b border-brand/40">Report</button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'PAST' && (
        <div className="space-y-3">
          {pastExams.length === 0 ? (
            <EmptyState icon={<Layers size={32} />} title="Nothing archived yet" hint="Past live exams will be listed here." />
          ) : (
            pastExams.map((exam) => <ExamRow key={exam.id} exam={exam} onAttempt={() => undefined} />)
          )}
        </div>
      )}
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; icon: React.ReactNode; label: string; onClick: () => void }> = ({ active, icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`relative z-10 flex items-center justify-center gap-1.5 py-2 text-[11px] font-black uppercase tracking-widest transition-colors ${active ? 'text-white' : 'text-text-tertiary hover:text-text-primary'}`}
  >
    {icon}
    {label}
  </button>
);

const ExamRow: React.FC<{ exam: Exam; onAttempt: () => void }> = ({ exam, onAttempt }) => (
  <div className="rounded-2xl border border-gray-800 bg-surface-2 hover:bg-surface-3 p-4 flex items-center justify-between transition-colors group">
    <div className="flex items-center gap-4">
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
          exam.status === 'RUNNING'
            ? 'bg-status-error/10 text-status-error'
            : exam.status === 'UPCOMING'
            ? 'bg-status-info/10 text-status-info'
            : 'bg-surface-3 text-text-tertiary'
        }`}
      >
        {exam.status === 'RUNNING' ? <Clock size={22} /> : <CalendarIcon size={22} />}
      </div>
      <div>
        <h4 className="text-sm font-black tracking-tight">{exam.title}</h4>
        <p className="text-[10px] text-text-secondary font-black uppercase tracking-wider mt-0.5">
          {exam.subject} · {exam.timeInfo}
        </p>
      </div>
    </div>
    {exam.status === 'RUNNING' ? (
      <button
        onClick={onAttempt}
        className="bg-status-error text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-status-error/30 active:scale-95 transition-transform"
      >
        Attempt
      </button>
    ) : (
      <ChevronRight size={20} className="text-text-tertiary group-hover:translate-x-1 transition-transform" />
    )}
  </div>
);

const EmptyState: React.FC<{ icon: React.ReactNode; title: string; hint: string }> = ({ icon, title, hint }) => (
  <div className="rounded-3xl border border-dashed border-gray-700 p-10 flex flex-col items-center text-center gap-2 text-text-tertiary">
    <div className="text-text-tertiary">{icon}</div>
    <p className="text-xs font-black uppercase tracking-widest text-white">{title}</p>
    <p className="text-[11px] max-w-[240px]">{hint}</p>
  </div>
);
