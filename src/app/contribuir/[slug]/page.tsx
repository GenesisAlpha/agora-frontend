import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Info, Megaphone, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CheckoutFlowClient } from '@/components/CheckoutFlowClient';
import { apiFetchServer } from '@/lib/api';
import { getRequestBrand } from '@/lib/server-brand';
import { getDemoCampaignBySlug } from '@/lib/demo-campaigns';

export const dynamic = 'force-dynamic';

export default async function ContribuirPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === 'string' ? sp.token : '';
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  // ── Financial gate for demonstrative campaigns ──
  // Demo campaigns live exclusively in local fixtures: payments are never
  // available for them and no checkout is ever started (AGORA-CREATIVE-002).
  const demo = getDemoCampaignBySlug(slug);
  if (demo) {
    return (
      <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
          <div className="rounded-3xl agora-surface border p-8 sm:p-10 space-y-6 text-center" style={{ borderColor: 'var(--border-strong)' }}>
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto"
              style={{ background: 'var(--badge-bg)', border: '1px solid var(--border-strong)' }}
            >
              <Info className="w-7 h-7" style={{ color: 'var(--badge-text)' }} />
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold">Esta é uma campanha demonstrativa</h1>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <strong>“{demo.title}”</strong> integra o conjunto de demonstração visual da plataforma AGORA. O promotor,
                o beneficiário, os montantes e os apoios desta campanha são fictícios — existem apenas em fixtures
                locais e não no backend, no ledger financeiro nem na integração PagarPiX.
              </p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Por isso, <strong>nenhuma contribuição real ou simulada pode ser iniciada aqui</strong>. Os gates
                financeiros permanecem desativados (ambiente sandbox, <code className="font-mono-num text-[11px]">REAL_OPS_ENABLED=false</code>).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <Link
                href={withBrand(`/campanhas/${demo.slug}`)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl agora-surface text-xs font-bold hover:opacity-90"
              >
                <ArrowLeft className="w-4 h-4" /> Voltar à campanha
              </Link>
              <Link
                href={withBrand('/explorar')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl agora-btn-primary text-xs font-bold"
              >
                <Megaphone className="w-4 h-4" /> Explorar campanhas reais
              </Link>
            </div>

            <p className="text-[11px] font-mono-num pt-2" style={{ color: 'var(--text-muted)' }}>
              <ShieldCheck className="w-3.5 h-3.5 inline mr-1" />
              Pagamentos reais continuam desativados em toda a plataforma nesta fase.
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  const data = await apiFetchServer<{ campaign: any }>(
    `/api/v1/campaigns/${slug}${token ? `?token=${encodeURIComponent(token)}` : ''}`,
    { brand: brandSlug }
  );

  if (!data?.campaign) notFound();

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <CheckoutFlowClient
          campaign={data.campaign}
          brandSlug={brandSlug}
          isPreviewHost={isPreviewHost}
          privateToken={token || undefined}
        />
      </div>
    </AppShell>
  );
}
