'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowDownToLine, Building2, HeartHandshake, Lock, PlusCircle, Trash2, UserPlus, Users } from 'lucide-react';
import {
  apiFetchClient,
  getCampaignDisplayAmountMinor,
  getOperationalConfirmedMinor,
  isIllustrativeCampaign,
} from '@/lib/api';
import { DashboardSkeleton } from './DashboardSkeleton';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';
import { sanitizeCampaignTitle } from '@/lib/demo-campaigns';

export function OrgDashboardClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const [orgs, setOrgs] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [dash, setDash] = useState<any>(null);
  const [authed, setAuthed] = useState(true);
  const [loading, setLoading] = useState(true);

  // Create org
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgType, setNewOrgType] = useState('association');

  // Invite member
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'editor' | 'member' | 'viewer'>('editor');

  // Create community
  const [commName, setCommName] = useState('');
  const [commVisibility, setCommVisibility] = useState<'public' | 'private'>('public');
  const [commDesc, setCommDesc] = useState('');

  // Withdrawal UI
  const [withdrawMode, setWithdrawMode] = useState<'manual' | 'auto'>('manual');
  const [withdrawPixKey, setWithdrawPixKey] = useState('');
  const [withdrawAmountReais, setWithdrawAmountReais] = useState('');
  const [withdrawBusy, setWithdrawBusy] = useState(false);

  const [statusMsg, setStatusMsg] = useState('');

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  async function loadOrgs() {
    const res = await apiFetchClient<any>('/api/v1/organizations/mine', {}, brandSlug);
    if (res.status === 401) {
      setAuthed(false);
      setLoading(false);
      return;
    }
    if (res.ok) {
      setOrgs(res.data.items || []);
      if (res.data.items?.length && !selectedId) {
        setSelectedId(res.data.items[0].id);
      }
    }
    setLoading(false);
  }

  async function refreshDash(orgId: string) {
    const res = await apiFetchClient<any>(`/api/v1/organizations/${orgId}/dashboard`, {}, brandSlug);
    if (res.ok) setDash(res.data);
  }

  useEffect(() => {
    loadOrgs();
  }, [brandSlug]);

  useEffect(() => {
    if (!selectedId) return;
    refreshDash(selectedId);
  }, [selectedId, brandSlug]);

  async function handleCreateOrg(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetchClient<any>(
      '/api/v1/organizations',
      { method: 'POST', body: JSON.stringify({ name: newOrgName, orgType: newOrgType, primaryBrand: brandSlug }) },
      brandSlug
    );
    if (res.ok) {
      setNewOrgName('');
      setStatusMsg(`Organização "${res.data.organization.name}" criada com sucesso.`);
      setSelectedId(res.data.organization.id);
      loadOrgs();
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !inviteEmail) return;
    const res = await apiFetchClient<any>(
      `/api/v1/organizations/${selectedId}/invitations`,
      { method: 'POST', body: JSON.stringify({ email: inviteEmail, role: inviteRole }) },
      brandSlug
    );
    if (res.ok) {
      setInviteEmail('');
      setStatusMsg('Convite enviado com sucesso.');
      refreshDash(selectedId);
    } else {
      setStatusMsg(res.data?.message || 'Não foi possível enviar o convite.');
    }
  }

  async function handleRevokeInvite(inviteId: string) {
    if (!selectedId) return;
    const res = await apiFetchClient<any>(
      `/api/v1/organizations/${selectedId}/invitations/${inviteId}`,
      { method: 'DELETE' },
      brandSlug
    );
    if (res.ok) {
      setStatusMsg('Convite revogado.');
      refreshDash(selectedId);
    } else {
      setStatusMsg(res.data?.message || 'Não foi possível revogar o convite.');
    }
  }

  async function handleUpdateMemberRole(memberId: string, role: string) {
    if (!selectedId) return;
    const res = await apiFetchClient<any>(
      `/api/v1/organizations/${selectedId}/members/${memberId}`,
      { method: 'PATCH', body: JSON.stringify({ role }) },
      brandSlug
    );
    if (res.ok) {
      setStatusMsg('Permissão do membro atualizada.');
      refreshDash(selectedId);
    } else {
      setStatusMsg(res.data?.message || 'Não foi possível alterar o papel do membro.');
    }
  }

  async function handleRemoveMember(memberId: string) {
    if (!selectedId) return;
    const res = await apiFetchClient<any>(
      `/api/v1/organizations/${selectedId}/members/${memberId}`,
      { method: 'DELETE' },
      brandSlug
    );
    if (res.ok) {
      setStatusMsg('Membro removido da organização.');
      refreshDash(selectedId);
    } else {
      setStatusMsg(res.data?.message || 'Não foi possível remover este membro.');
    }
  }

  async function handleCreateCommunity(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !commName.trim()) return;
    const res = await apiFetchClient<any>(
      `/api/v1/organizations/${selectedId}/communities`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: commName.trim(),
          brandSlug,
          visibility: commVisibility,
          description: commDesc.trim(),
        }),
      },
      brandSlug
    );
    if (res.ok) {
      setCommName('');
      setCommDesc('');
      setStatusMsg(`Comunidade "${res.data.community.name}" criada com sucesso.`);
      refreshDash(selectedId);
    } else {
      setStatusMsg(res.data?.message || 'Não foi possível criar a comunidade.');
    }
  }

  if (loading) return <DashboardSkeleton title="A carregar organizações..." />;
  if (!authed) {
    return (
      <div className="p-8 rounded-3xl agora-surface text-center space-y-4">
        <Lock className="w-8 h-8 mx-auto" style={{ color: 'var(--accent)' }} />
        <div className="font-bold">Entre na sua conta para gerir organizações e comunidades</div>
        <Link href={withBrand('/entrar')} className="inline-block agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold">
          Entrar
        </Link>
      </div>
    );
  }

  const acc = dash?.accountingSummary || {};
  const orgCampaigns = dash?.campaigns || [];
  const isIllustrativeOrg = Boolean(dash?.organization?.is_demo || dash?.organization?.presentation_only);
  const computedOpGross = orgCampaigns.reduce((s: number, c: any) => s + getOperationalConfirmedMinor(c), 0);
  const computedIllustrative = orgCampaigns
    .filter((c: any) => isIllustrativeCampaign(c))
    .reduce((s: number, c: any) => s + getCampaignDisplayAmountMinor(c), 0);

  const grossMinor = isIllustrativeOrg ? 0 : Number(acc.confirmedGrossMinor ?? computedOpGross);
  const feeMinor = isIllustrativeOrg ? 0 : Number(acc.confirmedFeeMinor ?? Math.round(grossMinor * 0.069));
  const netMinor = isIllustrativeOrg ? 0 : Number(acc.confirmedNetMinor ?? Math.max(0, grossMinor - feeMinor));
  const illustrativeMinor = Number(
    acc.illustrativeMinor ?? acc.illustrativeAmountMinor ?? (isIllustrativeOrg ? Math.max(Number(acc.confirmedGrossMinor || 0), computedIllustrative) : computedIllustrative)
  );
  const pendingMinor = Number(acc.pendingAmountMinor ?? acc.pendingMinor ?? 0);
  const d1Minor = Number(acc.d1SettlementMinor ?? acc.d1Minor ?? 0);
  const availableMinor = isIllustrativeOrg ? 0 : Math.max(0, Number(acc.availableMinor ?? acc.availableAmountMinor ?? 0));
  const reservedMinor = Number(acc.reservedMinor ?? acc.reservedAmountMinor ?? 0);
  const withdrawnMinor = Number(acc.withdrawnMinor ?? acc.withdrawnAmountMinor ?? 0);
  const heldMinor = Number(acc.heldMinor ?? acc.heldAmountMinor ?? 0);

  async function handleOrgWithdrawal(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg('');
    if (availableMinor <= 0) {
      setStatusMsg('Não há saldo operacional disponível para levantamento. Valores ilustrativos nunca podem ser levantados.');
      return;
    }
    const requestedMinor = Math.round(Number(withdrawAmountReais.replace(',', '.')) * 100);
    if (!Number.isFinite(requestedMinor) || requestedMinor <= 0 || requestedMinor > availableMinor) {
      setStatusMsg(`Informe um valor até ${formatMinorBRL(availableMinor)}.`);
      return;
    }
    setWithdrawBusy(true);
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/withdrawals',
        {
          method: 'POST',
          body: JSON.stringify({
            organizationId: selectedId,
            mode: withdrawMode,
            pixKey: withdrawPixKey.trim(),
            amountMinor: requestedMinor,
          }),
        },
        brandSlug
      );
      if (res.ok) {
        setStatusMsg('Pedido de levantamento registado com sucesso.');
        setWithdrawAmountReais('');
        refreshDash(selectedId);
      } else {
        setStatusMsg(res.data?.message || 'Levantamento aguardando ativação de liquidação para esta organização.');
      }
    } finally {
      setWithdrawBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Organizações &amp; Comunidades</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Gerir comunidade, membros, convites, permissões, campanhas e saldos da sua instituição.
          </p>
        </div>
      </div>

      {statusMsg && <div className="p-3.5 rounded-xl agora-elevated text-xs font-semibold text-emerald-400">{statusMsg}</div>}

      {/* Create Organization */}
      <form onSubmit={handleCreateOrg} className="p-5 rounded-2xl agora-surface grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <input
          required
          value={newOrgName}
          onChange={(e) => setNewOrgName(e.target.value)}
          placeholder="Criar nova organização (igreja, família privada, associação, ONG...)"
          className="sm:col-span-6 px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
        />
        <select value={newOrgType} onChange={(e) => setNewOrgType(e.target.value)} className="sm:col-span-3 px-3 py-2.5 rounded-xl agora-elevated text-sm">
          <option value="association">Associação</option>
          <option value="church">Igreja</option>
          <option value="ngo">ONG</option>
          <option value="family_private">Família / Grupo Privado</option>
          <option value="community">Comunidade</option>
          <option value="club">Clube</option>
          <option value="enterprise">Empresa</option>
          <option value="creator">Criador</option>
          <option value="individual">Particular</option>
        </select>
        <button type="submit" className="sm:col-span-3 agora-btn-primary py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer">
          <PlusCircle className="w-4 h-4" /> Criar Organização
        </button>
      </form>

      {/* Org Selector */}
      {orgs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {orgs.map((o) => (
            <button
              key={o.id}
              onClick={() => setSelectedId(o.id)}
              className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={
                selectedId === o.id
                  ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }
              }
            >
              <Building2 className="w-3.5 h-3.5 inline mr-1.5" />
              {sanitizeCampaignTitle(o.name)} ({o.my_role})
            </button>
          ))}
        </div>
      )}

      {dash && (
        <div className="space-y-6">
          {/* Financial Summary */}
          <div className="p-6 rounded-3xl agora-surface space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-base">Resumo Financeiro · {sanitizeCampaignTitle(dash.organization.name)}</h2>
              <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                Taxa 6,9% · Liquidação D+1
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-4 rounded-2xl agora-elevated">
                <div style={{ color: 'var(--text-muted)' }}>Bruto Confirmado</div>
                <div className="text-lg font-mono-num font-extrabold mt-1">{formatMinorBRL(grossMinor)}</div>
              </div>
              <div className="p-4 rounded-2xl agora-elevated">
                <div style={{ color: 'var(--text-muted)' }}>Taxa (6,9%)</div>
                <div className="text-lg font-mono-num font-bold mt-1">{formatMinorBRL(feeMinor)}</div>
              </div>
              <div className="p-4 rounded-2xl agora-elevated">
                <div style={{ color: 'var(--text-muted)' }}>Líquido Confirmado</div>
                <div className="text-lg font-mono-num font-extrabold mt-1 text-emerald-400">{formatMinorBRL(netMinor)}</div>
              </div>
              <div className="p-4 rounded-2xl agora-elevated">
                <div style={{ color: 'var(--text-muted)' }}>Ilustrativo (Apresentação)</div>
                <div className="text-lg font-mono-num font-bold mt-1" style={{ color: 'var(--text-secondary)' }}>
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

            {/* Org Withdrawal Form */}
            <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <ArrowDownToLine className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Solicitar levantamento institucional
                </div>
                <div className="flex rounded-xl p-0.5 agora-elevated text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setWithdrawMode('manual')}
                    className="px-2.5 py-1 rounded-lg cursor-pointer"
                    style={withdrawMode === 'manual' ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { color: 'var(--text-secondary)' }}
                  >
                    Manual
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithdrawMode('auto')}
                    className="px-2.5 py-1 rounded-lg cursor-pointer"
                    style={withdrawMode === 'auto' ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { color: 'var(--text-secondary)' }}
                  >
                    Automático (D+1)
                  </button>
                </div>
              </div>

              <form onSubmit={handleOrgWithdrawal} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  required
                  value={withdrawPixKey}
                  onChange={(e) => setWithdrawPixKey(e.target.value)}
                  placeholder="Chave PIX da organização"
                  className="sm:col-span-5 px-3 py-2 rounded-xl agora-elevated text-xs outline-none"
                />
                <input
                  type="number"
                  step="0.01"
                  min="10"
                  disabled={availableMinor <= 0}
                  value={withdrawAmountReais}
                  onChange={(e) => setWithdrawAmountReais(e.target.value)}
                  placeholder={availableMinor > 0 ? `Até ${formatMinorBRL(availableMinor)}` : 'Sem saldo disponível'}
                  className="sm:col-span-4 px-3 py-2 rounded-xl agora-elevated font-mono-num text-xs outline-none disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={withdrawBusy || availableMinor <= 0}
                  className="sm:col-span-3 agora-btn-primary py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {withdrawBusy ? 'A solicitar...' : 'Solicitar levantamento'}
                </button>
              </form>
            </div>
          </div>

          {/* Members, Invitations & Communities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl agora-surface space-y-4">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Membros, Papéis &amp; Convites
              </h2>
              <div className="space-y-2 text-xs">
                {(dash.members || []).map((m: any) => (
                  <div key={m.id} className="p-3 rounded-xl agora-elevated flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate">
                      <strong>{m.display_name}</strong> ({m.email})
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {m.role === 'owner' ? (
                        <span className="uppercase font-mono-num" style={{ color: 'var(--accent)' }}>
                          {m.role}
                        </span>
                      ) : (
                        <>
                          <select
                            aria-label={`Papel de ${m.display_name}`}
                            value={m.role}
                            onChange={(e) => handleUpdateMemberRole(m.id, e.target.value)}
                            className="px-2 py-1 rounded-lg agora-surface font-mono-num text-[11px] uppercase outline-none"
                          >
                            <option value="admin">admin</option>
                            <option value="editor">editor</option>
                            <option value="member">member</option>
                            <option value="viewer">viewer</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(m.id)}
                            aria-label={`Remover ${m.display_name}`}
                            className="p-1 rounded-lg agora-surface text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {(dash.invitations || []).length > 0 && (
                <div className="space-y-1.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                    Convites Pendentes
                  </div>
                  {(dash.invitations || []).map((inv: any) => (
                    <div key={inv.id} className="p-2.5 rounded-xl agora-elevated flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate">{inv.email}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-num uppercase" style={{ color: 'var(--text-muted)' }}>
                          {inv.role} · {inv.status}
                        </span>
                        {inv.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleRevokeInvite(inv.id)}
                            className="text-rose-300 underline cursor-pointer"
                          >
                            Revogar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleInvite} className="flex flex-wrap gap-2 pt-2">
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Convidar membro por email..."
                  className="flex-1 min-w-[160px] px-3 py-2 rounded-xl agora-elevated text-xs outline-none"
                />
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as any)}
                  className="px-2.5 py-2 rounded-xl agora-elevated text-xs outline-none"
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="member">Membro</option>
                  <option value="viewer">Leitor</option>
                </select>
                <button type="submit" className="agora-btn-primary px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <UserPlus className="w-3.5 h-3.5" /> Convidar
                </button>
              </form>
            </div>

            {/* Gerir Comunidades */}
            <div className="p-6 rounded-3xl agora-surface space-y-4">
              <h2 className="font-bold text-base flex items-center gap-2">
                <HeartHandshake className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Gerir comunidade
              </h2>
              <div className="space-y-2 text-xs">
                {(dash.communities || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>Nenhuma comunidade criada ainda para esta organização.</p>
                ) : (
                  (dash.communities || []).map((cm: any) => (
                    <Link
                      key={cm.id}
                      href={withBrand(`/comunidades/${cm.slug}`)}
                      className="p-3 rounded-xl agora-elevated flex justify-between items-center hover:underline"
                    >
                      <span className="font-bold">{sanitizeCampaignTitle(cm.name)}</span>
                      <span className="text-[11px] font-mono-num uppercase" style={{ color: 'var(--text-muted)' }}>
                        {cm.visibility} · {cm.member_count || 0} membros
                      </span>
                    </Link>
                  ))
                )}
              </div>

              <form onSubmit={handleCreateCommunity} className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                  Nova Comunidade
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    required
                    minLength={3}
                    value={commName}
                    onChange={(e) => setCommName(e.target.value)}
                    placeholder="Nome da comunidade"
                    className="sm:col-span-2 px-3 py-2 rounded-xl agora-elevated text-xs outline-none"
                  />
                  <select
                    value={commVisibility}
                    onChange={(e) => setCommVisibility(e.target.value as any)}
                    className="px-2.5 py-2 rounded-xl agora-elevated text-xs outline-none"
                  >
                    <option value="public">Pública</option>
                    <option value="private">Privada</option>
                  </select>
                </div>
                <input
                  value={commDesc}
                  onChange={(e) => setCommDesc(e.target.value)}
                  placeholder="Descrição breve da comunidade..."
                  className="w-full px-3 py-2 rounded-xl agora-elevated text-xs outline-none"
                />
                <button type="submit" className="agora-btn-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  Criar Comunidade
                </button>
              </form>
            </div>
          </div>

          {/* Organization Campaigns */}
          <div className="p-6 rounded-3xl agora-surface space-y-4">
            <h2 className="font-bold text-base">Campanhas da Organização ({(dash.campaigns || []).length})</h2>
            <div className="space-y-2 text-xs">
              {(dash.campaigns || []).map((c: any) => (
                <Link
                  key={c.id}
                  href={withBrand(`/campanhas/${c.slug}`)}
                  className="p-3 rounded-xl agora-elevated flex justify-between hover:underline"
                >
                  <span className="font-bold">{sanitizeCampaignTitle(c.title)}</span>
                  <span className="font-mono-num">
                    {isIllustrativeCampaign(c)
                      ? `${formatMinorBRL(getCampaignDisplayAmountMinor(c))} (ilustrativo)`
                      : formatMinorBRL(c.confirmed_amount_minor)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
