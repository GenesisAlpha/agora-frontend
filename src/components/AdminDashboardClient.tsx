'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Lock, Shield, Star, XCircle } from 'lucide-react';
import {
  apiFetchClient,
  getCampaignDisplayAmountMinor,
  getOperationalConfirmedMinor,
  isIllustrativeCampaign,
} from '@/lib/api';
import { DashboardSkeleton } from './DashboardSkeleton';
import { AdminWithdrawalsPanel } from './AdminWithdrawalsPanel';
import { AdminContentRequestsPanel } from './AdminContentRequestsPanel';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';
import { sanitizeCampaignTitle } from '@/lib/demo-campaigns';

export function AdminDashboardClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  async function loadOverview() {
    const res = await apiFetchClient<any>('/api/v1/admin/overview', {}, brandSlug);
    if (!res.ok) {
      setError(res.status === 401 ? 'auth_required' : res.data?.error || 'forbidden');
      setLoading(false);
      return;
    }
    setData(res.data);
    setLoading(false);
  }

  useEffect(() => {
    loadOverview();
  }, [brandSlug]);

  async function moderateCampaign(id: string, decision: 'approve' | 'reject' | 'toggle_featured') {
    await apiFetchClient(
      `/api/v1/admin/campaigns/${id}/moderate`,
      {
        method: 'POST',
        body: JSON.stringify({ decision }),
      },
      brandSlug
    );
    loadOverview();
  }

  async function resolveReport(id: string, status: 'resolved' | 'dismissed') {
    await apiFetchClient(
      `/api/v1/admin/reports/${id}/resolve`,
      {
        method: 'POST',
        body: JSON.stringify({ status, resolutionNotes: 'Analisado pela equipa de moderação.' }),
      },
      brandSlug
    );
    loadOverview();
  }

  if (loading) return <DashboardSkeleton title="A carregar painel de administração..." />;
  if (error || !data) {
    return (
      <div className="p-8 rounded-3xl agora-surface text-center space-y-4">
        <Lock className="w-8 h-8 mx-auto text-amber-400" />
        <div className="font-bold">Acesso restrito à administração</div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Inicie sessão com uma conta administrativa autorizada para aceder à moderação e curadoria.
        </p>
        <Link href={withBrand('/entrar')} className="inline-block agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold">
          Iniciar sessão
        </Link>
      </div>
    );
  }

  const operationalCampaigns = (data.campaigns || []).filter((c: any) => !isIllustrativeCampaign(c));
  const illustrativeCampaigns = (data.campaigns || []).filter((c: any) => isIllustrativeCampaign(c));
  const operationalVolumeMinor = operationalCampaigns.reduce((s: number, c: any) => s + getOperationalConfirmedMinor(c), 0);
  const illustrativeVolumeMinor = illustrativeCampaigns.reduce((s: number, c: any) => s + getCampaignDisplayAmountMinor(c), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            <Shield className="w-4 h-4" /> Governança Editorial &amp; Moderação
          </div>
          <h1 className="text-2xl font-extrabold mt-1">Administração AGORA</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Moderação de campanhas, análise de denúncias, curadoria de destaques e acompanhamento operacional.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] font-mono-num">
          <span className="px-2.5 py-1 rounded-lg agora-surface">PIX 15% (D+2/D+1) · Intl 20%/30% (10–15d)</span>
          <span className="px-2.5 py-1 rounded-lg agora-surface">
            Operacionais: {operationalCampaigns.length} · Ilustrativas: {illustrativeCampaigns.length}
          </span>
        </div>
      </div>

      {/* KPIs — Operational vs Illustrative clearly separated */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl agora-surface">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Contas / Organizações</div>
          <div className="text-2xl font-mono-num font-extrabold mt-1">
            {data.summary.usersCount} / {data.summary.orgsCount}
          </div>
        </div>
        <div className="p-4 rounded-2xl agora-surface">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Campanhas / Pendentes</div>
          <div className="text-2xl font-mono-num font-extrabold mt-1">
            {data.summary.campaignsCount} / {data.summary.pendingModerationCount}
          </div>
        </div>
        <div className="p-4 rounded-2xl agora-surface">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Denúncias Abertas</div>
          <div className="text-2xl font-mono-num font-extrabold mt-1">{data.summary.openReportsCount}</div>
        </div>
        <div className="p-4 rounded-2xl agora-surface overflow-hidden">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Confirmado (Operacional)</div>
          <div className="text-base sm:text-xl font-mono-num font-extrabold mt-1 text-emerald-400">
            {formatMinorBRL(operationalVolumeMinor)}
          </div>
        </div>
        <div className="p-4 rounded-2xl agora-surface overflow-hidden">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Apresentação (Ilustrativo)</div>
          <div className="text-base sm:text-xl font-mono-num font-extrabold mt-1" style={{ color: 'var(--text-secondary)' }}>
            {formatMinorBRL(illustrativeVolumeMinor)}
          </div>
        </div>
      </div>

      {/* Operational Services Status */}
      <section className="p-6 rounded-3xl agora-surface space-y-4">
        <h2 className="font-bold text-base flex items-center gap-2">
          <Activity className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Estado dos Serviços
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl agora-elevated">
            <div className="font-bold">Pagamentos PIX (PagarPiX)</div>
            <div className="mt-1 font-mono-num">{data.integrations?.pagarpix?.reachable ? 'OPERACIONAL' : 'INDISPONÍVEL'}</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Conta comercial: {data.integrations?.pagarpix?.tenantConfigured ? 'Configurada' : 'Em configuração'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl agora-elevated">
            <div className="font-bold">Identidade Atlas ID</div>
            <div className="mt-1 font-mono-num">{data.integrations?.atlasId?.reachable ? 'OPERACIONAL' : 'INDISPONÍVEL'}</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Autenticação centralizada</div>
          </div>
          <div className="p-3.5 rounded-xl agora-elevated">
            <div className="font-bold">Assistente Editorial IA</div>
            <div className="mt-1 font-mono-num">{data.integrations?.aiGateway?.configured ? 'ATIVO' : 'MODO PADRÃO'}</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Apoio à redação de campanhas</div>
          </div>
          <div className="p-3.5 rounded-xl agora-elevated">
            <div className="font-bold">Partilha WhatsApp</div>
            <div className="mt-1 font-mono-num">DISPONÍVEL</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Kit de divulgação imediato</div>
          </div>
        </div>
      </section>

      {/* Assisted Withdrawals Management */}
      <AdminWithdrawalsPanel brandSlug={brandSlug} />

      {/* Team AGORA Content Production Queue */}
      <AdminContentRequestsPanel brandSlug={brandSlug} />

      {/* Campaigns Moderation & Featured Curation */}
      <section className="p-6 rounded-3xl agora-surface space-y-4">
        <h2 className="font-bold text-base">Campanhas, Moderação &amp; Curadoria de Destaques</h2>
        <div className="space-y-2.5 text-xs">
          {(data.campaigns || []).map((c: any) => (
            <div key={c.id} className="p-3.5 rounded-xl agora-elevated flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold flex items-center gap-2">
                  <span>{sanitizeCampaignTitle(c.title)}</span>
                  {isIllustrativeCampaign(c) && (
                    <span className="text-[10px] font-normal px-2 py-0.5 rounded agora-surface" style={{ color: 'var(--text-muted)' }}>
                      Ilustrativa
                    </span>
                  )}
                </div>
                <div className="font-mono-num text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {sanitizeCampaignTitle(c.organization_name)} · {c.visibility} · {c.status} ({c.moderation_status}) ·{' '}
                  {isIllustrativeCampaign(c)
                    ? `${formatMinorBRL(getCampaignDisplayAmountMinor(c))} (ilustrativo)`
                    : formatMinorBRL(c.confirmed_amount_minor)}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => moderateCampaign(c.id, 'approve')}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3 h-3" /> Aprovar
                </button>
                <button
                  onClick={() => moderateCampaign(c.id, 'reject')}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3 h-3" /> Rejeitar
                </button>
                <button
                  onClick={() => moderateCampaign(c.id, 'toggle_featured')}
                  className="px-2.5 py-1.5 rounded-lg agora-surface font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Star className={`w-3 h-3 ${c.is_featured ? 'text-amber-400 fill-amber-400' : ''}`} /> Destaque
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reports & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-3xl agora-surface space-y-3">
          <h2 className="font-bold text-base">Denúncias ({(data.reports || []).length})</h2>
          {(data.reports || []).length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Sem denúncias registadas.</p>
          ) : (
            (data.reports || []).map((r: any) => (
              <div key={r.id} className="p-3 rounded-xl agora-elevated text-xs space-y-2">
                <div className="flex justify-between font-bold">
                  <span>{sanitizeCampaignTitle(r.campaign_title)}</span>
                  <span className="uppercase font-mono-num">{r.status}</span>
                </div>
                <p style={{ color: 'var(--text-secondary)' }}>{r.reason}</p>
                {r.status === 'open' && (
                  <div className="flex gap-2">
                    <button onClick={() => resolveReport(r.id, 'resolved')} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold cursor-pointer">
                      Resolver
                    </button>
                    <button onClick={() => resolveReport(r.id, 'dismissed')} className="px-2.5 py-1 rounded agora-surface font-bold cursor-pointer">
                      Arquivar
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </section>

        <section className="p-6 rounded-3xl agora-surface space-y-3">
          <h2 className="font-bold text-base">Registo de Auditoria Recente</h2>
          <div className="space-y-1.5 max-h-80 overflow-y-auto text-[11px] font-mono-num">
            {(data.auditLogs || []).slice(0, 20).map((a: any) => (
              <div key={a.id} className="p-2.5 rounded-lg agora-elevated flex justify-between gap-2">
                <span className="truncate">
                  <strong>{a.action}</strong> · {a.resource_type}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>{new Date(a.created_at).toLocaleTimeString('pt-BR')}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
