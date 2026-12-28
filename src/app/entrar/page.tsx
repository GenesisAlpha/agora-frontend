import { Suspense } from 'react';
import { AppShell } from '@/components/AppShell';
import { AuthClient } from '@/components/AuthClient';
import { ParticleRays } from '@/components/bits/ParticleRays';
import { getRequestBrand } from '@/lib/server-brand';
import { BRAND_CONFIG } from '@/lib/brand';

export const dynamic = 'force-dynamic';

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const brand = BRAND_CONFIG[brandSlug];
  const isAgora = brandSlug === 'agora';

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* ── Cinematic side panel (desktop) ── */}
          <div
            className="hidden lg:flex lg:col-span-6 relative rounded-3xl border overflow-hidden flex-col justify-between p-10 min-h-[560px]"
            style={{
              borderColor: 'var(--border-strong)',
              background: isAgora
                ? 'linear-gradient(160deg, #0A1529 0%, #111D30 55%, #16223C 100%)'
                : 'linear-gradient(160deg, #0F4C5C 0%, #146C78 100%)',
            }}
          >
            <ParticleRays
              color={isAgora ? '#C99B42' : '#10B981'}
              particleColor={isAgora ? '#F2D48A' : '#6EE7B7'}
              originX={0.3}
              rayCount={9}
              particleCount={8000}
              introDuration={1.5}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isAgora
                  ? 'radial-gradient(46% 38% at 24% 16%, rgba(84,135,255,0.18), transparent 66%), radial-gradient(40% 34% at 80% 82%, rgba(201,155,66,0.14), transparent 64%)'
                  : 'radial-gradient(46% 38% at 24% 16%, rgba(16,185,129,0.16), transparent 66%)',
              }}
            />

            <div className="relative agora-reveal">
              {isAgora ? (
                <img
                  src="/brand/agora-logo-horizontal.png"
                  alt="AGORA CHARITY"
                  className="h-10 w-auto object-contain select-none"
                />
              ) : (
                <img
                  src="/brand/ajudar-logo-horizontal.png"
                  alt="AJUDAR CHARITY"
                  className="h-10 w-auto object-contain select-none rounded-lg"
                />
              )}
            </div>

            <div className="relative space-y-4 agora-reveal" style={{ animationDelay: '180ms' }}>
              <h2 className="font-display text-3xl font-bold text-white leading-tight max-w-md">
                {isAgora ? 'Sua comunidade está à sua espera.' : 'Solidariedade direta, com humanidade e rigor.'}
              </h2>
              <p className="text-sm text-slate-300 max-w-md leading-relaxed">
                {isAgora
                  ? 'Promotores, igrejas, associações e famílias gerenciam campanhas, comunidades e prestação de contas num único painel do ecossistema AtlasCore.'
                  : 'Campanhas de saúde, emergências, proteção animal e apoio familiar com acompanhamento público de cada contribuição confirmada.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {['Atlas ID', 'PIX Seguro', 'App Instalável', 'Acesso Seguro'].map((chip) => (
                  <span
                    key={chip}
                    className="text-[10px] font-mono-num px-2.5 py-1 rounded-lg border"
                    style={{ color: '#E2E8F0', borderColor: 'rgba(191,197,203,0.28)', background: 'rgba(5,13,28,0.35)' }}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative agora-reveal-fade" style={{ animationDelay: '320ms' }}>
              <img
                src="/brand/agora-emblem.png"
                alt=""
                aria-hidden="true"
                className="w-16 h-16 object-contain opacity-80"
              />
              <p className="text-[11px] font-mono-num mt-2" style={{ color: 'rgba(148,163,184,0.9)' }}>
                {brand.domain} · Ecossistema AtlasCore
              </p>
            </div>
          </div>

          {/* ── Auth form ── */}
          <div className="lg:col-span-6">
            <Suspense fallback={<div className="rounded-3xl p-8 agora-surface min-h-[420px]" />}>
              <AuthClient brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
            </Suspense>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
