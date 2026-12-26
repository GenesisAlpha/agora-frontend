'use client';

import React, { useEffect, useRef, useState } from 'react';

interface PixelCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'gold' | 'blue' | 'emerald';
}

const PALETTES: Record<NonNullable<PixelCardProps['variant']>, string[]> = {
  emerald: ['#10B981', '#6EE7B7', '#0F4C5C'],
  blue: ['#5487FF', '#BFC5CB', '#93C5FD'],
  gold: ['#F2D48A', '#C99B42', '#BFC5CB'],
};

/**
 * Pixel Card v2 — native adaptation of Vue Bits / React Bits "Pixel Card"
 * (https://vue-bits.dev/components/pixel-card). A systematic pixel grid lights
 * up around the pointer with a gaussian falloff, plus an expanding ripple on
 * pointer entry. Canvas runs only while hovered (or during a ripple),
 * respects prefers-reduced-motion (renders a single faint static frame) and
 * never occludes content, links or focus states.
 */
export function PixelCard({ children, className = '', variant = 'gold' }: PixelCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState(false);
  const rippleSeedRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const palette = PALETTES[variant];

    let rafId = 0;
    let dpr = 1;
    let width = 0;
    let height = 0;
    let pointerX = -1;
    let pointerY = -1;
    let ripples: { x: number; y: number; start: number }[] = [];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const cell = 11;
      const revealRadius = 130;

      ripples = ripples.filter((r) => t - r.start < 900);

      for (let x = 5; x < width; x += cell) {
        for (let y = 5; y < height; y += cell) {
          const idx = (Math.floor(x / cell) * 7 + Math.floor(y / cell) * 13) % palette.length;
          let alpha = 0.03 + 0.045 * (0.5 + 0.5 * Math.sin(t * 0.0012 + x * 0.05 + y * 0.03));

          // Pointer proximity reveal (gaussian falloff)
          if (pointerX >= 0) {
            const dx = x - pointerX;
            const dy = y - pointerY;
            const d2 = dx * dx + dy * dy;
            const prox = Math.exp(-d2 / (2 * (revealRadius * 0.55) ** 2));
            alpha += prox * 0.5;
          }

          // Entry ripples (expanding rings)
          for (const r of ripples) {
            const dx = x - r.x;
            const dy = y - r.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            const age = (t - r.start) / 900;
            const ring = Math.abs(d - age * revealRadius * 1.8);
            if (ring < 26) alpha += (1 - ring / 26) * (1 - age) * 0.55;
          }

          alpha = Math.min(alpha, 0.85);
          if (alpha < 0.02) continue;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = palette[idx];
          ctx.fillRect(x, y, 3.2, 3.2);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      if (rippleSeedRef.current) {
        ripples.push({ x: rippleSeedRef.current.x, y: rippleSeedRef.current.y, start: t });
        rippleSeedRef.current = null;
      }
      draw(t);
      const rippleActive = ripples.some((r) => t - r.start < 900);
      if (hovered || rippleActive) rafId = requestAnimationFrame(loop);
    };

    resize();
    if (prefersReduced) {
      pointerX = width / 2;
      pointerY = height / 2;
      draw(1200);
    } else {
      rafId = requestAnimationFrame(loop);
    }

    const onEnter = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      ripples.push({ x: pointerX, y: pointerY, start: performance.now() });
    };
    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };
    const onLeave = () => {
      pointerX = -1;
      pointerY = -1;
      ripples = [];
    };

    if (prefersReduced) {
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerleave', onLeave);
    } else {
      container.addEventListener('pointerenter', onEnter);
      container.addEventListener('pointermove', onMove);
      container.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('pointerenter', onEnter);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      ctx.clearRect(0, 0, width, height);
    };
  }, [hovered, variant]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className={`relative overflow-hidden rounded-2xl agora-surface agora-card-hover ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full transition-opacity duration-300"
        style={{ opacity: hovered ? 1 : 0.45 }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
