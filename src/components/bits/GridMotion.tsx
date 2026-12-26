'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BrandSlug, formatMinorBRL, getCampaignVisualGradient } from '@/lib/brand';

export interface GridMotionItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  href: string;
  amountMinor?: number;
}

/**
 * Native React adaptation of Solid Bits / React Bits Grid Motion.
 * Lazy-loaded animated multi-row gallery that pauses outside viewport and respects prefers-reduced-motion.
 */
export function GridMotion({
  items,
  brandSlug,
}: {
  items: GridMotionItem[];
  brandSlug: BrandSlug;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (e: MouseEvent) => {
      const norm = e.clientX / window.innerWidth - 0.5;
      setOffset(norm * 48);
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [inView]);

  if (items.length === 0) return null;

  const row1 = [...items, ...items].slice(0, 6);
  const row2 = [...items.slice().reverse(), ...items].slice(0, 6);

  return (
    <div ref={containerRef} className="relative overflow-hidden py-4 space-y-4">
      <div
        className="flex gap-4 transition-transform duration-500 ease-out will-change-transform"
        style={{ transform: `translate3d(${offset}px, 0, 0)` }}
      >
        {row1.map((item, idx) => (
          <Link
            key={`r1-${item.id}-${idx}`}
            href={item.href}
            className="min-w-[260px] sm:min-w-[300px] h-36 rounded-2xl p-5 flex flex-col justify-between border shrink-0 transition-transform hover:-translate-y-1"
            style={{
              background: getCampaignVisualGradient(item.category, brandSlug),
              borderColor: 'var(--border-subtle)',
            }}
          >
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full self-start bg-black/35 text-amber-200">
              {item.category}
            </span>
            <div>
              <div className="font-display font-bold text-sm text-white line-clamp-1">{item.title}</div>
              <div className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">{item.subtitle}</div>
            </div>
          </Link>
        ))}
      </div>

      <div
        className="flex gap-4 transition-transform duration-500 ease-out will-change-transform"
        style={{ transform: `translate3d(${-offset * 0.85}px, 0, 0)` }}
      >
        {row2.map((item, idx) => (
          <Link
            key={`r2-${item.id}-${idx}`}
            href={item.href}
            className="min-w-[260px] sm:min-w-[300px] h-32 rounded-2xl p-5 flex flex-col justify-between agora-surface shrink-0 hover:border-current transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                {item.category}
              </span>
              {item.amountMinor !== undefined && (
                <span className="font-mono-num text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                  {formatMinorBRL(item.amountMinor)}
                </span>
              )}
            </div>
            <div className="font-display font-bold text-sm line-clamp-2">{item.title}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
