'use client';

import React, { useEffect, useRef } from 'react';

interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  glowColor?: string;
  secondaryColor?: string;
  radiusClass?: string;
}

/**
 * Border Glow v2 — native adaptation of Solid Bits "Border Glow"
 * (https://solid-bits.dev/components/border-glow) with pointer-following
 * luminance. The gradient tracks the pointer with rAF-lerped smoothing
 * (no React re-renders per move), breathes slowly when idle, and keeps
 * the champagne gold / titanium institutional palette.
 */
export function BorderGlow({
  children,
  className = '',
  innerClassName = '',
  glowColor = '#F2D48A',
  secondaryColor = '#BFC5CB',
  radiusClass = 'rounded-xl',
}: BorderGlowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ x: 50, y: 50, tx: 50, ty: 50, active: 0, tActive: 0, t: 0 });
  const rafRef = useRef(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const s = stateRef.current;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      s.x += (s.tx - s.x) * 0.14;
      s.y += (s.ty - s.y) * 0.14;
      s.active += (s.tActive - s.active) * 0.12;
      s.t += 1;

      // Slow breathing drift while idle
      const driftX = s.active < 0.02 ? 50 + Math.sin(s.t * 0.008) * 26 : s.x;
      const driftY = s.active < 0.02 ? 50 + Math.cos(s.t * 0.006) * 30 : s.y;
      const mix = Math.max(s.active, prefersReduced ? 0.85 : 0.42);

      el.style.setProperty('--agora-glow-x', `${driftX}%`);
      el.style.setProperty('--agora-glow-y', `${driftY}%`);
      el.style.setProperty('--agora-glow-mix', String(mix));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = containerRef.current;
    const s = stateRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    s.tx = ((e.clientX - rect.left) / rect.width) * 100;
    s.ty = ((e.clientY - rect.top) / rect.height) * 100;
    s.tActive = 1;
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerMove}
      onPointerLeave={() => {
        stateRef.current.tActive = 0;
      }}
      className={`relative p-[1.5px] inline-block ${radiusClass} ${className}`}
      style={
        {
          '--agora-glow-x': '50%',
          '--agora-glow-y': '50%',
          '--agora-glow-mix': '0.42',
          background: `radial-gradient(220px circle at var(--agora-glow-x) var(--agora-glow-y),
              ${glowColor} 0%, #C99B42 38%, ${secondaryColor} 72%, rgba(191,197,203,0.16) 100%)`,
          boxShadow: `0 0 34px -6px rgba(201, 155, 66, calc(0.55 * var(--agora-glow-mix))),
            0 0 14px -4px rgba(191, 197, 203, calc(0.4 * var(--agora-glow-mix)))`,
          transition: 'box-shadow 260ms ease',
        } as React.CSSProperties
      }
    >
      <div className={`${radiusClass} w-full h-full ${innerClassName}`}>{children}</div>
    </div>
  );
}
