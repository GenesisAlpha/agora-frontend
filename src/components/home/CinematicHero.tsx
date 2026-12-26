'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { ParticleRays } from '@/components/bits/ParticleRays';
import { BorderGlow } from '@/components/bits/BorderGlow';
import { AnimatedCounter } from '@/components/bits/Counter';
import { BrandSlug } from '@/lib/brand';

export interface HeroMetric {
  label: string;
  value: number;
  format?: 'integer' | 'currency_minor' | 'percent';
}

interface CinematicHeroProps {
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
  emblemAlt: string;
  metrics: HeroMetric[];
  institution: { title: string; subtitle: string; badge: string };
}

/**
 * AGORA-CREATIVE-002 — Cinematic hero.
 * Genuinely animated Particle Rays (WebGL), metallic AGORA emblem staged on
 * layered light with pointer parallax, editorial type hierarchy, staggered
 * entrance choreography and institutional trust strip. All motion respects
 * prefers-reduced-motion and the canvas pauses off-screen.
 */
export function CinematicHero({
  brandSlug,
  isPreviewHost,
  eyebrow,
  titleLead,
  titleAccent,
  subtitle,
  ctaPrimary,
  ctaSecondary,
  emblemAlt,
  metrics,
  institution,
}: CinematicHeroProps) {
  const emblemRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const isAgora = brandSlug === 'agora';

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  // Pointer parallax for the emblem stage (skipped under reduced motion)
  useEffect(() => {
    const emblem = emblemRef.current;
    const glow = glowRef.current;
    if (!emblem || !glow) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let raf = 0;
    const pos = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      pos.tx = e.clientX / window.innerWidth - 0.5;
      pos.ty = e.clientY / window.innerHeight - 0.5;
    };
    const tick = () => {
      pos.x += (pos.tx - pos.x) * 0.06;
      pos.y += (pos.ty - pos.y) * 0.06;
      emblem.style.transform = `translate3d(${pos.x * 18}px, ${pos.y * 14}px, 0)`;
      glow.style.transform = `translate3d(${pos.x * -26}px, ${pos.y * -20}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      className="relative overflow-hidden border-b"
      style={{ borderColor: 'var(--border-subtle)', background: 'var(--hero-glow)' }}
    >
      {/* Volumetric particle field */}
      <ParticleRays
        blueColor={isAgora ? '84, 135, 255' : '16, 185, 129'}
        goldColor={isAgora ? '201, 155, 66' : '15, 76, 92'}
        originX={0.78}
        originY={0.2}
      />

      {/* Deep cinematic light layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isAgora
            ? 'radial-gradient(52% 42% at 78% 24%, rgba(84,135,255,0.16), transparent 70%), radial-gradient(46% 40% at 20% 78%, rgba(201,155,66,0.12), transparent 68%), radial-gradient(60% 50% at 50% 50%, transparent 60%, rgba(5,13,28,0.55) 100%)'
            : 'radial-gradient(52% 42% at 78% 24%, rgba(16,185,129,0.14), transparent 70%), radial-gradient(46% 40% at 20% 78%, rgba(15,76,92,0.12), transparent 68%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16 lg:pt-20 pb-12 lg:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center min-h-[70vh] lg:min-h-[68vh]">
        {/* ── Editorial type column ── */}
        <div className="lg:col-span-7 space-y-7 order-2 lg:order-1">
          <div
            className="agora-reveal inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase border"
            style={{
              animationDelay: '80ms',
              background: 'var(--badge-bg)',
              color: 'var(--badge-text)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            {eyebrow}
          </div>

          <h1 className="font-display text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-[4.4rem] font-bold tracking-tight">
            <span className="agora-reveal block" style={{ animationDelay: '200ms' }}>
              {titleLead}{' '}
            </span>
            <span className="agora-reveal block" style={{ animationDelay: '340ms' }}>
              <span className={isAgora ? 'text-metallic-gold' : undefined} style={!isAgora ? { color: 'var(--accent)' } : undefined}>
                {titleAccent}
              </span>
            </span>
          </h1>

          <p
            className="agora-reveal text-base sm:text-lg leading-relaxed max-w-xl"
            style={{ animationDelay: '460ms', color: 'var(--text-secondary)' }}
          >
            {subtitle}
          </p>

          <div className="agora-reveal flex flex-wrap items-center gap-3.5 pt-1" style={{ animationDelay: '580ms' }}>
            <BorderGlow radiusClass="rounded-xl">
              <Link
                href={withBrand('/criar-campanha')}
                className="agora-btn-primary agora-sheen px-7 py-4 rounded-[10px] font-display font-bold text-sm inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {ctaPrimary}
              </Link>
            </BorderGlow>
            <Link
              href={withBrand('/explorar')}
              className="px-6 py-4 rounded-xl font-display font-semibold text-sm inline-flex items-center gap-2 agora-surface hover:border-current transition-colors agora-focus"
            >
              {ctaSecondary} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Institutional trust strip — compact pill row */}
          <div
            className="agora-reveal inline-flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11px] font-mono-num px-4 py-2.5 rounded-full border backdrop-blur-sm"
            style={{
              animationDelay: '680ms',
              color: 'var(--text-muted)',
              background: brandSlug === 'agora' ? 'rgba(10,15,28,0.5)' : 'rgba(255,255,255,0.6)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#10B981' }} />
              Webhooks PagarPiX v1 · Sandbox
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--particle-blue)' }} />
              Ecossistema AtlasCore
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
              Atlas ID
            </span>
          </div>
        </div>

        {/* ── Metallic emblem light stage ── */}
        <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col items-center">
          <div className="relative w-60 sm:w-72 lg:w-full max-w-[420px] aspect-square flex items-center justify-center">
            {/* Layered glow orbs behind the emblem */}
            <div
              ref={glowRef}
              aria-hidden="true"
              className="agora-reveal-fade absolute inset-0 will-change-transform"
              style={{ animationDelay: '200ms' }}
            >
              <div
                className="agora-hero-glow-orb absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[86%] aspect-square rounded-full blur-3xl"
                style={{ background: 'radial-gradient(circle, rgba(84,135,255,0.36) 0%, transparent 62%)' }}
              />
              <div
                className="agora-hero-glow-orb absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[64%] aspect-square rounded-full blur-2xl"
                style={{ background: 'radial-gradient(circle, rgba(201,155,66,0.42) 0%, transparent 60%)', animationDelay: '1.2s' }}
              />
            </div>

            {/* Rotating conic shimmer ring */}
            <div
              aria-hidden="true"
              className="absolute w-[92%] aspect-square rounded-full"
              style={{
                background: 'conic-gradient(from 0deg, transparent 0%, rgba(84,135,255,0.28) 12%, transparent 24%, transparent 55%, rgba(242,212,138,0.34) 66%, transparent 78%)',
                mask: 'radial-gradient(circle, transparent 71%, #000 72.5%, #000 76%, transparent 77.5%)',
                WebkitMask: 'radial-gradient(circle, transparent 71%, #000 72.5%, #000 76%, transparent 77.5%)',
                animation: 'agora-hero-glow-pulse 9s ease-in-out infinite',
              }}
            />

            {/* Transparent official metallic emblem — integrates with the light stage */}
            <div
              ref={emblemRef}
              className="agora-reveal-emblem relative w-[78%] will-change-transform"
              style={{ animationDelay: '120ms' }}
            >
              {isAgora ? (
                <img
                  src="/brand/agora-emblem.png"
                  alt={emblemAlt}
                  className="w-full h-auto object-contain select-none"
                  style={{
                    filter: 'drop-shadow(0 22px 48px rgba(84,135,255,0.22)) drop-shadow(0 10px 30px rgba(201,155,66,0.28)) drop-shadow(0 2px 6px rgba(5,13,28,0.6))',
                  }}
                />
              ) : (
                <div
                  className="w-full aspect-square rounded-[28px] flex items-center justify-center text-7xl font-black shadow-2xl"
                  style={{ background: 'linear-gradient(135deg, #0F4C5C 0%, #10B981 100%)', color: '#fff' }}
                >
                  ♥
                </div>
              )}
            </div>
          </div>

          {/* Floating institution glass card */}
          <div
            className="agora-reveal mt-3 w-full max-w-[380px] rounded-2xl border px-5 py-4 backdrop-blur-md"
            style={{
              animationDelay: '760ms',
              background: isAgora ? 'rgba(10,15,28,0.66)' : 'rgba(255,255,255,0.72)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-display font-bold" style={{ color: 'var(--text-primary)' }}>
                  {institution.title}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {institution.subtitle}
                </div>
              </div>
              <span
                className="shrink-0 whitespace-nowrap text-[11px] font-mono-num px-2.5 py-1 rounded-full border"
                style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)', borderColor: 'var(--border-strong)' }}
              >
                {institution.badge}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Live metrics bar ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <div
          className="agora-reveal grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-3xl border p-5 backdrop-blur-md"
          style={{
            animationDelay: '820ms',
            background: isAgora ? 'rgba(17,29,48,0.6)' : 'rgba(255,255,255,0.7)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {metrics.map((m) => (
            <div key={m.label} className="flex items-center gap-3 px-2 py-1">
              <span
                className="w-1 h-9 rounded-full shrink-0"
                style={{ background: 'linear-gradient(180deg, var(--accent-hover), var(--accent))' }}
              />
              <div>
                <div className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-muted)' }}>
                  {m.label}
                </div>
                <div className="text-lg font-bold">
                  <AnimatedCounter value={m.value} format={m.format} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
