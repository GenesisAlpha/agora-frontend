'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { BrandSlug, formatMinorBRL, getCampaignVisualGradient } from '@/lib/brand';

export interface GridMotionItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  href: string;
  image?: string | null;
  amountMinor?: number;
}

/**
 * Grid Motion v2 — native adaptation of React Bits / Solid Bits "Grid Motion"
 * (https://reactbits.dev/backgrounds/grid-motion). Continuous multi-row
 * marquee in alternating directions with per-card cursor-proximity scale and
 * lift, image-first editorial cards and edge fading. The animation loop runs
 * only while the section is on screen, stops on hidden tabs, and fully
 * disables under prefers-reduced-motion (static rows).
 */
export function GridMotion({ items, brandSlug }: { items: GridMotionItem[]; brandSlug: BrandSlug }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLDivElement[]>([]);
  const pointerRef = useRef<{ x: number; active: boolean }>({ x: 0, active: false });

  const rowCount = items.length >= 10 ? 3 : 2;
  const rows: GridMotionItem[][] = Array.from({ length: rowCount }, (_, r) => {
    const shifted = [...items.slice(r), ...items.slice(0, r)];
    return shifted;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let visible = false;
    const speeds = [0.45, -0.34, 0.28];
    const offsets = [0, 0, 0];
    let last = performance.now();
    let frame = 0;

    const rowHalfWidth = () =>
      rowsRef.current.map((row) => {
        if (!row) return 1;
        return Math.max(1, row.scrollWidth / 2);
      });

    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const halves = rowHalfWidth();

      rowsRef.current.forEach((row, idx) => {
        if (!row) return;
        offsets[idx] = (offsets[idx] + speeds[idx % speeds.length] * dt) % halves[idx];
        const dir = speeds[idx % speeds.length] > 0 ? -1 : 1;
        row.style.transform = `translate3d(${dir * Math.abs(offsets[idx])}px, 0, 0)`;
      });

      // Cursor-proximity scale on alternate frames while pointer is inside
      frame++;
      const p = pointerRef.current;
      if (p.active && frame % 2 === 0) {
        for (const row of rowsRef.current) {
          if (!row) continue;
          for (const card of Array.from(row.children) as HTMLElement[]) {
            const rect = card.getBoundingClientRect();
            const center = rect.left + rect.width / 2;
            const dx = center - p.x;
            const prox = Math.exp(-((dx * dx) / (2 * 190 ** 2)));
            const scale = 1 + prox * 0.12;
            const lift = prox * -7;
            card.style.transform = `translate3d(0, ${lift}px, 0) scale(${scale})`;
          }
        }
      } else if (!p.active && frame % 2 === 0) {
        for (const row of rowsRef.current) {
          if (!row) continue;
          for (const card of Array.from(row.children) as HTMLElement[]) {
            card.style.transform = 'translate3d(0, 0, 0) scale(1)';
          }
        }
      }

      if (visible) rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const nowVisible = Boolean(entries[0]?.isIntersecting);
        if (nowVisible && !visible) {
          visible = true;
          last = performance.now();
          rafId = requestAnimationFrame(tick);
        } else if (!nowVisible && visible) {
          visible = false;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onVisibility = () => {
      if (document.hidden) {
        visible = false;
      } else if (!visible) {
        visible = true;
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [items.length]);

  const onPointerMove = (e: React.PointerEvent) => {
    pointerRef.current = { x: e.clientX, active: true };
  };

  if (items.length === 0) return null;

  return (
    <div
      ref={containerRef}
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative overflow-hidden py-3 space-y-4 agora-marquee-mask"
      aria-label="Galeria animada de campanhas e comunidades"
    >
      {rows.map((rowItems, rowIdx) => (
        <div
          key={`row-${rowIdx}`}
          ref={(el) => {
            if (el) rowsRef.current[rowIdx] = el;
          }}
          className="flex gap-4 will-change-transform"
          style={{ transform: 'translate3d(0,0,0)' }}
        >
          {[...rowItems, ...rowItems].map((item, idx) => (
            <Link
              key={`r${rowIdx}-${item.id}-${idx}`}
              href={item.href}
              tabIndex={idx < rowItems.length ? 0 : -1}
              aria-hidden={idx >= rowItems.length ? true : undefined}
              className="relative shrink-0 w-[270px] sm:w-[300px] h-[170px] rounded-2xl overflow-hidden border agora-focus group transition-transform duration-300"
              style={{ borderColor: 'var(--border-subtle)', background: getCampaignVisualGradient(item.category, brandSlug) }}
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                />
              ) : null}
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(180deg, rgba(5,13,28,0.05) 0%, rgba(5,13,28,0.55) 55%, rgba(5,13,28,0.88) 100%)' }}
              />
              <div className="absolute inset-0 p-4 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-black/45 text-amber-200 backdrop-blur-sm">
                    {item.category}
                  </span>
                  {item.amountMinor !== undefined && (
                    <span className="text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-full bg-black/45 text-white/90 backdrop-blur-sm">
                      {formatMinorBRL(item.amountMinor)}
                    </span>
                  )}
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-white line-clamp-1 drop-shadow">{item.title}</div>
                  <div className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">{item.subtitle}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
