'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Building2, Lock, PlusCircle, UserPlus, Users } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { DashboardSkeleton } from './DashboardSkeleton';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';

export function OrgDashboardClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const [orgs, setOrgs] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [dash, setDash] = useState<any>(null);
  const [authed, setAuthed] = useState(true);
  const [loading, setLoading] = useState(true);

  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgType, setNewOrgType] = useState('association');
  const [inviteEmail, setInviteEmail] = useState('');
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

  useEffect(() => {
    loadOrgs();
  }, [brandSlug]);

  useEffect(() => {
    if (!selectedId) return;
    apiFetchClient<any>(`/api/v1/organizations/${selectedId}/dashboard`, {}, brandSlug).then((res) => {
      if (res.ok) setDash(res.data);
    });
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
      setStatusMsg(`Organização "${res.data.organization.name}" criada com isolamento institucional.`);
      setSelectedId(res.data.organization.id);
      loadOrgs();
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !inviteEmail) return;
    const res = await apiFetchClient<any>(
      `/api/v1/organizations/${selectedId}/invitations`,
      { method: 'POST', body: JSON.stringify({ email: inviteEmail, role: 'editor' }) },
      brandSlug
    );
    if (res.ok) {
      setInviteEmail('');
      setStatusMsg('Convite criado com sucesso.');
      const refresh = await apiFetchClient<any>(`/api/v1/organizations/${selectedId}/dashboard`, {}, brandSlug);
      if (refresh.ok) setDash(refresh.data);
    }
  }

  if (loading) return <DashboardSkeleton title="A carregar organizações..." />;
  if (!authed) {
    return (
      <div className="p-8 rounded-3xl agora-surface text-center space-y-4">
        <Lock className="w-8 h-8 mx-auto" style={{ color: 'var(--accent)' }} />
        <div className="font-bold">Entre na sua conta para gerir organizações</div>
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
          <h1 className="text-2xl font-extrabold">Área de Organizações</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Administração institucional com isolamento estrito entre organizações, membros, convites e comunidades.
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
              {o.name} ({o.my_role})
            </button>
          ))}
        </div>
      )}

      {dash && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl agora-surface">
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Bruto Confirmado (Sandbox)</div>
              <div className="text-2xl font-mono-num font-extrabold mt-1">
                {formatMinorBRL(dash.accountingSummary.confirmedGrossMinor)}
              </div>
            </div>
            <div className="p-5 rounded-2xl agora-surface">
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Líquido Registado (Sandbox)</div>
              <div className="text-2xl font-mono-num font-extrabold mt-1">
                {formatMinorBRL(dash.accountingSummary.confirmedNetMinor)}
              </div>
            </div>
            <div className="p-5 rounded-2xl agora-surface">
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Membros · Campanhas</div>
              <div className="text-2xl font-mono-num font-extrabold mt-1">
                {dash.members.length} · {dash.campaigns.length}
              </div>
            </div>
          </div>

          <p className="text-[11px] p-3 rounded-xl agora-elevated" style={{ color: 'var(--text-muted)' }}>
            {dash.accountingSummary.accountingDisclaimer}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl agora-surface space-y-4">
              <h2 className="font-bold text-base flex items-center gap-2"><Users className="w-4 h-4" /> Membros & Convites</h2>
              <div className="space-y-2 text-xs">
                {dash.members.map((m: any) => (
                  <div key={m.id} className="p-3 rounded-xl agora-elevated flex justify-between">
                    <span><strong>{m.display_name}</strong> ({m.email})</span>
                    <span className="uppercase font-mono-num" style={{ color: 'var(--accent)' }}>{m.role}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleInvite} className="flex gap-2 pt-2">
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Convidar membro por email..."
                  className="flex-1 px-3 py-2 rounded-xl agora-elevated text-xs outline-none"
                />
                <button type="submit" className="agora-btn-primary px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <UserPlus className="w-3.5 h-3.5" /> Convidar
                </button>
              </form>
            </div>

            <div className="p-6 rounded-3xl agora-surface space-y-4">
              <h2 className="font-bold text-base">Campanhas da Organização</h2>
              <div className="space-y-2 text-xs">
                {dash.campaigns.map((c: any) => (
                  <Link key={c.id} href={withBrand(`/campanhas/${c.slug}`)} className="p-3 rounded-xl agora-elevated flex justify-between hover:underline">
                    <span className="font-bold">{c.title}</span>
                    <span className="font-mono-num">{formatMinorBRL(c.confirmed_amount_minor)}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
