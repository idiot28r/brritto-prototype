import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Check } from 'lucide-react';

interface MultiSelectSheetProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
  emptyHint?: string;
  accent?: string;
}

export const MultiSelectSheet: React.FC<MultiSelectSheetProps> = ({
  title,
  isOpen,
  onClose,
  options,
  selected,
  onToggle,
  onSelectAll,
  onClear,
  emptyHint = 'No options available',
  accent = 'var(--color-brand)'
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm sheet-overlay"
        onClick={onClose}
      />
      <div className="fixed left-0 right-0 bottom-0 z-[95] sheet-slide-up">
        <div className="mx-auto max-w-md bg-surface-2 border-t border-gray-800 rounded-t-3xl shadow-2xl flex flex-col" style={{ maxHeight: '82vh' }}>
          <div className="flex items-center justify-center pt-2 pb-1">
            <span className="w-10 h-1 bg-gray-700 rounded-full" />
          </div>
          <div className="px-5 pt-2 pb-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">Filter</p>
              <h3 className="text-lg font-black text-white tracking-tight">{title}</h3>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-surface-3 rounded-full text-text-tertiary hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="px-5 flex items-center gap-2 pb-3">
            <span className="text-[10px] font-black uppercase tracking-wider text-text-tertiary">
              {selected.length} of {options.length} selected
            </span>
            <div className="ml-auto flex gap-2">
              <button
                onClick={onSelectAll}
                className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-full border border-gray-700 hover:border-gray-500 text-text-secondary hover:text-white transition-colors"
              >
                All
              </button>
              <button
                onClick={onClear}
                disabled={selected.length === 0}
                className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-full border border-gray-700 hover:border-status-error/50 text-text-secondary hover:text-status-error transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-2 custom-scrollbar">
            {options.length === 0 ? (
              <p className="text-center text-text-tertiary text-xs py-8">{emptyHint}</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 pb-4">
                {options.map((opt) => {
                  const isSelected = selected.includes(opt);
                  return (
                    <button
                      key={opt}
                      onClick={() => onToggle(opt)}
                      className={`relative text-left px-3 py-2.5 rounded-xl border-2 transition-all text-sm font-bold leading-tight ${
                        isSelected ? 'text-white' : 'border-gray-800 bg-surface-1 text-text-secondary hover:border-gray-700'
                      }`}
                      style={isSelected ? { borderColor: accent, background: `${accent}22` } : undefined}
                    >
                      <span className="block pr-5 break-words">{opt}</span>
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: accent }}>
                          <Check size={12} className="text-white" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="px-5 py-4 border-t border-gray-800 bg-surface-2">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl font-black text-sm uppercase tracking-widest text-white shadow-lg transition-transform active:scale-[0.98]"
              style={{ background: accent, boxShadow: `0 12px 30px -10px ${accent}` }}
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
};
