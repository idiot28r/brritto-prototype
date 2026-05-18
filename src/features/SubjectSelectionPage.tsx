import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, FlaskConical, Languages, Calculator, Book, Globe, ChevronRight } from 'lucide-react';
import { RootState, setFilter, resetFilters } from '../store';

export const SubjectSelectionPage: React.FC = () => {
  const selectionMode = useSelector((state: RootState) => state.app.selectionMode);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const subjects = [
    { name: 'Physics', icon: FlaskConical, accent: 'text-status-info bg-status-info/10' },
    { name: 'Math', icon: Calculator, accent: 'text-status-warning bg-status-warning/10' },
    { name: 'English', icon: Languages, accent: 'text-brand bg-brand/10' },
    { name: 'Biology', icon: Book, accent: 'text-status-success bg-status-success/10' },
    { name: 'Chemistry', icon: FlaskConical, accent: 'text-status-error bg-status-error/10' },
    { name: 'GK', icon: Globe, accent: 'text-brand-light bg-brand-light/10' }
  ];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">
            {selectionMode === 'CHAPTER' ? 'Chapter practice' : 'Year practice'}
          </p>
          <h2 className="text-xl font-black tracking-tight">Pick a subject</h2>
        </div>
      </div>

      <div className="grid gap-3">
        {subjects.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.name}
              onClick={() => {
                dispatch(resetFilters());
                dispatch(setFilter({ key: 'subjects', values: [s.name] }));
                navigate('/');
                setTimeout(() => window.scrollTo({ top: 600, behavior: 'smooth' }), 50);
              }}
              className="rounded-3xl border border-gray-800 bg-surface-2 hover:border-brand/50 p-5 flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${s.accent} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={28} />
                </div>
                <div className="text-left">
                  <h4 className="text-base font-black uppercase tracking-tight">{s.name}</h4>
                  <p className="text-[10px] text-text-secondary font-bold uppercase tracking-wider opacity-70">Open in learn feed</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-text-tertiary group-hover:text-brand group-hover:translate-x-1 transition-all" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
