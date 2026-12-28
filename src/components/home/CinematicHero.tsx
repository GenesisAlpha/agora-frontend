'use client';

import Link from 'next/link';
import Image from 'next/image';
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
  metrics: HeroMetric[];
  institution: { title: string; subtitle: string; badge: string };
}

/**
 * AGORA-CREATIVE-003 — Cinematic hero v3.
 * AGORA: the "Coração de Fitas Metálicas Abraçadas" render (provided by the
 * project owner) becomes a full-bleed photographic stage, color-graded into
 * the Midnight world through layered navy overlays, with the Raycast-style
 * ParticleRays v3 rising in champagne gold from beneath the heart. The
 * official logo remains in the header/footer — only the hero visual changes.
 * AJUDAR: keeps its identity stage (emerald rays + heart emblem).
 * All motion respects prefers-reduced-motion; canvases pause off-screen.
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
  metrics,
  institution,
}: CinematicHeroProps) {
  const emblemRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const isAgora = brandSlug === 'agora';

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  // Pointer parallax for the AJUDAR emblem stage (skipped under reduced motion)
  useEffect(() => {
    if (isAgora) return;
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
  }, [isAgora]);

  return (
    <section
      className="relative overflow-hidden border-b"
      style={{ borderColor: 'var(--border-subtle)', background: 'var(--hero-glow)' }}
    >
      {isAgora ? (
        <>
          {/* ── Full-bleed "Coração de Fitas Metálicas" photographic stage ──
              Desktop: full render; Mobile: dedicated portrait crop centered
              on the heart so the sculpture silhouette stays readable. */}
          <div className="absolute inset-0" aria-hidden="true">
            <Image
              src="/brand/agora-hero-coracao-mobile.webp"
              alt=""
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              quality={88}
              className="agora-hero-photo object-cover lg:hidden"
            />
            <Image
              src="/brand/agora-hero-coracao.webp"
              alt=""
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              quality={90}
              className="agora-hero-photo object-cover hidden lg:block"
            />
          </div>

          {/* Midnight color grade — protects the type column and blends the
              teal render edges into the brand navy without dimming the heart. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden lg:block"
            style={{
              background:
                'linear-gradient(96deg, rgba(5,13,28,0.95) 0%, rgba(5,13,28,0.78) 24%, rgba(5,13,28,0.30) 47%, rgba(5,13,28,0.16) 68%, rgba(5,13,28,0.42) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 lg:hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,13,28,0.88) 0%, rgba(5,13,28,0.62) 26%, rgba(5,13,28,0.34) 50%, rgba(5,13,28,0.22) 68%, rgba(5,13,28,0.68) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(72% 62% at 62% 38%, transparent 34%, rgba(5,13,28,0.34) 72%, rgba(5,13,28,0.86) 100%), linear-gradient(to top, rgba(5,13,28,0.40) 0%, transparent 22%)',
            }}
          />

          {/* ── Particle Rays v3 — champagne-gold shafts from beneath the heart ── */}
          <ParticleRays
            color="#C99B42"
            particleColor="#F2D48A"
            originX={0.62}
            angle={0}
            rayCount={12}
            particleCount={14000}
            intensity={1.1}
            intro
            introDuration={1.7}
          />
        </>
      ) : (
        <>
          {/* Volumetric particle field (AJUDAR emerald) */}
          <ParticleRays
            color="#10B981"
            particleColor="#6EE7B7"
            originX={0.78}
            rayCount={10}
            particleCount={9000}
            intro
            introDuration={1.6}
          />

          {/* Deep cinematic light layers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(46% 38% at 24% 16%, rgba(16,185,129,0.16), transparent 66%), radial-gradient(40% 34% at 80% 82%, rgba(15,76,92,0.12), transparent 64%)',
            }}
          />
        </>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16 lg:pt-20 pb-12 lg:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center min-h-[70vh] lg:min-h-[68vh]">
        {/* ── Editorial type column ── */}
        <div className={isAgora ? 'lg:col-span-7 space-y-7 order-1' : 'lg:col-span-7 space-y-7 order-2 lg:order-1'}>
          <div
            className="agora-reveal inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase border"
            style={{
              animationDelay: '80ms',
              background: isAgora ? 'rgba(10,15,28,0.72)' : 'var(--badge-bg)',
              color: 'var(--badge-text)',
              borderColor: 'var(--border-strong)',
              backdropFilter: 'blur(8px)',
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
              background: brandSlug === 'agora' ? 'rgba(10,15,28,0.66)' : 'rgba(255,255,255,0.6)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#10B981' }} />
              Pagamento seguro via PIX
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

        {/* ── Visual column ── */}
        {isAgora ? (
          /* The heart render is the stage — only the floating glass card remains */
          <div className="lg:col-span-5 order-2 flex flex-col justify-end items-center lg:items-end">
            <div
              className="agora-reveal w-full max-w-[380px] rounded-2xl border px-5 py-4 backdrop-blur-md"
              style={{
                animationDelay: '760ms',
                background: 'rgba(10,15,28,0.6)',
                borderColor: 'var(--border-strong)',
                boxShadow: '0 22px 60px rgba(5,13,28,0.45)',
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
        ) : (
          /* ── AJUDAR metallic emblem light stage (identity preserved) ── */
          <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col items-center">
            <div className="relative w-60 sm:w-72 lg:w-full max-w-[420px] aspect-square flex items-center justify-center">
              <div
                ref={glowRef}
                aria-hidden="true"
                className="agora-reveal-fade absolute inset-0 will-change-transform"
                style={{ animationDelay: '200ms' }}
              >
                <div
                  className="agora-hero-glow-orb absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[86%] aspect-square rounded-full blur-3xl"
                  style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.30) 0%, transparent 62%)' }}
                />
                <div
                  className="agora-hero-glow-orb absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[64%] aspect-square rounded-full blur-2xl"
                  style={{ background: 'radial-gradient(circle, rgba(110,231,183,0.34) 0%, transparent 60%)', animationDelay: '1.2s' }}
                />
              </div>

              <div
                aria-hidden="true"
                className="absolute w-[92%] aspect-square rounded-full"
                style={{
                  background: 'conic-gradient(from 0deg, transparent 0%, rgba(16,185,129,0.28) 12%, transparent 24%, transparent 55%, rgba(110,231,183,0.34) 66%, transparent 78%)',
                  mask: 'radial-gradient(circle, transparent 71%, #000 72.5%, #000 76%, transparent 77.5%)',
                  WebkitMask: 'radial-gradient(circle, transparent 71%, #000 72.5%, #000 76%, transparent 77.5%)',
                  animation: 'agora-hero-glow-pulse 9s ease-in-out infinite',
                }}
              />

              <div
                ref={emblemRef}
                className="agora-reveal-emblem relative w-[86%] will-change-transform"
                style={{ animationDelay: '120ms' }}
              >
                <div
                  className="w-full rounded-[28px] p-5 flex items-center justify-center shadow-2xl border"
                  style={{
                    background: 'linear-gradient(135deg, #071E24 0%, #0F4C5C 60%, #10B981 100%)',
                    borderColor: 'rgba(110,231,183,0.35)',
                  }}
                >
                  <img
                    src="/brand/ajudar-logo-horizontal.png"
                    alt="AJUDAR CHARITY"
                    className="w-full h-auto object-contain select-none"
                  />
                </div>
              </div>
            </div>

            <div
              className="agora-reveal mt-3 w-full max-w-[380px] rounded-2xl border px-5 py-4 backdrop-blur-md"
              style={{
                animationDelay: '760ms',
                background: 'rgba(255,255,255,0.72)',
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
        )}
      </div>

      {/* ── Live metrics bar ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <div
          className="agora-reveal grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-3xl border p-5 backdrop-blur-md"
          style={{
            animationDelay: '820ms',
            background: isAgora ? 'rgba(17,29,48,0.72)' : 'rgba(255,255,255,0.7)',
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
