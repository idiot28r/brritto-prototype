import React from 'react';
import { Sparkles, Zap, ArrowUpRight } from 'lucide-react';

interface ExperimentalBannerProps {
  onClick?: () => void;
  title?: string;
  description?: string;
  badge?: string;
}

export const ExperimentalBanner: React.FC<ExperimentalBannerProps> = ({
  onClick,
  title = 'Interactive Suggestions',
  description = 'AI-tuned mini-flows from your latest practice.',
  badge = 'Lab'
}) => (
  <button
    onClick={onClick}
    className="w-full text-left rounded-2xl border border-status-warning/50 bg-status-warning/10 hover:bg-status-warning/15 px-3.5 py-2.5 flex items-center gap-3 active:scale-[0.99] transition-colors"
  >
    <span className="w-9 h-9 rounded-xl bg-status-warning/20 border border-status-warning/40 text-status-warning flex items-center justify-center flex-shrink-0">
      <Sparkles size={16} fill="currentColor" strokeWidth={0} />
    </span>

    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-1.5">
        <h3 className="text-[13px] font-black tracking-tight leading-tight text-white truncate">{title}</h3>
        <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full bg-status-warning text-black text-[8px] font-black uppercase tracking-widest flex-shrink-0">
          <Zap size={8} fill="currentColor" strokeWidth={0} /> {badge}
        </span>
      </div>
      <p className="text-[10.5px] text-text-secondary font-medium leading-snug truncate">{description}</p>
    </div>

    <span className="w-7 h-7 rounded-lg bg-surface-2 border border-status-warning/40 text-status-warning flex items-center justify-center flex-shrink-0">
      <ArrowUpRight size={14} />
    </span>
  </button>
);
