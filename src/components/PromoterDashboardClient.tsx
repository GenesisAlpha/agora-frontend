'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  Edit3,
  Lock,
  MessageSquarePlus,
  PlusCircle,
  Share2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  apiFetchClient,
  getCampaignDisplayAmountMinor,
  getOperationalConfirmedMinor,
  isIllustrativeCampaign,
} from '@/lib/api';
import { DashboardSkeleton } from './DashboardSkeleton';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';
import { sanitizeCampaignTitle } from '@/lib/demo-campaigns';

export function PromoterDashboardClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [financialSummary, setFinancialSummary] = useState<any>(null);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(true);

  // Quick create campaign form
  const [showNew, setShowNew] = useState(false);
  const [orgId, setOrgId] = useState('');
  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [category, setCategory] = useState('comunidades');
  const [beneficiary, setBeneficiary] = useState('');
  const [goalReais, setGoalReais] = useState('5000');
  const [visibility, setVisibility] = useState<'public' | 'unlisted' | 'private'>('public');

  // Edit campaign panel
  const [editing, setEditing] = useState<any>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editStory, setEditStory] = useState('');
  const [editReason, setEditReason] = useState('');

  // Post update panel
  const [updatingCamp, setUpdatingCamp] = useState<any>(null);
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateBody, setUpdateBody] = useState('');

  // Withdrawal UI
  const [withdrawMode, setWithdrawMode] = useState<'manual' | 'auto'>('manual');
  const [withdrawPixKey, setWithdrawPixKey] = useState('');
  const [withdrawAmountReais, setWithdrawAmountReais] = useState('');
  const [withdrawBusy, setWithdrawBusy] = useState(false);

  const [msg, setMsg] = useState('');
  const [promoKit, setPromoKit] = useState<any>(null);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  async function loadData() {
    const [cRes, oRes, wRes] = await Promise.all([
      apiFetchClient<any>('/api/v1/campaigns/mine', {}, brandSlug),
      apiFetchClient<any>('/api/v1/organizations/mine', {}, brandSlug),
      apiFetchClient<any>('/api/v1/withdrawals', {}, brandSlug),
    ]);
    if (cRes.status === 401) {
      setAuthed(false);
      setLoading(false);
      return;
    }
    if (cRes.ok) {
      setCampaigns(cRes.data.items || []);
      setFinancialSummary(cRes.data.financialSummary || null);
    }
    if (oRes.ok && oRes.data.items?.length) {
      setOrgs(oRes.data.items);
      setOrgId((prev) => prev || oRes.data.items[0].id);
    }
    if (wRes.ok) {
      setWithdrawals(wRes.data.items || wRes.data.withdrawals || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, [brandSlug]);

  async function handleCreateCampaign(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    const res = await apiFetchClient<any>(
      '/api/v1/campaigns',
      {
        method: 'POST',
        body: JSON.stringify({
          organizationId: orgId,
          primaryBrand: brandSlug,
          publishedBrands: [brandSlug],
          title,
          story,
          category,
          beneficiaryName: beneficiary,
          goalAmountMinor: goalReais ? Math.round(Number(goalReais) * 100) : null,
          visibility,
          publishImmediately: true,
        }),
      },
      brandSlug
    );
    if (!res.ok) {
      setMsg(`Erro: ${res.data?.message || res.data?.error || 'verifique os campos'}`);
      return;
    }
    setMsg(`Campanha criada com sucesso: ${res.data.campaign.title}`);
    setTitle('');
    setStory('');
    setShowNew(false);
    loadData();
  }

  function startEdit(c: any) {
    setEditing(c);
    setEditTitle(c.title || '');
    setEditSubtitle(c.subtitle || '');
    setEditStory(c.story || '');
    setEditReason('');
    setUpdatingCamp(null);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setMsg('');
    const res = await apiFetchClient<any>(
      `/api/v1/campaigns/${editing.id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle,
          subtitle: editSubtitle,
          story: editStory,
          changeReason: editReason || 'Atualização solicitada pelo promotor',
        }),
      },
      brandSlug
    );
    if (!res.ok) {
      setMsg(res.data?.message || 'Não foi possível guardar as alterações.');
      return;
    }
    setMsg(res.data?.message || 'Campanha atualizada com sucesso.');
    setEditing(null);
    loadData();
  }

  async function handlePostUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!updatingCamp) return;
    setMsg('');
    const res = await apiFetchClient<any>(
      `/api/v1/campaigns/${updatingCamp.id}/updates`,
      {
        method: 'POST',
        body: JSON.stringify({ title: updateTitle, body: updateBody }),
      },
      brandSlug
    );
    if (!res.ok) {
      setMsg('Não foi possível publicar a atualização. Verifique o título e o texto.');
      return;
    }
    setMsg('Atualização publicada na página da campanha.');
    setUpdateTitle('');
    setUpdateBody('');
    setUpdatingCamp(null);
  }

  async function handlePublishDraft(c: any) {
    const res = await apiFetchClient<any>(
      `/api/v1/campaigns/${c.id}/publish`,
      { method: 'POST', body: JSON.stringify({}) },
      brandSlug
    );
    if (res.ok) {
      setMsg(`Campanha "${sanitizeCampaignTitle(c.title)}" publicada com sucesso.`);
      loadData();
    } else {
      setMsg(res.data?.message || 'Não foi possível publicar a campanha neste momento.');
    }
  }

  async function handleCloseCampaign(c: any) {
    const res = await apiFetchClient<any>(
      `/api/v1/campaigns/${c.id}/close`,
      { method: 'POST', body: JSON.stringify({ reason: 'Encerrada pelo promotor' }) },
      brandSlug
    );
    if (res.ok) {
      setMsg(`Campanha "${sanitizeCampaignTitle(c.title)}" encerrada.`);
      loadData();
    } else {
      setMsg(res.data?.message || 'Encerramento indisponível para esta campanha neste momento.');
    }
  }

  async function loadPromoKit(campaignId: string) {
    const res = await apiFetchClient<any>(`/api/v1/campaigns/${campaignId}/promo-kit`, {}, brandSlug);
    if (res.ok) setPromoKit(res.data);
  }

  // Separate operational confirmed totals from illustrative/demo campaigns
  const operationalCampaigns = campaigns.filter((c) => !isIllustrativeCampaign(c));
  const illustrativeCampaigns = campaigns.filter((c) => isIllustrativeCampaign(c));

  const fs = financialSummary || {};
  const computedGross = operationalCampaigns.reduce((s, c) => s + getOperationalConfirmedMinor(c), 0);
  const confirmedGrossMinor = Number(fs.confirmedGrossMinor ?? fs.grossMinor ?? computedGross);
  const confirmedFeeMinor = Number(fs.confirmedFeeMinor ?? fs.feeMinor ?? Math.round(confirmedGrossMinor * 0.069));
  const confirmedNetMinor = Number(fs.confirmedNetMinor ?? fs.netMinor ?? Math.max(0, confirmedGrossMinor - confirmedFeeMinor));
  const illustrativeMinor = Number(
    fs.illustrativeMinor ??
      fs.illustrativeAmountMinor ??
      illustrativeCampaigns.reduce((s, c) => s + getCampaignDisplayAmountMinor(c), 0)
  );

  // Operational settlement buckets (never includes illustrative funds!)
  const pendingMinor = Number(
    fs.pendingMinor ?? fs.pendingAmountMinor ?? operationalCampaigns.reduce((s, c) => s + Number(c.pending_amount_minor || 0), 0)
  );
  const d1Minor = Number(
    fs.d1Minor ?? fs.d1SettlementMinor ?? operationalCampaigns.reduce((s, c) => s + Number(c.d1_settlement_minor || 0), 0)
  );
  const reservedMinor = Number(
    fs.reservedMinor ?? fs.reservedAmountMinor ?? operationalCampaigns.reduce((s, c) => s + Number(c.reserved_amount_minor || 0), 0)
  );
  const withdrawnMinor = Number(
    fs.withdrawnMinor ?? fs.withdrawnAmountMinor ?? operationalCampaigns.reduce((s, c) => s + Number(c.withdrawn_amount_minor || 0), 0)
  );
  const heldMinor = Number(
    fs.heldMinor ?? fs.heldAmountMinor ?? operationalCampaigns.reduce((s, c) => s + Number(c.held_amount_minor || 0), 0)
  );
  const availableMinor = Math.max(
    0,
    Number(fs.availableMinor ?? fs.availableAmountMinor ?? operationalCampaigns.reduce((s, c) => s + Number(c.available_amount_minor || 0), 0))
  );

  async function handleCancelWithdrawal(withdrawalId: string) {
    const res = await apiFetchClient<any>(`/api/v1/withdrawals/${withdrawalId}/cancel`, { method: 'POST' }, brandSlug);
    if (res.ok) {
      setMsg('Pedido de levantamento cancelado.');
      loadData();
    } else {
      setMsg(res.data?.message || 'Não foi possível cancelar este pedido.');
    }
  }

  async function handleRequestWithdrawal(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    if (availableMinor <= 0) {
      setMsg('Não há saldo operacional disponível para levantamento. Valores ilustrativos nunca podem ser levantados.');
      return;
    }
    const requestedMinor = Math.round(Number(withdrawAmountReais.replace(',', '.')) * 100);
    if (!Number.isFinite(requestedMinor) || requestedMinor <= 0 || requestedMinor > availableMinor) {
      setMsg(`Indique um valor válido até ${formatMinorBRL(availableMinor)}.`);
      return;
    }
    setWithdrawBusy(true);
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/withdrawals',
        {
          method: 'POST',
          body: JSON.stringify({
            organizationId: orgId || undefined,
            mode: withdrawMode,
            pixKey: withdrawPixKey.trim(),
            amountMinor: requestedMinor,
          }),
        },
        brandSlug
      );
      if (res.ok) {
        setMsg('Pedido de levantamento registado com sucesso.');
        setWithdrawAmountReais('');
        loadData();
      } else {
        setMsg(res.data?.message || 'Levantamentos aguardam conclusão da verificação de liquidação para esta conta.');
      }
    } finally {
      setWithdrawBusy(false);
    }
  }

  if (loading) return <DashboardSkeleton title="A carregar área do promotor..." />;
  if (!authed) {
    return (
      <div className="p-8 rounded-3xl agora-surface text-center space-y-4">
        <Lock className="w-8 h-8 mx-auto" style={{ color: 'var(--accent)' }} />
        <div className="font-bold">Entre na sua conta de promotor</div>
        <Link href={withBrand('/entrar')} className="inline-block agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold">
          Entrar
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Acompanhe a sua campanha</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Gerencie as suas campanhas, publique atualizações, partilhe o kit de divulgação e acompanhe saldos e levantamentos.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={withBrand('/criar-campanha')} className="px-4 py-2.5 rounded-xl agora-surface text-xs font-bold inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Criar com IA
          </Link>
          <button
            onClick={() => setShowNew(!showNew)}
            className="agora-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" /> Nova Campanha
          </button>
        </div>
      </div>

      {msg && <div className="p-3.5 rounded-xl agora-elevated text-xs font-semibold">{msg}</div>}

      {/* Operational Financial Breakdown */}
      <section className="p-6 rounded-3xl agora-surface space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-base">Resumo Financeiro &amp; Disponibilidade</h2>
          <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
            Taxa operacional 6,9% · Liquidação D+1
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Bruto Confirmado</div>
            <div className="font-mono-num font-extrabold text-base mt-1">{formatMinorBRL(confirmedGrossMinor)}</div>
          </div>
          <div className="p-3.5 rounded-2xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Taxa (6,9%)</div>
            <div className="font-mono-num font-bold text-base mt-1">{formatMinorBRL(confirmedFeeMinor)}</div>
          </div>
          <div className="p-3.5 rounded-2xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Líquido Confirmado</div>
            <div className="font-mono-num font-extrabold text-base mt-1 text-emerald-400">{formatMinorBRL(confirmedNetMinor)}</div>
          </div>
          <div className="p-3.5 rounded-2xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Ilustrativo (Apresentação)</div>
            <div className="font-mono-num font-bold text-base mt-1" style={{ color: 'var(--text-secondary)' }}>
              {formatMinorBRL(illustrativeMinor)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-[11px]">
          <div className="p-3 rounded-xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Pendente</div>
            <div className="font-mono-num font-bold mt-0.5">{formatMinorBRL(pendingMinor)}</div>
          </div>
          <div className="p-3 rounded-xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Em liquidação (D+1)</div>
            <div className="font-mono-num font-bold mt-0.5">{formatMinorBRL(d1Minor)}</div>
          </div>
          <div className="p-3 rounded-xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Disponível</div>
            <div className="font-mono-num font-bold mt-0.5 text-emerald-400">{formatMinorBRL(availableMinor)}</div>
          </div>
          <div className="p-3 rounded-xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Reservado</div>
            <div className="font-mono-num font-bold mt-0.5">{formatMinorBRL(reservedMinor)}</div>
          </div>
          <div className="p-3 rounded-xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Levantado</div>
            <div className="font-mono-num font-bold mt-0.5">{formatMinorBRL(withdrawnMinor)}</div>
          </div>
          <div className="p-3 rounded-xl agora-elevated">
            <div style={{ color: 'var(--text-muted)' }}>Retido</div>
            <div className="font-mono-num font-bold mt-0.5">{formatMinorBRL(heldMinor)}</div>
          </div>
        </div>
      </section>

      {/* Solicitar Levantamento (Withdrawal Request UI) */}
      <section className="p-6 rounded-3xl agora-surface space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-base flex items-center gap-2">
              <ArrowDownToLine className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Solicitar levantamento
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Apenas saldos operacionais confirmados e liquidados (D+1) ficam disponíveis. Valores ilustrativos nunca são levantáveis.
            </p>
          </div>
          <div className="flex rounded-xl p-0.5 agora-elevated text-xs font-bold">
            <button
              type="button"
              onClick={() => setWithdrawMode('manual')}
              className="px-3 py-1.5 rounded-lg cursor-pointer"
              style={withdrawMode === 'manual' ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { color: 'var(--text-secondary)' }}
            >
              Manual
            </button>
            <button
              type="button"
              onClick={() => setWithdrawMode('auto')}
              className="px-3 py-1.5 rounded-lg cursor-pointer"
              style={withdrawMode === 'auto' ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { color: 'var(--text-secondary)' }}
            >
              Automático (D+1)
            </button>
          </div>
        </div>

        <form onSubmit={handleRequestWithdrawal} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5 space-y-1">
            <label className="text-xs font-semibold">Chave PIX de destino</label>
            <input
              type="text"
              required
              value={withdrawPixKey}
              onChange={(e) => setWithdrawPixKey(e.target.value)}
              placeholder="CPF, CNPJ, email, telefone ou chave aleatória"
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-xs outline-none"
            />
          </div>
          <div className="sm:col-span-4 space-y-1">
            <label className="text-xs font-semibold">
              Valor em R$ (disponível: {formatMinorBRL(availableMinor)})
            </label>
            <input
              type="number"
              step="0.01"
              min="10"
              disabled={availableMinor <= 0}
              value={withdrawAmountReais}
              onChange={(e) => setWithdrawAmountReais(e.target.value)}
              placeholder={availableMinor > 0 ? String((availableMinor / 100).toFixed(2)) : 'Sem saldo disponível'}
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated font-mono-num text-xs outline-none disabled:opacity-50"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={withdrawBusy || availableMinor <= 0}
              className="w-full agora-btn-primary py-2.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              {withdrawBusy ? 'A solicitar...' : withdrawMode === 'auto' ? 'Ativar D+1' : 'Solicitar levantamento'}
            </button>
          </div>
        </form>

        {withdrawals.length > 0 && (
          <div className="pt-3 border-t space-y-2 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
              Pedidos de Levantamento ({withdrawals.length})
            </div>
            {withdrawals.slice(0, 6).map((w: any) => (
              <div key={w.id} className="p-3 rounded-xl agora-elevated flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono-num font-bold">{formatMinorBRL(w.amount_minor ?? w.amountMinor)}</span>
                  <span className="ml-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {w.mode === 'auto' || w.mode === 'automatic' ? 'Automático D+1' : 'Manual'} · {w.status}
                  </span>
                </div>
                {(w.status === 'pending' || w.status === 'requested' || w.status === 'scheduled') && (
                  <button
                    type="button"
                    onClick={() => handleCancelWithdrawal(w.id)}
                    className="px-2.5 py-1 rounded-lg agora-surface text-[11px] font-bold text-rose-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {showNew && (
        <form onSubmit={handleCreateCampaign} className="p-6 rounded-3xl agora-surface space-y-4">
          <h2 className="font-bold text-base">Criar Nova Campanha</h2>
          {orgs.length === 0 ? (
            <p className="text-xs text-amber-400">
              Crie primeiro uma organização na <Link href={withBrand('/painel/organizacao')} className="underline">Área de Organizações</Link>.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select value={orgId} onChange={(e) => setOrgId(e.target.value)} className="px-3 py-2.5 rounded-xl agora-elevated text-sm">
                  {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
                <select value={visibility} onChange={(e) => setVisibility(e.target.value as any)} className="px-3 py-2.5 rounded-xl agora-elevated text-sm">
                  <option value="public">Pública</option>
                  <option value="unlisted">Não listada</option>
                  <option value="private">Privada</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título da campanha" className="sm:col-span-2 px-3 py-2.5 rounded-xl agora-elevated text-sm" />
                <input required value={beneficiary} onChange={(e) => setBeneficiary(e.target.value)} placeholder="Beneficiário" className="px-3 py-2.5 rounded-xl agora-elevated text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Categoria" className="px-3 py-2.5 rounded-xl agora-elevated text-sm" />
                <input type="number" value={goalReais} onChange={(e) => setGoalReais(e.target.value)} placeholder="Meta em R$ (opcional)" className="px-3 py-2.5 rounded-xl agora-elevated text-sm" />
              </div>
              <textarea required rows={3} value={story} onChange={(e) => setStory(e.target.value)} placeholder="História completa e propósito transparente (mín. 20 caracteres)" className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm" />
              <button type="submit" className="agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer">
                Publicar Campanha
              </button>
            </>
          )}
        </form>
      )}

      {/* Edit Campaign Panel */}
      {editing && (
        <form onSubmit={handleSaveEdit} className="p-6 rounded-3xl agora-surface space-y-4 border" style={{ borderColor: 'var(--accent)' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base">Editar Campanha</h2>
            <button type="button" onClick={() => setEditing(null)} className="text-xs underline cursor-pointer">Cancelar</button>
          </div>
          <input required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Título" className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm" />
          <input value={editSubtitle} onChange={(e) => setEditSubtitle(e.target.value)} placeholder="Subtítulo" className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm" />
          <textarea required rows={4} value={editStory} onChange={(e) => setEditStory(e.target.value)} placeholder="História da campanha" className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm" />
          <input value={editReason} onChange={(e) => setEditReason(e.target.value)} placeholder="Motivo da alteração (para transparência)" className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-xs" />
          <button type="submit" className="agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
            <CheckCircle2 className="w-4 h-4" /> Guardar alterações
          </button>
        </form>
      )}

      {/* Post Update Panel */}
      {updatingCamp && (
        <form onSubmit={handlePostUpdate} className="p-6 rounded-3xl agora-surface space-y-4 border" style={{ borderColor: 'var(--accent)' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base">Publicar atualização em “{sanitizeCampaignTitle(updatingCamp.title)}”</h2>
            <button type="button" onClick={() => setUpdatingCamp(null)} className="text-xs underline cursor-pointer">Cancelar</button>
          </div>
          <input required minLength={4} value={updateTitle} onChange={(e) => setUpdateTitle(e.target.value)} placeholder="Título da atualização" className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm" />
          <textarea required minLength={10} rows={3} value={updateBody} onChange={(e) => setUpdateBody(e.target.value)} placeholder="Partilhe o progresso, notas fiscais ou novidades com os apoiadores..." className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm" />
          <button type="submit" className="agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer">
            Publicar Atualização
          </button>
        </form>
      )}

      {/* Campaign List */}
      <div className="space-y-4">
        {campaigns.map((c) => (
          <div key={c.id} className="p-5 rounded-2xl agora-surface flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num">
                <span className="px-2 py-0.5 rounded agora-elevated uppercase">{c.status}</span>
                <span className="px-2 py-0.5 rounded agora-elevated uppercase">{c.visibility}</span>
                {isIllustrativeCampaign(c) && (
                  <span className="px-2 py-0.5 rounded agora-elevated" style={{ color: 'var(--text-muted)' }}>
                    Ilustrativa
                  </span>
                )}
                <span style={{ color: 'var(--text-muted)' }}>{sanitizeCampaignTitle(c.organization_name)}</span>
              </div>
              <Link href={withBrand(`/campanhas/${c.slug}`)} className="font-bold text-base hover:underline block">
                {sanitizeCampaignTitle(c.title)}
              </Link>
              <div className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                {isIllustrativeCampaign(c) ? (
                  <>
                    Referência ilustrativa: <strong>{formatMinorBRL(getCampaignDisplayAmountMinor(c))}</strong> · Confirmado:{' '}
                    <strong>{formatMinorBRL(0)}</strong>
                  </>
                ) : (
                  <>
                    Confirmado: <strong>{formatMinorBRL(c.confirmed_amount_minor)}</strong> ({c.confirmed_count} apoios)
                  </>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {c.status === 'draft' && (
                <button
                  onClick={() => handlePublishDraft(c)}
                  className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Publicar
                </button>
              )}
              <button
                onClick={() => startEdit(c)}
                className="px-3 py-2 rounded-xl agora-elevated text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" /> Editar
              </button>
              <button
                onClick={() => {
                  setUpdatingCamp(c);
                  setEditing(null);
                }}
                className="px-3 py-2 rounded-xl agora-elevated text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" /> Atualização
              </button>
              <button
                onClick={() => loadPromoKit(c.id)}
                className="px-3 py-2 rounded-xl agora-elevated text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Partilhar
              </button>
              {c.status === 'published' && (
                <button
                  onClick={() => handleCloseCampaign(c)}
                  className="px-3 py-2 rounded-xl agora-elevated text-xs font-bold text-rose-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" /> Encerrar
                </button>
              )}
              <Link href={withBrand(`/campanhas/${c.slug}`)} className="px-3.5 py-2 rounded-xl agora-btn-primary text-xs font-bold">
                Abrir
              </Link>
            </div>
          </div>
        ))}
      </div>

      {promoKit && (
        <div className="p-6 rounded-3xl agora-surface space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base">Kit de Divulgação da Campanha</h3>
            <button onClick={() => setPromoKit(null)} className="text-xs underline cursor-pointer">Fechar</button>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{promoKit.whatsappText}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border-subtle)' }} dangerouslySetInnerHTML={{ __html: promoKit.socialCardSvg }} />
            <div className="rounded-xl overflow-hidden border max-h-64 flex items-center justify-center" style={{ borderColor: 'var(--border-subtle)' }} dangerouslySetInnerHTML={{ __html: promoKit.verticalStorySvg }} />
          </div>
        </div>
      )}
    </div>
  );
}
