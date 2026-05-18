import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Construction } from 'lucide-react';

export const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => {
  const navigate = useNavigate();
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-black tracking-tight">{title}</h2>
      </div>
      <div className="rounded-3xl border border-dashed border-gray-700 bg-surface-2/40 p-12 flex flex-col items-center text-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-status-warning/10 text-status-warning flex items-center justify-center">
          <Construction size={28} />
        </div>
        <p className="text-sm font-black uppercase tracking-widest text-white">Coming soon</p>
        <p className="text-xs text-text-tertiary max-w-xs">This section is still being designed. Check back after we wire it up.</p>
      </div>
    </div>
  );
};
