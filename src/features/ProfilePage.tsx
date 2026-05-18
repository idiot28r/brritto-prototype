import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ArrowLeft, Edit3, Settings, LogOut, ChevronRight, Award, Flame, Target, BookOpen, Check } from 'lucide-react';
import { RootState, setExamType } from '../store';

export const ProfilePage: React.FC = () => {
  const user = useSelector((state: RootState) => state.app.user);
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div className="text-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Account</p>
          <h2 className="text-lg font-black tracking-tight">Profile</h2>
        </div>
        <button className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <Settings size={20} />
        </button>
      </div>

      <div className="rounded-3xl border border-gray-800 bg-surface-2 p-6 flex flex-col items-center text-center space-y-4">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand to-brand-dark flex items-center justify-center text-4xl font-black text-white shadow-2xl shadow-brand/30 border-4 border-surface-1">
            {user.name[0]}
          </div>
          <button className="absolute bottom-0 right-0 p-2 rounded-full bg-brand text-white border-2 border-surface-2 shadow-lg">
            <Edit3 size={12} />
          </button>
        </div>
        <div>
          <h3 className="text-xl font-black text-white">{user.name}</h3>
          <p className="text-xs text-text-secondary mt-0.5">{user.email}</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-brand/10 border border-brand/30">
          <Award size={14} className="text-brand" />
          <span className="text-[10px] font-black uppercase tracking-widest text-brand">{user.packageTier} plan</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat icon={<Flame size={18} className="text-status-error" />} value={String(user.streak)} label="Streak" />
        <Stat icon={<Target size={18} className="text-status-success" />} value="1,247" label="Solved" />
        <Stat icon={<BookOpen size={18} className="text-brand" />} value="15" label="Chapters" />
      </div>

      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary px-1">Learning path</p>
        <button
          onClick={() => navigate('/profile/switch')}
          className="w-full rounded-3xl border border-gray-800 bg-surface-2 hover:border-brand/50 p-5 flex items-center justify-between transition-colors"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand text-white flex items-center justify-center text-lg font-black shadow-lg shadow-brand/30">
              {user.examType[0]}
            </div>
            <div className="text-left">
              <p className="text-base font-black uppercase tracking-tight">{user.examType}</p>
              <p className="text-xs text-text-secondary">{user.stream || 'General'} stream</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-text-tertiary" />
        </button>
      </div>

      <button className="w-full flex items-center justify-center gap-2 py-4 text-status-error text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-status-error/10 transition-colors">
        <LogOut size={16} /> Logout
      </button>
    </div>
  );
};

const Stat: React.FC<{ icon: React.ReactNode; value: string; label: string }> = ({ icon, value, label }) => (
  <div className="rounded-2xl border border-gray-800 bg-surface-2 py-4 flex flex-col items-center gap-1">
    {icon}
    <span className="text-base font-black text-white">{value}</span>
    <span className="text-[9px] font-black uppercase tracking-wider text-text-tertiary">{label}</span>
  </div>
);

export const SwitchExamPage: React.FC = () => {
  const user = useSelector((state: RootState) => state.app.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const options: { type: 'SSC' | 'HSC' | 'Admission' | 'Job'; label: string; desc: string }[] = [
    { type: 'SSC', label: 'SSC', desc: 'Secondary School Certificate' },
    { type: 'HSC', label: 'HSC', desc: 'Higher Secondary Certificate' },
    { type: 'Admission', label: 'Admission', desc: 'University entrance tests' },
    { type: 'Job', label: 'Job', desc: 'Recruitment & competitive exams' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/profile')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Change</p>
          <h2 className="text-xl font-black tracking-tight">Switch exam</h2>
        </div>
      </div>

      <div className="grid gap-3">
        {options.map((opt) => {
          const isActive = user?.examType === opt.type;
          return (
            <button
              key={opt.type}
              onClick={() => {
                dispatch(setExamType({ type: opt.type, stream: opt.type === 'HSC' ? 'Science' : undefined }));
                navigate('/');
              }}
              className={`text-left rounded-3xl border-2 p-5 transition-all ${isActive ? 'border-brand bg-brand/5' : 'border-gray-800 bg-surface-2 hover:border-gray-700'}`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-base font-black uppercase tracking-tight">{opt.label}</h4>
                  <p className="text-xs text-text-secondary mt-1">{opt.desc}</p>
                </div>
                {isActive && (
                  <span className="w-6 h-6 rounded-full bg-brand text-white flex items-center justify-center">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
