import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface AdItem {
  id: string;
  title: string;
  subtitle?: string;
  /** Optional image url; if absent, `background` is used. */
  image?: string;
  background?: string;
  /** Optional tag in the top-left corner. */
  tag?: string;
  cta?: string;
  onClick?: () => void;
}

interface AdDeckProps {
  items: AdItem[];
  caption?: string;
}

/**
 * Horizontal, snap-scrolling deck of full-bleed cards (ads, announcements,
 * info). Plays nicely on mobile: thumb swipe lands cleanly on the next card.
 */
export const AdDeck: React.FC<AdDeckProps> = ({ items, caption }) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScroll = () => {
      const w = el.clientWidth;
      const idx = Math.round(el.scrollLeft / Math.max(1, w));
      setActive(idx);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="space-y-2">
      {caption && (
        <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary px-1">{caption}</p>
      )}
      <div
        ref={scrollerRef}
        className="-mx-4 px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1"
      >
        {items.map((item) => (
          <button
            key={item.id}
            onClick={item.onClick}
            className="snap-center min-w-[88%] sm:min-w-[280px] rounded-2xl text-left relative overflow-hidden h-[120px] flex-shrink-0 active:scale-[0.99] transition-transform"
            style={{
              background: item.image ? `center / cover no-repeat url("${item.image}"), ${item.background || '#1F2230'}` : item.background || '#1F2230'
            }}
          >
            {/* Readability scrim */}
            <span className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/35 to-transparent" />
            <span className="absolute inset-0 ring-1 ring-white/10 rounded-2xl" />
            <div className="relative h-full flex flex-col justify-between p-3.5">
              <div className="flex items-start justify-between gap-2">
                {item.tag ? (
                  <span className="px-2 py-0.5 rounded-full bg-black/40 text-white text-[9px] font-black uppercase tracking-widest backdrop-blur-sm">
                    {item.tag}
                  </span>
                ) : (
                  <span />
                )}
                {item.cta && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-black text-[10px] font-black uppercase tracking-widest shadow-md">
                    {item.cta} <ArrowUpRight size={11} />
                  </span>
                )}
              </div>
              <div className="text-white">
                <h4 className="text-sm font-black tracking-tight leading-tight drop-shadow-md">{item.title}</h4>
                {item.subtitle && (
                  <p className="text-[11px] text-white/85 mt-0.5 leading-snug drop-shadow line-clamp-2">
                    {item.subtitle}
                  </p>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
      {items.length > 1 && (
        <div className="flex justify-center gap-1.5 pt-0.5">
          {items.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${i === active ? 'w-5 bg-brand' : 'w-1.5 bg-gray-700'}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};
