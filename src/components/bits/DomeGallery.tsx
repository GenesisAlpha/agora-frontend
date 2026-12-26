'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, LayoutGrid } from 'lucide-react';
import { BrandSlug, formatMinorBRL, getCampaignVisualGradient } from '@/lib/brand';

export interface DomeItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  meta: string;
  href: string;
  amountMinor?: number;
}

/**
 * Native React adaptation of Vue Bits / React Bits Dome Gallery.
 * Interactive 3D spherical-perspective discovery carousel supporting pointer drag, touch swipe,
 * keyboard arrows, and an accessible flat-grid fallback mode.
 */
export function DomeGallery({ items, brandSlug }: { items: DomeItem[]; brandSlug: BrandSlug }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [accessibleGrid, setAccessibleGrid] = useState(false);
  const dragStartX = useRef<number | null>(null);

  if (items.length === 0) return null;

  const prev = () => setActiveIdx((i) => (i - 1 + items.length) % items.length);
  const next = () => setActiveIdx((i) => (i + 1) % items.length);

  function handlePointerDown(e: React.PointerEvent) {
    dragStartX.current = e.clientX;
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx > 40) prev();
    else if (dx < -40) next();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          <Compass className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>Arraste, deslize ou use as setas do teclado para explorar a galeria imersiva</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAccessibleGrid((v) => !v)}
            className="px-3 py-1.5 rounded-lg agora-surface text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            {accessibleGrid ? 'Vista Dome 3D' : 'Lista Acessível'}
          </button>
          {!accessibleGrid && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Projeto anterior"
                className="p-2 rounded-lg agora-surface hover:opacity-80 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Próximo projeto"
                className="p-2 rounded-lg agora-surface hover:opacity-80 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {accessibleGrid ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Link key={item.id} href={item.href} className="p-5 rounded-2xl agora-surface agora-card-hover block space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                {item.badge}
              </span>
              <div className="font-display font-bold text-base">{item.title}</div>
              <p className="text-xs line-clamp-2" style={{ color: 'var(--text-muted)' }}>{item.subtitle}</p>
              <div className="text-xs font-mono-num pt-1" style={{ color: 'var(--text-secondary)' }}>{item.meta}</div>
            </Link>
          ))}
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Galeria Dome de Descoberta"
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="relative h-[340px] sm:h-[360px] flex items-center justify-center overflow-hidden rounded-3xl agora-surface select-none cursor-grab active:cursor-grabbing outline-none focus-visible:ring-2"
          style={{ perspective: '1100px' }}
        >
          {items.map((item, idx) => {
            let delta = idx - activeIdx;
            if (delta > items.length / 2) delta -= items.length;
            if (delta < -items.length / 2) delta += items.length;

            const abs = Math.abs(delta);
            if (abs > 2) return null;

            const translateX = delta * 235;
            const translateZ = -abs * 120;
            const rotateY = delta * -22;
            const scale = 1 - abs * 0.14;
            const opacity = 1 - abs * 0.34;

            return (
              <div
                key={item.id}
                onClick={() => (delta !== 0 ? setActiveIdx(idx) : undefined)}
                className="absolute w-[270px] sm:w-[320px] rounded-2xl p-6 border shadow-2xl transition-all duration-500 ease-out flex flex-col justify-between h-[250px]"
                style={{
                  transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex: 20 - abs,
                  background: getCampaignVisualGradient(item.badge.toLowerCase(), brandSlug),
                  borderColor: delta === 0 ? 'var(--border-strong)' : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-black/40 text-amber-200">
                    {item.badge}
                  </span>
                  {item.amountMinor !== undefined && (
                    <span className="text-xs font-mono-num font-bold text-white/90">
                      {formatMinorBRL(item.amountMinor)}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-lg text-white leading-snug line-clamp-2">{item.title}</h3>
                  <p className="text-xs text-slate-300 line-clamp-2">{item.subtitle}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-[11px] text-slate-300 truncate">{item.meta}</span>
                  <Link
                    href={item.href}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg shrink-0"
                    style={{ background: '#C99B42', color: '#050D1C' }}
                  >
                    Explorar
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
