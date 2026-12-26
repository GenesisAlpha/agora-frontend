'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CheckCircle2, Mic, ShieldAlert, Sparkles } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';

export function AiCampaignCreatorClient({
  brandSlug,
  isPreviewHost,
}: {
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
}) {
  const [notes, setNotes] = useState('');
  const [audioTranscript, setAudioTranscript] = useState('');
  const [photoDesc, setPhotoDesc] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [location, setLocation] = useState('');
  const [targetBrand, setTargetBrand] = useState<BrandSlug>(brandSlug);
  const [visibility, setVisibility] = useState<'public' | 'unlisted' | 'private'>('public');

  const [proposal, setProposal] = useState<any>(null);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [createdCampaign, setCreatedCampaign] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetchClient<{ items: any[] }>('/api/v1/organizations/mine', {}, brandSlug).then((res) => {
      if (res.ok && res.data?.items?.length) {
        setOrgs(res.data.items);
        setSelectedOrgId(res.data.items[0].id);
      }
    });
  }, [brandSlug]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/ai/assist-campaign',
        {
          method: 'POST',
          body: JSON.stringify({
            brandSlug: targetBrand,
            notes,
            audioTranscript: audioTranscript || undefined,
            photoDescriptions: photoDesc ? photoDesc.split('\n').map((s) => s.trim()).filter(Boolean) : undefined,
            beneficiaryName: beneficiaryName || undefined,
            location: location || undefined,
          }),
        },
        brandSlug
      );
      if (!res.ok) {
        setError(res.data?.error || 'Erro ao gerar proposta assistida.');
        return;
      }
      setProposal(res.data.proposal);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveCampaign() {
    if (!proposal || !selectedOrgId) {
      setError('Entre na sua conta e selecione uma organização para publicar a campanha.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/campaigns',
        {
          method: 'POST',
          body: JSON.stringify({
            organizationId: selectedOrgId,
            primaryBrand: targetBrand,
            publishedBrands: [targetBrand],
            title: proposal.title,
            subtitle: proposal.subtitle,
            story: proposal.description,
            whatsappSummary: proposal.whatsappSummary,
            category: proposal.suggestedCategory,
            visibility,
            campaignType: 'temporary',
            beneficiaryName: beneficiaryName || 'Beneficiário Informado pelo Promotor',
            location: location || 'Brasil',
            goalAmountMinor: proposal.suggestedGoalMinor,
            isSensitive: Boolean(proposal.isSensitive),
            publishImmediately: true,
          }),
        },
        brandSlug
      );
      if (!res.ok) {
        setError(res.data?.error || 'Não foi possível criar a campanha.');
        return;
      }
      setCreatedCampaign(res.data.campaign);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
          <Sparkles className="w-4 h-4" /> Criação Assistida AI-Native + Kit WhatsApp
        </div>
        <h1 className="text-3xl font-extrabold">Estruture sua campanha com transparência</h1>
        <p className="text-sm max-w-2xl" style={{ color: 'var(--text-muted)' }}>
          Envie notas, transcrição de áudio e descrições de fotos. A IA organiza apenas os factos informados — nunca
          inventa histórias, provas ou diagnósticos — e gera o kit de divulgação (card social, story vertical e resumo
          WhatsApp) para revisão humana.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={handleGenerate} className="lg:col-span-6 p-6 rounded-3xl agora-surface space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold">Marca de destino</label>
              <select
                value={targetBrand}
                onChange={(e) => setTargetBrand(e.target.value as BrandSlug)}
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              >
                <option value="agora">Agora.Charity (Institucional / Projetos)</option>
                <option value="ajudar">Ajudar.Charity (Solidariedade / Causas)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Visibilidade</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              >
                <option value="public">Pública (Indexável)</option>
                <option value="unlisted">Não listada (Só por link)</option>
                <option value="private">Privada (Restrita / Não indexada)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold">Beneficiário</label>
              <input
                type="text"
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
                placeholder="Ex.: Associação Comunitária..."
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Localização</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex.: Curitiba, PR"
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold">Relato principal & objetivo (mín. 15 caracteres)</label>
            <textarea
              rows={4}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Descreva os factos reais da iniciativa, quem beneficia e a meta estimada (ex.: R$ 5.000)..."
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Transcrição de áudio WhatsApp (opcional)
            </label>
            <textarea
              rows={2}
              value={audioTranscript}
              onChange={(e) => setAudioTranscript(e.target.value)}
              placeholder="Cole aqui a transcrição de um áudio enviado pelo promotor..."
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold">Descrição das fotos (1 por linha, opcional)</label>
            <textarea
              rows={2}
              value={photoDesc}
              onChange={(e) => setPhotoDesc(e.target.value)}
              placeholder="Foto 1: Espaço da biblioteca sendo preparado pelos voluntários"
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full agora-btn-primary py-3.5 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
          >
            {loading ? 'A estruturar proposta & kit visual...' : 'Gerar Proposta + Kit de Divulgação'}
          </button>
        </form>

        {/* Proposal Preview & Publish */}
        <div className="lg:col-span-6 space-y-5">
          {!proposal ? (
            <div className="p-8 rounded-3xl agora-surface text-center space-y-3 h-full flex flex-col justify-center">
              <Sparkles className="w-8 h-8 mx-auto" style={{ color: 'var(--accent)' }} />
              <div className="font-bold">Aguardando os dados do promotor</div>
              <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--text-muted)' }}>
                Preencha o formulário ao lado para gerar título, descrição, resumo WhatsApp, categoria, meta sugerida,
                card social 1200×630 e story vertical 1080×1920.
              </p>
            </div>
          ) : (
            <div className="p-6 rounded-3xl agora-surface space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-full" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
                  Proposta Estruturada · {proposal.suggestedCategory}
                </span>
                <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                  {proposal.providerUsed}
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-extrabold">{proposal.title}</h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{proposal.subtitle}</p>
                <div className="p-3.5 rounded-xl agora-elevated text-xs whitespace-pre-line leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {proposal.description}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl agora-elevated">
                  <div style={{ color: 'var(--text-muted)' }}>Meta Sugerida</div>
                  <div className="font-mono-num font-bold mt-0.5">
                    {proposal.suggestedGoalMinor ? formatMinorBRL(proposal.suggestedGoalMinor) : 'Opcional / Contínua'}
                  </div>
                </div>
                <div className="p-3 rounded-xl agora-elevated">
                  <div style={{ color: 'var(--text-muted)' }}>Sensibilidade</div>
                  <div className="font-bold mt-0.5">
                    {proposal.isSensitive ? 'Sensível (Moderação Humana)' : 'Padrão (Revisão Promotor)'}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl agora-elevated text-xs space-y-1">
                <div className="font-bold">Resumo para WhatsApp:</div>
                <p style={{ color: 'var(--text-secondary)' }}>{proposal.whatsappSummary}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold">Card Redes Sociais (1200×630)</div>
                  <div
                    className="rounded-xl overflow-hidden border"
                    style={{ borderColor: 'var(--border-subtle)' }}
                    dangerouslySetInnerHTML={{ __html: proposal.socialCardSvg }}
                  />
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] font-bold">Story Vertical (9:16)</div>
                  <div
                    className="rounded-xl overflow-hidden border max-h-44 flex items-center justify-center"
                    style={{ borderColor: 'var(--border-subtle)' }}
                    dangerouslySetInnerHTML={{ __html: proposal.verticalStorySvg }}
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{proposal.safetyDisclaimer}</span>
              </div>

              {createdCampaign ? (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 space-y-2">
                  <div className="font-bold text-sm flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Campanha criada ({createdCampaign.status})!
                  </div>
                  <Link
                    href={`/campanhas/${createdCampaign.slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
                    className="inline-block text-xs font-bold underline"
                  >
                    Abrir página da campanha →
                  </Link>
                </div>
              ) : orgs.length > 0 ? (
                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="text-xs font-bold">Publicar na Organização:</label>
                  <select
                    value={selectedOrgId}
                    onChange={(e) => setSelectedOrgId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl agora-elevated text-sm outline-none"
                  >
                    {orgs.map((o) => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveCampaign}
                    className="w-full agora-btn-primary py-3 rounded-xl font-extrabold text-sm cursor-pointer"
                  >
                    {saving ? 'A guardar campanha...' : 'Confirmar Revisão & Criar Campanha'}
                  </button>
                </div>
              ) : (
                <Link
                  href={`/entrar${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
                  className="block text-center py-3 rounded-xl agora-elevated text-xs font-bold"
                >
                  Entre na sua conta para guardar e publicar esta proposta →
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
