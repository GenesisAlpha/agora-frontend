import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BadgeCheck,
  Clock,
  Heart,
  Infinity as InfinityIcon,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { BorderGlow } from '@/components/bits/BorderGlow';
import { AnimatedCounter, CampaignCountdown } from '@/components/bits/Counter';
import { CampaignActionsClient } from '@/components/CampaignActionsClient';
import { CampaignGallery } from '@/components/CampaignGallery';
import { MobileContributeBar } from '@/components/MobileContributeBar';
import {
  apiFetchServer,
  getCampaignDurationType,
  normalizeGalleryImages,
  resolveMediaUrl,
} from '@/lib/api';
import { BRAND_CONFIG, calcProgressPercent, formatMinorBRL, getCampaignVisualGradient } from '@/lib/brand';
import { getRequestBrand } from '@/lib/server-brand';
import { sanitizeCampaignTitle, sanitizeDisplayText } from '@/lib/demo-campaigns';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await apiFetchServer<{ campaign: any }>('/api/v1/campaigns/micaela', {
    brand: 'ajudar',
  });
  const c = data?.campaign;
  const brand = BRAND_CONFIG.ajudar;
  const title = c ? sanitizeCampaignTitle(c.title) : 'Micaela & Elisa';
  const description =
    c?.subtitle ||
    c?.whatsapp_summary ||
    'Campanha solidária preservada na plataforma Ajudar.Charity com transparência e pagamento seguro via PIX.';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: brand.name,
      type: 'article',
    },
  };
}

