import React from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { X, Eye, CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import { RootState, setViewSetting, ViewSettings } from '../store';

interface SettingsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ToggleRowProps {
  icon: React.ReactNode;
  title: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ icon, title, hint, checked, onChange }) => (
  <div className="flex items-center gap-4 py-3">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${checked ? 'border-brand/40 bg-brand/10 text-brand' : 'border-gray-800 bg-surface-1 text-text-tertiary'}`}>
      {icon}
    </div>
    <div className="flex-1">
      <p className="text-sm font-black text-white leading-tight">{title}</p>
      {hint && <p className="text-[10px] text-text-tertiary font-bold uppercase tracking-wider mt-0.5">{hint}</p>}
    </div>
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 rounded-full transition-colors ${checked ? 'bg-brand' : 'bg-surface-3'}`}
      aria-pressed={checked}
    >
      <span className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  </div>
);

export const SettingsSidebar: React.FC<SettingsSidebarProps> = ({ isOpen, onClose }) => {
  const settings = useSelector((state: RootState) => state.app.viewSettings);
  const dispatch = useDispatch();

  const set = (key: keyof ViewSettings, value: boolean) => dispatch(setViewSetting({ key, value }));

  if (!isOpen) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm sheet-overlay"
        onClick={onClose}
      />
      <aside
        className="fixed top-0 right-0 h-full w-[88%] max-w-sm bg-surface-2 z-[115] shadow-2xl border-l border-gray-800/80 sheet-slide-right"
      >
        <div className="px-5 py-5 flex items-center justify-between border-b border-gray-800/80">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Reader</p>
            <h3 className="text-lg font-black text-white tracking-tight">View settings</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-surface-3 text-text-tertiary hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary mb-2">Behaviour</p>
          <ToggleRow
            icon={<Sparkles size={18} />}
            title="Auto-show explanation"
            hint="After you pick an option"
            checked={settings.autoExp}
            onChange={(v) => set('autoExp', v)}
          />
        </div>

        <div className="px-5 py-4 border-t border-gray-800/60">
          <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary mb-2">Default reveal</p>
          <ToggleRow
            icon={<Eye size={18} />}
            title="Options"
            hint="Show the 4 MCQ choices upfront"
            checked={settings.showOpt}
            onChange={(v) => set('showOpt', v)}
          />
          <ToggleRow
            icon={<CheckCircle2 size={18} />}
            title="Correct answer"
            hint="Reveal answer without tapping"
            checked={settings.showAns}
            onChange={(v) => set('showAns', v)}
          />
          <ToggleRow
            icon={<Lightbulb size={18} />}
            title="Explanation"
            hint="Always expand the explanation"
            checked={settings.showExp}
            onChange={(v) => set('showExp', v)}
          />
        </div>

        <div className="px-5 py-4 border-t border-gray-800/60">
          <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary mb-2">Mode</p>
          <p className="text-xs text-text-secondary leading-relaxed">
            Brritto Learn shows you concept material, examples and live MCQs in one continuous flow. Tap a card&apos;s
            <span className="text-brand font-bold"> Answer </span>
            and
            <span className="text-brand font-bold"> Explain </span>
            buttons to reveal solutions, or flip those defaults on above.
          </p>
        </div>
      </aside>
    </>,
    document.body
  );
};
