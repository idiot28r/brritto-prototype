import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Exam } from '../store';

interface ExamCalendarProps {
  exams: Exam[];
  selectedDate: string | null;
  onSelectDate: (iso: string | null) => void;
}

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const toIso = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const monthMatrix = (anchor: Date) => {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const startWeekday = first.getDay();
  const daysInMonth = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate();
  const cells: { date: Date | null }[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push({ date: null });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(anchor.getFullYear(), anchor.getMonth(), d) });
  while (cells.length % 7 !== 0) cells.push({ date: null });
  return cells;
};

export const ExamCalendar: React.FC<ExamCalendarProps> = ({ exams, selectedDate, onSelectDate }) => {
  const [anchor, setAnchor] = useState<Date>(() => {
    const first = exams[0]?.date ? new Date(exams[0].date) : new Date();
    return new Date(first.getFullYear(), first.getMonth(), 1);
  });

  const today = useMemo(() => new Date(), []);

  const examsByDate = useMemo(() => {
    const map = new Map<string, Exam[]>();
    exams.forEach((e) => {
      if (!e.date) return;
      const key = e.date;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    });
    return map;
  }, [exams]);

  const cells = useMemo(() => monthMatrix(anchor), [anchor]);
  const monthLabel = anchor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const goPrev = () => setAnchor(new Date(anchor.getFullYear(), anchor.getMonth() - 1, 1));
  const goNext = () => setAnchor(new Date(anchor.getFullYear(), anchor.getMonth() + 1, 1));
  const goToday = () => setAnchor(new Date(today.getFullYear(), today.getMonth(), 1));

  return (
    <div className="rounded-3xl border border-gray-800 bg-surface-2 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Schedule</p>
          <h3 className="text-base font-black text-white tracking-tight">{monthLabel}</h3>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={goToday} className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest text-text-secondary hover:text-white hover:bg-surface-3 transition-colors">
            Today
          </button>
          <button onClick={goPrev} className="p-1.5 rounded-lg text-text-tertiary hover:text-white hover:bg-surface-3 transition-colors">
            <ChevronLeft size={16} />
          </button>
          <button onClick={goNext} className="p-1.5 rounded-lg text-text-tertiary hover:text-white hover:bg-surface-3 transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAY_LABELS.map((d, i) => (
          <span key={i} className="text-center text-[9px] font-black uppercase tracking-widest text-text-tertiary py-1">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          if (!cell.date) return <span key={i} className="aspect-square" />;
          const iso = toIso(cell.date);
          const dayExams = examsByDate.get(iso) || [];
          const hasRunning = dayExams.some((e) => e.status === 'RUNNING');
          const hasUpcoming = dayExams.some((e) => e.status === 'UPCOMING');
          const hasExpired = dayExams.some((e) => e.status === 'EXPIRED');
          const isSelected = selectedDate === iso;
          const isToday = isSameDay(cell.date, today);
          return (
            <button
              key={i}
              onClick={() => onSelectDate(isSelected ? null : iso)}
              className={`aspect-square relative rounded-xl flex flex-col items-center justify-center gap-0.5 border transition-all ${
                isSelected
                  ? 'border-brand bg-brand text-white shadow-md shadow-brand/30'
                  : dayExams.length > 0
                  ? 'border-gray-700 bg-surface-1 hover:border-gray-500 text-white'
                  : 'border-transparent text-text-tertiary hover:bg-surface-1'
              }`}
            >
              <span className={`text-[11px] font-black ${isToday && !isSelected ? 'text-brand' : ''}`}>{cell.date.getDate()}</span>
              {dayExams.length > 0 && !isSelected && (
                <div className="flex items-center gap-0.5">
                  {hasRunning && <span className="w-1 h-1 rounded-full bg-status-error" />}
                  {hasUpcoming && <span className="w-1 h-1 rounded-full bg-status-info" />}
                  {hasExpired && <span className="w-1 h-1 rounded-full bg-text-tertiary" />}
                </div>
              )}
              {isToday && !isSelected && <span className="absolute bottom-1 w-3 h-[2px] rounded-full bg-brand" />}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-3 mt-3 pt-3 border-t border-gray-800/60">
        <Legend color="bg-status-error" label="Running" />
        <Legend color="bg-status-info" label="Upcoming" />
        <Legend color="bg-text-tertiary" label="Past" />
      </div>
    </div>
  );
};

const Legend: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-text-tertiary">
    <span className={`w-1.5 h-1.5 rounded-full ${color}`} /> {label}
  </span>
);
