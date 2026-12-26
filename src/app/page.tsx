import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  HeartHandshake,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CampaignCard } from '@/components/CampaignCard';
import { apiFetchServer, type CampaignSummary } from '@/lib/api';
import { BRAND_CONFIG, formatMinorBRL } from '@/lib/brand';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const brand = BRAND_CONFIG[brandSlug];
  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  const [campaignsData, orgsData, communitiesData] = await Promise.all([
    apiFetchServer<{ items: CampaignSummary[] }>(`/api/v1/campaigns?brand=${brandSlug}&limit=6`, { brand: brandSlug }),
    apiFetchServer<{ items: any[] }>(`/api/v1/organizations`, { brand: brandSlug }),
    apiFetchServer<{ items: any[] }>(`/api/v1/communities`, { brand: brandSlug }),
  ]);

  const campaigns = campaignsData?.items || [];
  const orgs = (orgsData?.items || []).slice(0, 4);
  const communities = (communitiesData?.items || []).slice(0, 3);
  const totalConfirmedMinor = campaigns.reduce((acc, c) => acc + Number(c.confirmed_amount_minor || 0), 0);
  const totalSupporters = campaigns.reduce((acc, c) => acc + Number(c.confirmed_count || 0), 0);

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      {/* Editorial Brand-Specific Hero */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)', background: 'var(--hero-glow)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wider uppercase"
              style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {brand.eyebrow}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              {brandSlug === 'agora' ? (
                <>
                  Comunidades e projetos <span className="font-editorial italic font-normal" style={{ color: 'var(--accent)' }}>permanentes</span> com transparência verificável.
                </>
              ) : (
                <>
                  Solidariedade <span className="font-editorial italic font-normal" style={{ color: '#10B981' }}>humana e direta</span> para quem precisa agora.
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
              {brand.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={withBrand('/explorar')}
                className="agora-btn-primary px-6 py-3.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 shadow-lg"
              >
                {brand.ctaPrimary} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={withBrand('/criar-campanha')}
                className="px-6 py-3.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 agora-surface hover:opacity-90"
              >
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} /> {brand.ctaSecondary}
              </Link>
            </div>

            {/* Category Quick Pills */}
            <div className="flex flex-wrap gap-2 pt-3">
              {brand.categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={withBrand(`/explorar?category=${cat.slug}`)}
                  className="text-xs px-3 py-1.5 rounded-full agora-surface hover:border-current transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Live Telemetry & Trust Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl p-6 sm:p-8 agora-surface shadow-2xl space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                  Transparência em Tempo Real (Sandbox)
                </span>
                <span className="text-[11px] font-mono-num px-2 py-0.5 rounded-full" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
                  PagarPiX v1
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl agora-elevated">
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Confirmado em Sandbox</div>
                  <div className="text-xl sm:text-2xl font-mono-num font-bold mt-1">{formatMinorBRL(totalConfirmedMinor)}</div>
                </div>
                <div className="p-4 rounded-2xl agora-elevated">
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Apoios Confirmados</div>
                  <div className="text-xl sm:text-2xl font-mono-num font-bold mt-1">{totalSupporters}</div>
                </div>
              </div>

              <ul className="space-y-3 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                <li className="flex items-start gap-2.5">
                  <QrCode className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span><strong>Checkout PagarPiX Sandbox:</strong> confirmação exclusiva por webhook assinado HMAC-SHA256, nunca por redirect.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span><strong>Privacidade por desenho:</strong> campanhas privadas nunca aparecem em pesquisa pública, sitemap ou feeds.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span><strong>Auditoria de alterações:</strong> edições materiais após a 1.ª contribuição passam por revisão de moderação.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Campaigns */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Curadoria {brand.name}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              {brandSlug === 'agora' ? 'Iniciativas & projetos em destaque' : 'Causas solidárias em destaque'}
            </h2>
          </div>
          <Link href={withBrand('/explorar')} className="text-sm font-semibold inline-flex items-center gap-1 hover:underline" style={{ color: 'var(--accent)' }}>
            Ver todas as campanhas <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {campaigns.length === 0 ? (
          <div className="rounded-2xl p-10 text-center agora-surface">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              A carregar campanhas demonstrativas de {brand.name}…
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((c) => (
              <CampaignCard key={c.id} campaign={c} brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
            ))}
          </div>
        )}
      </section>

      {/* Organizations & Communities Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Building2 className="w-5 h-5" style={{ color: 'var(--accent)' }} /> Organizações Públicas
            </h3>
            <Link href={withBrand('/organizacoes')} className="text-xs font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
              Ver todas
            </Link>
          </div>
          <div className="space-y-3">
            {orgs.map((o: any) => (
              <Link
                key={o.id}
                href={withBrand(`/organizacoes/${o.slug}`)}
                className="block p-4 rounded-2xl agora-elevated hover:border-current transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm">{o.name}</div>
                  <span className="text-[10px] uppercase font-mono-num px-2 py-0.5 rounded agora-surface">{o.org_type}</span>
                </div>
                <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{o.description}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Users className="w-5 h-5" style={{ color: 'var(--accent)' }} /> Comunidades Abertas
            </h3>
            <Link href={withBrand('/comunidades')} className="text-xs font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
              Explorar
            </Link>
          </div>
          <div className="space-y-3">
            {communities.map((cm: any) => (
              <Link
                key={cm.id}
                href={withBrand(`/comunidades/${cm.slug}`)}
                className="block p-4 rounded-2xl agora-elevated hover:border-current transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm">{cm.name}</div>
                  <span className="text-xs font-mono-num" style={{ color: 'var(--accent)' }}>{cm.member_count} membros</span>
                </div>
                <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{cm.description}</p>
              </Link>
            ))}
          </div>

          {/* AI Creator Callout */}
          <div className="p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" style={{ borderColor: 'var(--accent)', background: 'var(--badge-bg)' }}>
            <div>
              <div className="font-bold text-sm flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4" /> Criação Assistida por IA + Kit WhatsApp
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Transforme notas, áudio e fotos numa proposta clara com card social e story vertical.
              </p>
            </div>
            <Link href={withBrand('/criar-campanha')} className="agora-btn-primary px-4 py-2 rounded-xl text-xs font-bold shrink-0">
              Experimentar
            </Link>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
