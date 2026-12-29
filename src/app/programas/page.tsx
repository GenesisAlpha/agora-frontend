import Link from 'next/link';
import { ArrowRight, BadgeCheck, Layers, ShieldCheck, ShoppingBag } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MyPetsImpactCard } from '@/components/MyPetsImpactCard';
import { apiFetchServer } from '@/lib/api';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function ProgramasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  const data = await apiFetchServer<{ items: any[] }>(`/api/v1/programs?brand=${brandSlug}`, {
    brand: brandSlug,
  });
  const programs = data?.items || [];

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              <Layers className="w-4 h-4" /> Programas Institucionais
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Programas de Apoio Institucional
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Programas organizados por categoria, com beneficiário e destino dos recursos declarados publicamente e verificação documental prévia.
            </p>
          </div>
          <Link
            href={withBrand('/impacto-digital')}
            className="px-5 py-2.5 rounded-xl agora-surface text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90"
          >
            <ShoppingBag className="w-4 h-4" style={{ color: 'var(--accent)' }} /> AGORA Impacto Digital
          </Link>
        </div>

        <MyPetsImpactCard brandSlug={brandSlug} />

        {programs.length === 0 ? (
          <div className="p-10 rounded-3xl agora-surface text-center space-y-4">
            <ShieldCheck className="w-9 h-9 mx-auto" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-xl font-bold">Programas em estruturação</h2>
            <p className="text-xs max-w-lg mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Os programas institucionais são publicados apenas após verificação formal do beneficiário e do destino dos recursos. Enquanto novos programas são habilitados, explore as campanhas públicas da plataforma.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href={withBrand('/explorar')} className="agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold">
                Explorar campanhas
              </Link>
              <Link href={withBrand('/impacto-digital')} className="px-6 py-2.5 rounded-xl agora-elevated text-xs font-bold">
                Ver Impacto Digital
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map((p: any) => (
              <div key={p.id} className="p-6 rounded-3xl agora-surface space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className="px-2.5 py-1 rounded-full font-bold uppercase text-[10px]"
                      style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
                    >
                      {p.category}
                    </span>
                    {p.verification_status === 'verified' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
                        <BadgeCheck className="w-3.5 h-3.5" /> Verificado
                      </span>
                    ) : (
                      <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Em verificação
                      </span>
                    )}
                  </div>
                  <h2 className="font-display font-bold text-lg">{p.name || p.title}</h2>
                  {p.description && (
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {p.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t space-y-2 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div style={{ color: 'var(--text-muted)' }}>
                    Beneficiário declarado: <strong style={{ color: 'var(--text-primary)' }}>{p.declared_beneficiary || 'Em definição'}</strong>
                  </div>
                  {p.declared_destination && (
                    <div style={{ color: 'var(--text-muted)' }}>
                      Destino: <span style={{ color: 'var(--text-secondary)' }}>{p.declared_destination}</span>
                    </div>
                  )}
                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                      {p.allow_real_payments ? 'Apoios ativos' : 'Em preparação'}
                    </span>
                    <Link
                      href={withBrand(`/explorar?category=${encodeURIComponent(p.category || '')}`)}
                      className="text-xs font-bold inline-flex items-center gap-1 hover:underline"
                      style={{ color: 'var(--accent)' }}
                    >
                      Ver causas <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
