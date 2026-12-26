'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Lock, PlusCircle, Share2, Sparkles } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { DashboardSkeleton } from './DashboardSkeleton';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';

export function PromoterDashboardClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const [campaigns, setCampaigns] = useState<any[]>([]);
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
  const [msg, setMsg] = useState('');
  const [promoKit, setPromoKit] = useState<any>(null);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  async function loadData() {
    const [cRes, oRes] = await Promise.all([
      apiFetchClient<any>('/api/v1/campaigns/mine', {}, brandSlug),
      apiFetchClient<any>('/api/v1/organizations/mine', {}, brandSlug),
    ]);
    if (cRes.status === 401) {
      setAuthed(false);
      setLoading(false);
      return;
    }
    if (cRes.ok) setCampaigns(cRes.data.items || []);
    if (oRes.ok && oRes.data.items?.length) {
      setOrgs(oRes.data.items);
      setOrgId(oRes.data.items[0].id);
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
      setMsg(`Erro: ${res.data?.error || 'verifique os campos'}`);
      return;
    }
    setMsg(`Campanha criada (${res.data.campaign.status}): ${res.data.campaign.slug}`);
    setTitle('');
    setStory('');
    setShowNew(false);
    loadData();
  }

  async function loadPromoKit(campaignId: string) {
    const res = await apiFetchClient<any>(`/api/v1/campaigns/${campaignId}/promo-kit`, {}, brandSlug);
    if (res.ok) setPromoKit(res.data);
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
          <h1 className="text-2xl font-extrabold">Área do Promotor</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Gerencie suas campanhas, metas, atualizações e materiais de divulgação (sem botões de levantamento real).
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

      <div className="space-y-4">
        {campaigns.map((c) => (
          <div key={c.id} className="p-5 rounded-2xl agora-surface flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[11px] font-mono-num">
                <span className="px-2 py-0.5 rounded agora-elevated uppercase">{c.status}</span>
                <span className="px-2 py-0.5 rounded agora-elevated uppercase">{c.visibility}</span>
                <span style={{ color: 'var(--text-muted)' }}>{c.organization_name}</span>
              </div>
              <Link href={withBrand(`/campanhas/${c.slug}`)} className="font-bold text-base hover:underline block">
                {c.title}
              </Link>
              <div className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                Confirmado: <strong>{formatMinorBRL(c.confirmed_amount_minor)}</strong> ({c.confirmed_count} apoios)
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => loadPromoKit(c.id)}
                className="px-3.5 py-2 rounded-xl agora-elevated text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Kit Divulgação
              </button>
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