export default async function MicaelaCampaignPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { isPreviewHost } = await getRequestBrand(searchParams);
  const brandSlug = 'ajudar' as const;
  const brand = BRAND_CONFIG.ajudar;

  const data = await apiFetchServer<{ campaign: any }>('/api/v1/campaigns/micaela', {
    brand: brandSlug,
  });

  if (!data?.campaign) {
    return (
      <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider agora-surface">
            Ajudar.Charity · Campanha Solidária
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Campanha Micaela</h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Esta campanha está a ser sincronizada com a base de dados oficial. Volte dentro de instantes ou explore as demais causas solidárias em Ajudar.Charity.
          </p>
          <Link
            href="/explorar?brand=ajudar"
            className="inline-flex items-center gap-2 agora-btn-primary px-6 py-3 rounded-xl text-xs font-bold"
          >
            Explorar causas solidárias
          </Link>
        </div>
      </AppShell>
    );
  }

  const c = {
    ...data.campaign,
    title: sanitizeCampaignTitle(data.campaign.title),
    organization_name: sanitizeCampaignTitle(data.campaign.organization_name || 'Ajudar.Charity'),
  };

  // Strict honesty: NEVER invent historical contribution amounts — render exact DB confirmed amount only.
  const confirmedAmountMinor = Number(c.confirmed_amount_minor || 0);
  const confirmedCount = Number(c.confirmed_count || 0);
  const pct = calcProgressPercent(confirmedAmountMinor, c.goal_amount_minor);
  const durationType = getCampaignDurationType(c);
  const galleryImages = normalizeGalleryImages(c);
  const heroCover = resolveMediaUrl(c.cover_image_url) || galleryImages[0]?.src || null;

  const makeContributeHref = (amountMinor?: number) => {
    const qs = new URLSearchParams();
    qs.set('brand', 'ajudar');
    if (amountMinor) qs.set('amount', String(amountMinor));
    return `/contribuir/${c.slug}?${qs.toString()}`;
  };

  const organizerHref = c.organization_slug
    ? `/organizacoes/${c.organization_slug}?brand=ajudar`
    : '/organizacoes?brand=ajudar';

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      {/* Cover Band */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="relative h-[44vh] min-h-[320px] max-h-[500px]">
          {heroCover ? (
            <img
              src={heroCover}
              alt={c.title}
              referrerPolicy="no-referrer"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0" style={{ background: getCampaignVisualGradient(c.category || 'saude', brandSlug) }} />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(185deg, rgba(13,43,52,0.18) 0%, rgba(13,43,52,0.48) 50%, var(--bg-page) 100%)',
            }}
          />
        </div>
      </section>

      <MobileContributeBar
        href={makeContributeHref()}
        label="Apoiar via PIX"
        amountMinor={confirmedAmountMinor}
        progressPercent={c.goal_amount_minor ? pct : 0}
      />

      <article className="max-w-7xl mx-auto px-4 sm:px-6 -mt-24 sm:-mt-32 relative z-10 pb-28 lg:pb-16 space-y-12">
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4 agora-reveal">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="px-3 py-1 rounded-full font-bold uppercase tracking-wider"
                style={{ background: '#0F4C5C', color: '#FFFFFF' }}
              >
                {c.category || 'solidariedade'}
              </span>
              <span className="px-3 py-1 rounded-full font-medium agora-surface inline-flex items-center gap-1">
                {durationType === 'permanent' ? (
                  <>
                    <InfinityIcon className="w-3.5 h-3.5" /> Iniciativa Contínua
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5" /> Campanha Solidária
                  </>
                )}
              </span>
              <span className="px-3 py-1 rounded-full font-semibold agora-surface">
                Ajudar.Charity
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] max-w-3xl">
              {c.title}
            </h1>
            {c.subtitle && (
              <p className="text-base sm:text-lg max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
                {c.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm pt-2" style={{ color: 'var(--text-secondary)' }}>
              <Link href={organizerHref} className="inline-flex items-center gap-1.5 font-semibold hover:underline">
                <BadgeCheck className="w-4 h-4 text-emerald-600" />
                {c.organization_name}
              </Link>
              {c.beneficiary_name && (
                <span className="inline-flex items-center gap-1.5">
                  <UserCircle2 className="w-4 h-4" /> Beneficiário: <strong>{c.beneficiary_name}</strong>
                </span>
              )}
              {c.promoter_name && (
                <span className="inline-flex items-center gap-1.5">
                  Promotor: <strong>{sanitizeCampaignTitle(c.promoter_name)}</strong>
                </span>
              )}
              {c.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {c.location}
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-10">
            {galleryImages.length > 0 && (
              <CampaignGallery images={galleryImages} badge={`${galleryImages.length} fotos`} />
            )}

            <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-4">
              <h2 className="font-display text-lg font-bold">História &amp; Propósito</h2>
              <div
                className="text-sm sm:text-base leading-relaxed whitespace-pre-line"
                style={{ color: 'var(--text-secondary)' }}
              >
                {c.story}
              </div>
            </section>

            {(c.updates || []).length > 0 && (
              <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
                <h2 className="font-display text-lg font-bold">Atualizações da Campanha</h2>
                <div className="space-y-4">
                  {(c.updates || []).map((u: any) => (
                    <div key={u.id} className="p-4 rounded-2xl agora-elevated space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-sm">{u.title}</h3>
                        <span className="text-[11px] font-mono-num shrink-0" style={{ color: 'var(--text-muted)' }}>
                          {new Date(u.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {u.body}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent)' }} /> Transparência &amp; Prestação de Contas
                </h2>
                <span className="text-[11px] font-mono-num px-2.5 py-0.5 rounded-full agora-elevated">
                  Confirmação automática via PIX
                </span>
              </div>
              {c.transparency_note ? (
                <p className="text-xs sm:text-sm leading-relaxed p-3.5 rounded-xl agora-elevated" style={{ color: 'var(--text-secondary)' }}>
                  {sanitizeDisplayText(c.transparency_note)}
                </p>
              ) : (
                <p className="text-xs sm:text-sm leading-relaxed p-3.5 rounded-xl agora-elevated" style={{ color: 'var(--text-secondary)' }}>
                  Todos os valores apresentados nesta página refletem exclusivamente contribuições confirmadas via PIX na plataforma, sem estimativas nem valores inventados.
                </p>
              )}

              {(c.recentContributions || []).length > 0 && (
                <div className="space-y-2.5">
                  {(c.recentContributions || []).map((ct: any) => (
                    <div key={ct.id} className="p-3.5 rounded-xl agora-elevated flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-bold">{ct.display_name}</div>
                        {ct.message && <p className="mt-0.5" style={{ color: 'var(--text-muted)' }}>{ct.message}</p>}
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono-num font-bold text-sm">{formatMinorBRL(ct.amount_minor)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sticky Contribution Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl p-6 agora-surface shadow-2xl space-y-6">
              <div className="space-y-2.5">
                <div className="text-xs uppercase font-bold tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Valor Confirmado na Plataforma
                </div>
                <div className="text-3xl font-extrabold">
                  <AnimatedCounter value={confirmedAmountMinor} format="currency_minor" />
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {c.goal_amount_minor ? (
                    <>
                      de {formatMinorBRL(c.goal_amount_minor)} (<AnimatedCounter value={pct} format="percent" />) ·{' '}
                      <AnimatedCounter value={confirmedCount} /> apoios
                    </>
                  ) : (
                    <>
                      <AnimatedCounter value={confirmedCount} /> apoios confirmados
                    </>
                  )}
                </div>

                <div className="w-full h-2.5 rounded-full overflow-hidden mt-2" style={{ background: 'var(--bg-elevated)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      background: 'linear-gradient(90deg, #0F4C5C 0%, #10B981 100%)',
                    }}
                  />
                </div>
              </div>

              <CampaignCountdown endsAt={c.ends_at} campaignType={durationType} />

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Escolha rápida (BRL)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[2500, 5000, 10000].map((minor) => (
                    <Link
                      key={minor}
                      href={makeContributeHref(minor)}
                      className="py-2 rounded-xl text-center font-mono-num text-xs font-bold agora-elevated hover:border-current transition-colors"
                    >
                      {formatMinorBRL(minor)}
                    </Link>
                  ))}
                </div>
              </div>

              <BorderGlow className="w-full" radiusClass="rounded-2xl">
                <Link
                  href={makeContributeHref()}
                  className="w-full agora-btn-primary agora-sheen py-4 rounded-[14px] font-display font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Heart className="w-4 h-4" /> Apoiar via PIX
                </Link>
              </BorderGlow>

              <CampaignActionsClient
                campaignId={c.id}
                campaignTitle={c.title}
                campaignSlug="micaela"
                brandSlug={brandSlug}
                whatsappSummary={c.whatsapp_summary || c.title}
                domain={brand.domain}
              />

              <div className="p-3.5 rounded-xl agora-elevated text-[11px] leading-relaxed space-y-1" style={{ color: 'var(--text-muted)' }}>
                <div className="font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <ShieldAlert className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />{' '}
                  Pagamento seguro via PIX
                </div>
                <p>
                  Contribuição mínima de R$ 10,00 com confirmação automática. Taxa operacional de 6,9% e liquidação D+1.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </article>
    </AppShell>
  );
}
