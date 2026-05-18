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
    className="experimental-banner group relative w-full text-left rounded-2xl overflow-hidden px-3.5 py-2.5 active:scale-[0.99] transition-transform"
  >
    <div className="absolute inset-0 -z-10 experimental-banner-gradient" />
    <div className="absolute inset-0 -z-10 experimental-banner-shine" />

    <div className="flex items-center gap-3">
      <span className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur border border-white/25 flex items-center justify-center flex-shrink-0 shadow-md">
        <Sparkles size={16} fill="white" strokeWidth={0} className="text-white drop-shadow" />
      </span>

      <div className="flex-1 min-w-0 text-white">
        <div className="flex items-center gap-1.5">
          <h3 className="text-[13px] font-black tracking-tight leading-tight truncate">{title}</h3>
          <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full bg-black/25 backdrop-blur text-white text-[8px] font-black uppercase tracking-widest flex-shrink-0">
            <Zap size={8} fill="white" strokeWidth={0} /> {badge}
          </span>
        </div>
        <p className="text-[10.5px] text-white/85 font-medium leading-snug truncate">{description}</p>
      </div>

      <span className="w-7 h-7 rounded-lg bg-black/20 backdrop-blur text-white flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform flex-shrink-0">
        <ArrowUpRight size={14} />
      </span>
    </div>
  </button>
);
