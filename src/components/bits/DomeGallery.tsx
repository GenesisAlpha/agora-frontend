'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, LayoutGrid } from 'lucide-react';
import { formatMinorBRL } from '@/lib/brand';

export interface DomeItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  meta: string;
  href: string;
  image?: string | null;
  amountMinor?: number;
}

/**
 * Dome Gallery v2 — native adaptation of Vue Bits / React Bits "Dome Gallery"
 * (https://vue-bits.dev/components/dome-gallery). A true 3D dome ring of
 * photographic campaign cards: continuous drag with momentum, gentle
 * auto-rotation, click-to-front snapping, keyboard arrows and an accessible
 * flat-grid fallback. Pauses off-screen and under prefers-reduced-motion.
 */
export function DomeGallery({ items }: { items: DomeItem[] }) {
  const [accessibleGrid, setAccessibleGrid] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragState = useRef({ dragging: false, lastX: 0, moved: 0 });
  const anim = useRef({
    rotation: 0,
    velocity: 0,
    target: null as number | null,
    idleAt: 0,
    visible: true,
    draggingNow: false,
  });

  const n = items.length;
  const step = n > 0 ? 360 / n : 360;

  useEffect(() => {
    if (accessibleGrid || n === 0) return;
    const stage = stageRef.current;
    if (!stage) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let frontIdx = 0;

    const apply = (rot: number) => {
      stage.style.transform = `rotateY(${rot}deg)`;
      for (let i = 0; i < n; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        let diff = (i * step + rot) % 360;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        const cos = Math.cos((diff * Math.PI) / 180);
        const abs = Math.abs(diff);
        el.style.opacity = String(Math.max(0, Math.min(1, 0.35 + cos * 0.75)));
        el.style.visibility = abs > 125 ? 'hidden' : 'visible';
        el.style.filter = `brightness(${Math.max(0.45, 0.55 + cos * 0.5)})`;
        el.style.zIndex = String(200 - Math.round(abs));
        el.style.borderColor =
          abs < step / 2 ? 'var(--border-strong)' : 'var(--border-subtle)';
      }
    };

    const tick = (now: number) => {
      const a = anim.current;
      if (a.target !== null) {
        const delta = a.target - a.rotation;
        a.rotation += delta * 0.09;
        a.velocity = 0;
        if (Math.abs(delta) < 0.05) {
          a.rotation = a.target;
          a.target = null;
        }
      } else if (!a.draggingNow && !prefersReduced) {
        if (Math.abs(a.velocity) > 0.02) {
          a.rotation += a.velocity;
          a.velocity *= 0.95;
        } else if (now > a.idleAt) {
          a.rotation -= 0.045; // gentle auto-rotation
        }
      }

      apply(a.rotation);

      // Track the front-most card for a11y status (state update only on change)
      let best = 0;
      let bestAbs = 999;
      for (let i = 0; i < n; i++) {
        let diff = (i * step + a.rotation) % 360;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        if (Math.abs(diff) < bestAbs) {
          bestAbs = Math.abs(diff);
          best = i;
        }
      }
      if (best !== frontIdx) {
        frontIdx = best;
        setActiveIdx(best);
      }

      if (a.visible) rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const vis = Boolean(entries[0]?.isIntersecting);
        const a = anim.current;
        if (vis && !a.visible) {
          a.visible = true;
          rafId = requestAnimationFrame(tick);
        } else if (!vis) {
          a.visible = false;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(stage);
    rafId = requestAnimationFrame(tick);
    apply(anim.current.rotation);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [accessibleGrid, n, step]);

  // Drag interaction on the dome viewport
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || accessibleGrid) return;
    const a = anim.current;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const down = (e: PointerEvent) => {
      a.draggingNow = true;
      dragState.current = { dragging: true, lastX: e.clientX, moved: 0 };
      a.target = null;
      stage.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const ds = dragState.current;
      if (!ds.dragging) return;
      const dx = e.clientX - ds.lastX;
      ds.lastX = e.clientX;
      ds.moved += Math.abs(dx);
      a.rotation += dx * 0.22;
      a.velocity = dx * 0.22;
    };
    const up = (e: PointerEvent) => {
      const ds = dragState.current;
      ds.dragging = false;
      a.draggingNow = false;
      a.idleAt = performance.now() + 2600;
      if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    };

    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    return () => {
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', up);
    };
  }, [accessibleGrid]);

  function snap(delta: 1 | -1) {
    const a = anim.current;
    const current = a.target ?? a.rotation;
    const k = Math.round(current / step);
    a.target = (k + delta) * step;
    a.idleAt = performance.now() + 2600;
  }

  if (n === 0) return null;

  const active = items[activeIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          <Compass className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>Arraste o domo, deslize ou use as setas — cada cartão abre a campanha</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAccessibleGrid((v) => !v)}
            className="px-3 py-1.5 rounded-lg agora-surface text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer agora-focus"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            {accessibleGrid ? 'Vista Dome 3D' : 'Lista Acessível'}
          </button>
          {!accessibleGrid && (
            <>
              <button
                type="button"
                onClick={() => snap(-1)}
                aria-label="Projeto anterior"
                className="p-2 rounded-lg agora-surface hover:opacity-80 cursor-pointer agora-focus"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => snap(1)}
                aria-label="Próximo projeto"
                className="p-2 rounded-lg agora-surface hover:opacity-80 cursor-pointer agora-focus"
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
            <Link key={item.id} href={item.href} className="p-5 rounded-2xl agora-surface agora-card-hover agora-focus block space-y-2">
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
          aria-roledescription="carrossel"
          aria-label={`Galeria Dome de Descoberta — em destaque: ${active?.title ?? ''}`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') snap(-1);
            if (e.key === 'ArrowRight') snap(1);
          }}
          className="relative h-[430px] sm:h-[450px] overflow-hidden rounded-3xl agora-surface select-none outline-none focus-visible:ring-2 agora-scroll"
          style={{ perspective: '1200px', touchAction: 'pan-y' }}
        >
          <div
            ref={stageRef}
            className="absolute left-1/2 top-1/2 -ml-[160px] -mt-[140px] w-[320px] h-[280px] sm:-ml-[170px] sm:-mt-[150px] sm:w-[340px] sm:h-[300px]"
            style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
          >
            {items.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className="absolute inset-0 rounded-2xl border overflow-hidden shadow-2xl transition-[border-color] duration-300"
                  style={{
                    transform: `rotateY(${idx * step}deg) translateZ(400px)`,
                    background: 'var(--bg-surface)',
                  }}
                >
                  <div
                    onClick={() => {
                      if (dragState.current.moved > 8) return;
                      if (!isActive) {
                        const a = anim.current;
                        a.target = -idx * step;
                        a.idleAt = performance.now() + 2600;
                      }
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={(e) => {
                        if (dragState.current.moved > 8 || !isActive) e.preventDefault();
                      }}
                      className={isActive ? 'block h-full' : 'block h-full cursor-grab'}
                      aria-label={`${item.title} — ${item.subtitle}`}
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt=""
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      ) : null}
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(185deg, rgba(5,13,28,0.12) 0%, rgba(5,13,28,0.45) 52%, rgba(5,13,28,0.92) 100%)' }}
                      />
                      <div className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-end gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-black/45 text-amber-200 backdrop-blur-sm">
                            {item.badge}
                          </span>
                          {item.amountMinor !== undefined && (
                            <span className="text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-full bg-black/45 text-white/90 backdrop-blur-sm">
                              {formatMinorBRL(item.amountMinor)}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-lg text-white leading-snug line-clamp-2 drop-shadow">
                          {item.title}
                        </h3>
                        <p className="text-[11px] text-slate-300 line-clamp-1">{item.subtitle}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-white/10">
                          <span className="text-[10px] text-slate-400 truncate">{item.meta}</span>
                          <span
                            className="text-[10px] font-bold px-2.5 py-1 rounded-lg shrink-0"
                            style={{ background: '#C99B42', color: '#050D1C' }}
                          >
                            {isActive ? 'Explorar' : 'Ver'}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active card caption */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full agora-elevated text-[11px] font-mono-num whitespace-nowrap">
            {String(activeIdx + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} — {active?.title}
          </div>
        </div>
      )}
    </div>
  );
}
