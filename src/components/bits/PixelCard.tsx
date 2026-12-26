'use client';

import React, { useEffect, useRef, useState } from 'react';

interface PixelCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'gold' | 'blue' | 'emerald';
}

/**
 * Native React adaptation of Vue Bits / React Bits Pixel Card.
 * Renders subtle reactive metallic pixels on hover/focus while preserving 100% content legibility.
 */
export function PixelCard({ children, className = '', variant = 'gold' }: PixelCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !hovered) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width));
    canvas.height = Math.max(1, Math.floor(rect.height));

    const palette =
      variant === 'emerald'
        ? ['#10B981', '#6EE7B7', '#0F4C5C']
        : variant === 'blue'
          ? ['#5487FF', '#BFC5CB', '#93C5FD']
          : ['#C99B42', '#F2D48A', '#BFC5CB'];

    const gap = 14;
    const cells: { x: number; y: number; color: string; phase: number; speed: number }[] = [];
    for (let x = 6; x < canvas.width; x += gap) {
      for (let y = 6; y < canvas.height; y += gap) {
        if (Math.random() > 0.35) continue;
        cells.push({
          x,
          y,
          color: palette[Math.floor(Math.random() * palette.length)],
          phase: Math.random() * Math.PI * 2,
          speed: 0.004 + Math.random() * 0.005,
        });
      }
    }

    let rafId = 0;
    const render = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const c of cells) {
        const a = 0.04 + 0.14 * (0.5 + 0.5 * Math.sin(t * c.speed + c.phase));
        ctx.globalAlpha = a;
        ctx.fillStyle = c.color;
        ctx.fillRect(c.x, c.y, 3, 3);
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [hovered, variant]);

  return (
    <div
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
        style={{ opacity: hovered ? 1 : 0 }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
