'use client';

import { useEffect, useRef } from 'react';

interface ParticleRaysProps {
  blueColor?: string;
  goldColor?: string;
  className?: string;
}

/**
 * Native React adaptation of React Bits Particle Rays (?color=5487ff).
 * Combines subtle #5487FF particle blue volumetric rays with #C99B42 champagne gold accents.
 * Automatically pauses off-screen via IntersectionObserver and respects prefers-reduced-motion.
 */
export function ParticleRays({
  blueColor = '84, 135, 255',
  goldColor = '201, 155, 66',
  className = '',
}: ParticleRaysProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return; // Graceful fallback to CSS hero gradient

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true;
    let rafId = 0;

    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.9,
      speedY: 0.00018 + Math.random() * 0.00045,
      speedX: (Math.random() - 0.5) * 0.00022,
      isGold: i % 3 === 0,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const drawFrame = (t: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle volumetric light rays originating near the metallic emblem
      const originX = w * 0.72;
      const originY = h * 0.22;
      const rayCount = 7;

      for (let i = 0; i < rayCount; i++) {
        const baseAngle = -Math.PI * 0.85 + (i / (rayCount - 1)) * Math.PI * 0.75;
        const sway = prefersReduced ? 0 : Math.sin(t * 0.00035 + i * 1.1) * 0.045;
        const angle = baseAngle + sway;
        const length = Math.max(w, h) * 0.95;
        const spread = 0.065;

        const isGoldRay = i === 2 || i === 5;
        const rgb = isGoldRay ? goldColor : blueColor;
        const alpha = isGoldRay ? 0.075 : 0.085;

        const grad = ctx.createLinearGradient(
          originX,
          originY,
          originX + Math.cos(angle) * length,
          originY + Math.sin(angle) * length
        );
        grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
        grad.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.35})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);

        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(originX + Math.cos(angle - spread) * length, originY + Math.sin(angle - spread) * length);
        ctx.lineTo(originX + Math.cos(angle + spread) * length, originY + Math.sin(angle + spread) * length);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Floating luminous particles
      for (const p of particles) {
        if (!prefersReduced) {
          p.y -= p.speedY;
          p.x += p.speedX;
          if (p.y < -0.02) p.y = 1.02;
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
        }
        const twinkle = prefersReduced ? 0.55 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.0018 + p.phase));
        const rgb = p.isGold ? goldColor : blueColor;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${twinkle * 0.65})`;
        ctx.fill();
      }
    };

    const loop = (t: number) => {
      if (visible) drawFrame(t);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(loop);
      }
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [blueColor, goldColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
