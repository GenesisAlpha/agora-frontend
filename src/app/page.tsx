import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Church,
  HeartHandshake,
  Layers,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { BorderGlow } from '@/components/bits/BorderGlow';
import { AnimatedCounter } from '@/components/bits/Counter';
import { DomeGallery, type DomeItem } from '@/components/bits/DomeGallery';
import { GridMotion, type GridMotionItem } from '@/components/bits/GridMotion';
import { ParticleRays } from '@/components/bits/ParticleRays';
import { PixelCard } from '@/components/bits/PixelCard';
import { CampaignCard } from '@/components/CampaignCard';
import { apiFetchServer, type CampaignSummary } from '@/lib/api';
import { BRAND_CONFIG } from '@/lib/brand';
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
    apiFetchServer<{ items: CampaignSummary[] }>(`/api/v1/campaigns?brand=${brandSlug}&limit=12`, { brand: brandSlug }),
    apiFetchServer<{ items: any[] }>(`/api/v1/organizations`, { brand: brandSlug }),
    apiFetchServer<{ items: any[] }>(`/api/v1/communities`, { brand: brandSlug }),
  ]);

  const allCampaigns = campaignsData?.items || [];
  const featuredCampaigns = allCampaigns.filter((c) => c.is_featured).slice(0, 3);
  const recentCampaigns = allCampaigns.slice(0, 6);
  const orgs = (orgsData?.items || []).slice(0, 4);
  const communities = (communitiesData?.items || []).slice(0, 4);

  const totalConfirmedMinor = allCampaigns.reduce((acc, c) => acc + Number(c.confirmed_amount_minor || 0), 0);
  const totalSupporters = allCampaigns.reduce((acc, c) => acc + Number(c.confirmed_count || 0), 0);

  const gridItems: GridMotionItem[] = [
    ...allCampaigns.map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: c.organization_name,
      category: c.category,
      href: withBrand(`/campanhas/${c.slug}`),
      amountMinor: c.confirmed_amount_minor,
    })),
    ...communities.map((cm: any) => ({
      id: cm.id,
      title: cm.name,
      subtitle: `${cm.member_count} membros`,
      category: 'comunidades',
      href: withBrand(`/comunidades/${cm.slug}`),
    })),
  ];

  const domeItems: DomeItem[] = [
    ...allCampaigns.slice(0, 5).map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: c.subtitle,
      badge: c.category,
      meta: c.organization_name,
      href: withBrand(`/campanhas/${c.slug}`),
      amountMinor: c.confirmed_amount_minor,
    })),
    ...communities.slice(0, 2).map((cm: any) => ({
      id: cm.id,
      title: cm.name,
      subtitle: cm.description,
      badge: 'Comunidade',
      meta: `${cm.member_count} membros ativos`,
      href: withBrand(`/comunidades/${cm.slug}`),
    })),
  ];

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      {/* 1. CINEMATIC ANIMATED HERO WITH PARTICLE RAYS & OFFICIAL METALLIC EMBLEM */}
      <section
        className="relative overflow-hidden border-b"
        style={{ borderColor: 'var(--border-subtle)', background: 'var(--hero-glow)' }}
      >
        <ParticleRays
          blueColor={brandSlug === 'agora' ? '84, 135, 255' : '16, 185, 129'}
          goldColor={brandSlug === 'agora' ? '201, 155, 66' : '15, 76, 92'}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase"
              style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              {brand.eyebrow}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.06]">
              {brandSlug === 'agora' ? (
                <>
                  Grandes coisas começam em{' '}
                  <span className="text-metallic-gold">comunidade.</span>
                </>
              ) : (
                brand.heroTitle
              )}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed max-w-xl" style={{ color: 'var(--text-secondary)' }}>
              {brand.heroSubtitle}
            </p>

            {/* Primary BorderGlow CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <BorderGlow radiusClass="rounded-xl">
                <Link
                  href={withBrand('/criar-campanha')}
                  className="agora-btn-primary px-6 py-3.5 rounded-[10px] font-display font-bold text-sm inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {brand.ctaPrimary}
                </Link>
              </BorderGlow>

              <Link
                href={withBrand('/explorar')}
                className="px-6 py-3.5 rounded-xl font-display font-semibold text-sm inline-flex items-center gap-2 agora-surface hover:border-current transition-colors"
              >
                {brand.ctaSecondary} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Live Counter Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 max-w-lg">
              <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl agora-surface">
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Confirmado (Sandbox)</div>
                <div className="text-base font-bold mt-1">
                  <AnimatedCounter value={totalConfirmedMinor} format="currency_minor" />
                </div>
              </div>
              <div className="p-3.5 rounded-2xl agora-surface">
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Apoios</div>
                <div className="text-sm sm:text-base font-bold mt-1">
                  <AnimatedCounter value={totalSupporters} />
                </div>
              </div>
              <div className="p-3.5 rounded-2xl agora-surface">
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Organizações</div>
                <div className="text-sm sm:text-base font-bold mt-1">
                  <AnimatedCounter value={orgs.length} />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Official Metallic AGORA Emblem Integration */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border shadow-2xl" style={{ borderColor: 'var(--border-strong)', background: '#050D1C' }}>
              <img
                src="/brand/agora-hero-emblem.webp"
                alt="Símbolo metálico oficial AGORA CHARITY em titânio escovado e ouro champagne"
                className="w-full h-auto object-cover block"
              />
              <div
                className="p-5 flex items-center justify-between gap-3 border-t"
                style={{ background: 'rgba(10,15,28,0.92)', borderColor: 'rgba(191,197,203,0.14)' }}
              >
                <div>
                  <div className="text-xs font-display font-bold text-slate-100">Transparência Verificável</div>
                  <div className="text-[11px] text-slate-400">
                    Integração PagarPiX Sandbox · Webhooks HMAC-SHA256
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap text-[11px] font-mono-num px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/25">
                  PagarPiX v1
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE CATEGORIES (PIXEL CARD) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Descoberta por Causa
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Categorias interativas
            </h2>
          </div>
          <Link href={withBrand('/explorar')} className="text-xs font-semibold hover:underline inline-flex items-center gap-1" style={{ color: 'var(--accent)' }}>
            Ver diretório completo <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {brand.categories.map((cat, idx) => (
            <PixelCard key={cat.slug} variant={brandSlug === 'ajudar' ? 'emerald' : idx % 2 === 0 ? 'gold' : 'blue'}>
              <Link href={withBrand(`/explorar?category=${cat.slug}`)} className="block p-5 space-y-2 h-full">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-base">{cat.label}</span>
                  <ArrowRight className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {cat.description}
                </p>
              </Link>
            </PixelCard>
          ))}
        </div>
      </section>

      {/* 3. FEATURED CAMPAIGNS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Curadoria {brand.name}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Campanhas em destaque
            </h2>
          </div>
          <Link href={withBrand('/explorar')} className="text-xs font-semibold hover:underline inline-flex items-center gap-1" style={{ color: 'var(--accent)' }}>
            Explorar todas <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(featuredCampaigns.length ? featuredCampaigns : recentCampaigns.slice(0, 3)).map((c) => (
            <CampaignCard key={c.id} campaign={c} brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
          ))}
        </div>
      </section>

      {/* 4. RECENT CAMPAIGNS */}
      {recentCampaigns.length > 3 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-7">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--particle-blue)' }}>
              Atualizadas Recentemente
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Campanhas recentes
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentCampaigns.slice(0, 6).map((c) => (
              <CampaignCard key={`rec-${c.id}`} campaign={c} brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
            ))}
          </div>
        </section>
      )}

      {/* 5. IMMERSIVE COMMUNITIES & PROJECTS GALLERY (GRID MOTION + DOME GALLERY) */}
      <section className="py-16 border-y" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-obsidian)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Galeria Imersiva
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Comunidades e projetos em movimento
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Explore iniciativas vivas de forma interativa com suporte completo a toque, rato e navegação por teclado.
            </p>
          </div>

          <DomeGallery items={domeItems} brandSlug={brandSlug} />

          <div className="pt-2">
            <GridMotion items={gridItems} brandSlug={brandSlug} />
          </div>
        </div>
      </section>

      {/* 6. DEDICATED SECTION: CHURCHES, ASSOCIATIONS & ORGANIZATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              <Church className="w-4 h-4" /> Instituições & Espaços Comunitários
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Feito para igrejas, associações, ONGs e organizações
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Gerencie múltiplas campanhas temporárias ou permanentes, comunidades abertas ou espaços privados, equipas
              com permissões isoladas e prestação de contas transparente sob um único painel institucional.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href={withBrand('/organizacoes')} className="agora-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
                <Building2 className="w-4 h-4" /> Ver organizações
              </Link>
              <Link href={withBrand('/comunidades')} className="px-5 py-2.5 rounded-xl agora-surface text-xs font-semibold inline-flex items-center gap-1.5">
                <Users className="w-4 h-4" /> Explorar comunidades
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {orgs.map((o: any) => (
              <PixelCard key={o.id} variant="blue">
                <Link href={withBrand(`/organizacoes/${o.slug}`)} className="block p-5 space-y-2 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-num uppercase px-2 py-0.5 rounded agora-elevated" style={{ color: 'var(--accent)' }}>
                      {o.org_type}
                    </span>
                    <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                      {o.public_campaign_count} campanhas
                    </span>
                  </div>
                  <div className="font-display font-bold text-sm">{o.name}</div>
                  <p className="text-xs line-clamp-2" style={{ color: 'var(--text-muted)' }}>{o.description}</p>
                </Link>
              </PixelCard>
            ))}
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS + TRANSPARENCY & TRUST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 p-7 sm:p-8 rounded-3xl agora-surface space-y-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Como Funciona
            </div>
            <h2 className="font-display text-2xl font-bold mt-1">Do propósito à entrega em 3 passos</h2>
          </div>
          <ol className="space-y-4 text-sm">
            {[
              {
                n: '01',
                title: 'Estruture com o Assistente IA ou painel institucional',
                desc: 'Defina beneficiário, visibilidade (pública, não listada ou privada), marcos não financeiros e meta opcional.',
              },
              {
                n: '02',
                title: 'Mobilize com kit de partilha WhatsApp & redes sociais',
                desc: 'Gere card social, story vertical e link direto com metadados Open Graph otimizados.',
              },
              {
                n: '03',
                title: 'Acompanhe confirmações verificáveis PagarPiX Sandbox',
                desc: 'Cada apoio só conta no progresso após validação criptográfica HMAC-SHA256 via webhook.',
              },
            ].map((step) => (
              <li key={step.n} className="flex items-start gap-3.5 p-3.5 rounded-2xl agora-elevated">
                <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg shrink-0" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
                  {step.n}
                </span>
                <div>
                  <div className="font-display font-bold text-sm">{step.title}</div>
                  <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-6 p-7 sm:p-8 rounded-3xl agora-surface space-y-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--particle-blue)' }}>
              Transparência & Confiança
            </div>
            <h2 className="font-display text-2xl font-bold mt-1">Arquitetura auditável por desenho</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            {[
              { icon: QrCode, title: 'Webhooks Assinados', desc: 'HMAC-SHA256 com proteção anti-replay e idempotência. Nunca confirma por redirect.' },
              { icon: Lock, title: 'Privacidade Estrita', desc: 'Campanhas privadas nunca surgem em pesquisa pública, sitemap ou feeds.' },
              { icon: CheckCircle2, title: 'Auditoria de Edições', desc: 'Alterações materiais após a 1.ª contribuição exigem revisão de moderação.' },
              { icon: Layers, title: 'Isolamento Multi-Tenant', desc: 'Permissões institucionais separadas das operações financeiras AtlasCore.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-4 rounded-2xl agora-elevated space-y-1.5">
                  <Icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <div className="font-display font-bold text-sm">{item.title}</div>
                  <p className="leading-relaxed" style={{ color: 'var(--text-muted)' }}>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. AI ASSISTANT + FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-6">
        <div
          className="rounded-3xl p-8 sm:p-12 border relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          style={{
            borderColor: 'var(--border-strong)',
            background:
              brandSlug === 'agora'
                ? 'linear-gradient(135deg, #0A1529 0%, #111D30 60%, #1A2438 100%)'
                : 'linear-gradient(135deg, #0F4C5C 0%, #146C78 100%)',
          }}
        >
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Wand2 className="w-4 h-4" /> Assistente IA Editorial & Kit WhatsApp
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
              Pronto para mobilizar a sua comunidade hoje?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              Envie notas, transcrição de áudio ou descrições de fotos. A IA organiza os factos sem inventar provas nem
              diagnósticos e gera o seu kit de divulgação completo para revisão humana.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <BorderGlow radiusClass="rounded-xl">
              <Link
                href={withBrand('/criar-campanha')}
                className="agora-btn-primary px-6 py-4 rounded-[10px] font-display font-bold text-sm inline-flex items-center gap-2"
              >
                <HeartHandshake className="w-4 h-4" /> Criar campanha agora
              </Link>
            </BorderGlow>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
