'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  ImagePlus,
  Infinity as InfinityIcon,
  Lock,
  Mic,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiFetchClient, getStoredToken, resolveMediaUrl } from '@/lib/api';
import { BRAND_CONFIG, BrandSlug, formatMinorBRL } from '@/lib/brand';

async function compressImageToDataUrl(file: File, maxDim = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler a imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Formato de imagem inválido.'));
      };
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function AiCampaignCreatorClient({
  brandSlug,
  isPreviewHost,
}: {
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
}) {
  const [tab, setTab] = useState<'ai' | 'manual'>('manual');

  // Shared campaign fields
  const [targetBrand, setTargetBrand] = useState<BrandSlug>(brandSlug);
  const [visibility, setVisibility] = useState<'public' | 'unlisted' | 'private'>('public');
  const [campaignType, setCampaignType] = useState<'temporary' | 'permanent'>('temporary');
  const [endsAt, setEndsAt] = useState('');
  const [category, setCategory] = useState(BRAND_CONFIG[brandSlug].categories[0]?.slug || 'comunidades');
  const [promoterName, setPromoterName] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [beneficiaryRelation, setBeneficiaryRelation] = useState('Próprio / Instituição');
  const [location, setLocation] = useState('');
  const [goalReais, setGoalReais] = useState('5000');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [coverUploadDataUrl, setCoverUploadDataUrl] = useState('');
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [publishImmediately, setPublishImmediately] = useState(true);

  // Manual mode fields
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [story, setStory] = useState('');
  const [transparencyNote, setTransparencyNote] = useState('');

  // AI mode fields
  const [notes, setNotes] = useState('');
  const [audioTranscript, setAudioTranscript] = useState('');
  const [photoDesc, setPhotoDesc] = useState('');
  const [proposal, setProposal] = useState<any>(null);

  // Auth, Orgs & Quick Org creation
  const [authUser, setAuthUser] = useState<any>(null);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [quickOrgName, setQuickOrgName] = useState('');
  const [quickOrgType, setQuickOrgType] = useState('association');
  const [creatingOrg, setCreatingOrg] = useState(false);

  const [loading, setLoading] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [saving, setSaving] = useState(false);
  const [createdCampaign, setCreatedCampaign] = useState<any>(null);
  const [copiedPrivateLink, setCopiedPrivateLink] = useState(false);
  const [error, setError] = useState('');

  const brandCategories = BRAND_CONFIG[targetBrand].categories;

  useEffect(() => {
    if (!getStoredToken()) return;
    Promise.all([
      apiFetchClient<{ user: any }>('/api/v1/auth/me', {}, brandSlug),
      apiFetchClient<{ items: any[] }>('/api/v1/organizations/mine', {}, brandSlug),
    ]).then(([meRes, orgRes]) => {
      if (meRes.ok && meRes.data?.user) {
        setAuthUser(meRes.data.user);
        setPromoterName((prev) => prev || meRes.data.user.displayName || '');
      }
      if (orgRes.ok && orgRes.data?.items?.length) {
        setOrgs(orgRes.data.items);
        setSelectedOrgId(orgRes.data.items[0].id);
      }
    });
  }, [brandSlug]);

  async function tryUploadImageToApi(dataUrl: string, filename: string): Promise<string> {
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/campaigns/upload-media',
        {
          method: 'POST',
          body: JSON.stringify({ dataUrl, filename }),
        },
        brandSlug
      );
      if (res.ok && (res.data?.url || res.data?.imageUrl)) {
        return resolveMediaUrl(res.data.url || res.data.imageUrl) || dataUrl;
      }
    } catch {
      // Fallback gracefully to compressed data URL
    }
    return dataUrl;
  }

  async function handleCoverFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError('A imagem de capa deve ter no máximo 8 MB.');
      return;
    }
    setError('');
    setUploadingMedia(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      const storedUrl = await tryUploadImageToApi(compressed, file.name);
      setCoverUploadDataUrl(storedUrl);
    } catch {
      setError('Não foi possível processar a imagem de capa.');
    } finally {
      setUploadingMedia(false);
    }
  }

  async function handleGalleryFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).slice(0, 6);
    if (!files.length) return;
    setError('');
    setUploadingMedia(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        if (file.size > 8 * 1024 * 1024) continue;
        const compressed = await compressImageToDataUrl(file, 1080, 0.78);
        const storedUrl = await tryUploadImageToApi(compressed, file.name);
        uploaded.push(storedUrl);
      }
      if (uploaded.length) {
        setGalleryUrls((prev) => [...prev, ...uploaded].slice(0, 10));
      }
    } catch {
      setError('Não foi possível processar uma ou mais imagens da galeria.');
    } finally {
      setUploadingMedia(false);
    }
  }

  function addGalleryImage() {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed) return;
    setGalleryUrls((prev) => [...prev, trimmed].slice(0, 10));
    setNewGalleryUrl('');
  }

  function removeGalleryImage(idx: number) {
    setGalleryUrls((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleQuickCreateOrg(e: React.FormEvent) {
    e.preventDefault();
    if (quickOrgName.trim().length < 2) return;
    setCreatingOrg(true);
    setError('');
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/organizations',
        {
          method: 'POST',
          body: JSON.stringify({
            name: quickOrgName.trim(),
            orgType: quickOrgType,
            primaryBrand: targetBrand,
          }),
        },
        brandSlug
      );
      if (!res.ok || !res.data?.organization) {
        setError(res.data?.message || 'Não foi possível criar a organização.');
        return;
      }
      const created = res.data.organization;
      setOrgs((prev) => [created, ...prev]);
      setSelectedOrgId(created.id);
      setQuickOrgName('');
    } finally {
      setCreatingOrg(false);
    }
  }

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
            photoDescriptions: photoDesc
              ? photoDesc
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean)
              : undefined,
            beneficiaryName: beneficiaryName || undefined,
            location: location || undefined,
          }),
        },
        brandSlug
      );
      if (!res.ok) {
        setError(res.data?.message || 'Não foi possível estruturar a proposta.');
        return;
      }
      const p = res.data.proposal;
      setProposal(p);
      setTitle(p.title || '');
      setSubtitle(p.subtitle || '');
      setStory(p.description || '');
      if (p.suggestedCategory) setCategory(p.suggestedCategory);
      if (p.suggestedGoalMinor) setGoalReais(String(Math.round(p.suggestedGoalMinor / 100)));
    } finally {
      setLoading(false);
    }
  }

  async function handlePublishCampaign(publishNow: boolean) {
    if (!authUser) {
      setError('Inicie sessão com o seu Atlas ID para publicar a campanha.');
      return;
    }
    if (!selectedOrgId) {
      setError('Crie ou selecione uma organização promotora antes de publicar.');
      return;
    }
    const finalTitle = (title || proposal?.title || '').trim();
    const finalStory = (story || proposal?.description || '').trim();
    if (finalTitle.length < 6) {
      setError('O título da campanha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (finalStory.length < 20) {
      setError('A história da campanha deve ter pelo menos 20 caracteres.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const goalMinor =
        campaignType === 'permanent' && !goalReais
          ? null
          : goalReais
            ? Math.round(Number(goalReais.replace(',', '.')) * 100)
            : null;

      const resolvedCover = coverImageUrl.trim() || coverUploadDataUrl || undefined;
      const resolvedGallery = galleryUrls.filter(Boolean);

      const res = await apiFetchClient<any>(
        '/api/v1/campaigns',
        {
          method: 'POST',
          body: JSON.stringify({
            organizationId: selectedOrgId,
            primaryBrand: targetBrand,
            publishedBrands: [targetBrand],
            brandScope: targetBrand,
            title: finalTitle,
            subtitle: (subtitle || proposal?.subtitle || '').trim(),
            story: finalStory,
            whatsappSummary: proposal?.whatsappSummary || `${finalTitle} — apoie na plataforma.`,
            category,
            visibility,
            campaignType,
            durationType: campaignType,
            endsAt: campaignType === 'temporary' && endsAt ? new Date(`${endsAt}T23:59:59-03:00`).toISOString() : null,
            promoterName: promoterName.trim() || authUser?.displayName || undefined,
            beneficiaryName: beneficiaryName.trim() || 'Beneficiário Informado pelo Promotor',
            beneficiaryRelation: beneficiaryRelation.trim() || 'Próprio / Instituição',
            location: location.trim() || 'Brasil',
            goalAmountMinor: Number.isFinite(goalMinor) ? goalMinor : null,
            coverImageUrl: resolvedCover,
            galleryUrls: resolvedGallery.length ? resolvedGallery : undefined,
            galleryImages: resolvedGallery.length ? resolvedGallery.map((src) => ({ src, alt: finalTitle })) : undefined,
            transparencyNote: transparencyNote.trim() || undefined,
            isSensitive: Boolean(proposal?.isSensitive),
            publishImmediately: publishNow,
          }),
        },
        brandSlug
      );
      if (!res.ok) {
        setError(res.data?.message || res.data?.error || 'Não foi possível guardar a campanha.');
        return;
      }
      setCreatedCampaign(res.data.campaign);
    } finally {
      setSaving(false);
    }
  }

  const previewTitle = title || proposal?.title || 'Título da sua campanha';
  const previewSubtitle = subtitle || proposal?.subtitle || 'Resumo claro do propósito e do impacto na comunidade.';
  const previewGoal = goalReais ? Math.round(Number(goalReais.replace(',', '.')) * 100) : 0;
  const previewImage = coverUploadDataUrl || coverImageUrl;

  const createdHref = createdCampaign
    ? `/campanhas/${createdCampaign.slug}${
        createdCampaign.private_access_token
          ? `?token=${encodeURIComponent(createdCampaign.private_access_token)}${isPreviewHost ? `&brand=${brandSlug}` : ''}`
          : isPreviewHost
            ? `?brand=${brandSlug}`
            : ''
      }`
    : '';

  async function copyPrivateCampaignLink() {
    if (!createdHref || typeof window === 'undefined') return;
    await navigator.clipboard.writeText(`${window.location.origin}${createdHref}`).catch(() => undefined);
    setCopiedPrivateLink(true);
    setTimeout(() => setCopiedPrivateLink(false), 2000);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            <Sparkles className="w-4 h-4" /> Criar Campanha
          </div>
          <h1 className="text-3xl font-extrabold">Estruture e publique a sua campanha</h1>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--text-muted)' }}>
            Preencha todos os detalhes da iniciativa — capa, galeria, meta, prazo, promotor, beneficiário e visibilidade — ou utilize o Assistente IA para organizar a história.
          </p>
        </div>

        <div className="flex rounded-xl p-1 agora-surface text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab('manual')}
            className="px-4 py-2 rounded-lg cursor-pointer transition-colors"
            style={tab === 'manual' ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { color: 'var(--text-secondary)' }}
          >
            Formulário Completo
          </button>
          <button
            type="button"
            onClick={() => setTab('ai')}
            className="px-4 py-2 rounded-lg cursor-pointer transition-colors"
            style={tab === 'ai' ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { color: 'var(--text-secondary)' }}
          >
            Assistente IA
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl agora-surface space-y-5">
          {/* Common settings */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold">Marca</label>
              <select
                value={targetBrand}
                onChange={(e) => {
                  const next = e.target.value as BrandSlug;
                  setTargetBrand(next);
                  setCategory(BRAND_CONFIG[next].categories[0]?.slug || 'comunidades');
                }}
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              >
                <option value="agora">Agora.Charity</option>
                <option value="ajudar">Ajudar.Charity</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              >
                {brandCategories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Visibilidade</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              >
                <option value="public">Pública</option>
                <option value="unlisted">Não listada (só por link)</option>
                <option value="private">Privada (acesso restrito)</option>
              </select>
            </div>
          </div>

          {/* Duration, Goal & Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold">Tipo de Prazo</label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setCampaignType('temporary')}
                  className="py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  style={
                    campaignType === 'temporary'
                      ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
                  }
                >
                  <Calendar className="w-3.5 h-3.5" /> Prazo
                </button>
                <button
                  type="button"
                  onClick={() => setCampaignType('permanent')}
                  className="py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  style={
                    campaignType === 'permanent'
                      ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
                  }
                >
                  <InfinityIcon className="w-3.5 h-3.5" /> Contínua
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">
                Meta em R$ {campaignType === 'permanent' ? '(opcional)' : ''}
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={goalReais}
                onChange={(e) => setGoalReais(e.target.value)}
                placeholder="Ex.: 5000"
                className="w-full px-3 py-2.5 rounded-xl agora-elevated font-mono-num text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Data de encerramento</label>
              <input
                type="date"
                disabled={campaignType === 'permanent'}
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none disabled:opacity-40"
              />
            </div>
          </div>

          {/* Promoter, Beneficiary & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold">Promotor / Responsável</label>
              <input
                type="text"
                value={promoterName}
                onChange={(e) => setPromoterName(e.target.value)}
                placeholder="Nome de quem organiza a campanha"
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Beneficiário</label>
              <input
                type="text"
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
                placeholder="Quem recebe o apoio"
                className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Relação com o beneficiário</label>
              <input
                type="text"
                value={beneficiaryRelation}
                onChange={(e) => setBeneficiaryRelation(e.target.value)}
                placeholder="Ex.: Próprio, Associação, Familiar"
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

          {/* Cover & Gallery Images */}
          <div className="p-4 rounded-2xl agora-elevated space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold flex items-center gap-1.5">
                <ImagePlus className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Imagem Principal &amp; Galeria
              </div>
              {uploadingMedia && (
                <span className="text-[11px]" style={{ color: 'var(--accent)' }}>
                  A processar imagem...
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="url"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="URL da imagem de capa (https://...)"
                className="px-3 py-2 rounded-xl agora-surface text-xs outline-none"
              />
              <label className="px-3 py-2 rounded-xl agora-surface text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90">
                <ImagePlus className="w-3.5 h-3.5" /> Enviar imagem de capa
                <input type="file" accept="image/*" onChange={handleCoverFileChange} className="hidden" />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="url"
                value={newGalleryUrl}
                onChange={(e) => setNewGalleryUrl(e.target.value)}
                placeholder="Adicionar URL de imagem à galeria..."
                className="sm:col-span-6 px-3 py-2 rounded-xl agora-surface text-xs outline-none"
              />
              <button
                type="button"
                onClick={addGalleryImage}
                className="sm:col-span-2 px-3 py-2 rounded-xl agora-surface text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> URL
              </button>
              <label className="sm:col-span-4 px-3 py-2 rounded-xl agora-surface text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90">
                <ImagePlus className="w-3.5 h-3.5" /> Enviar galeria
                <input type="file" accept="image/*" multiple onChange={handleGalleryFilesChange} className="hidden" />
              </label>
            </div>
            {galleryUrls.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {galleryUrls.map((u, idx) => (
                  <div key={`${u.slice(0, 24)}-${idx}`} className="relative group w-16 h-12 rounded-lg overflow-hidden border" style={{ borderColor: 'var(--border-subtle)' }}>
                    <img src={u} alt={`Galeria ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      aria-label={`Remover foto ${idx + 1}`}
                      className="absolute top-0.5 right-0.5 p-0.5 rounded bg-black/70 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {tab === 'ai' ? (
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold">Relato principal &amp; objetivo (mín. 15 caracteres)</label>
                <textarea
                  rows={4}
                  required
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Descreva os factos reais da iniciativa, quem beneficia e como os recursos serão aplicados..."
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Transcrição de áudio (opcional)
                </label>
                <textarea
                  rows={2}
                  value={audioTranscript}
                  onChange={(e) => setAudioTranscript(e.target.value)}
                  placeholder="Cole aqui a transcrição de um áudio explicativo..."
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold">Descrição das fotos (1 por linha, opcional)</label>
                <textarea
                  rows={2}
                  value={photoDesc}
                  onChange={(e) => setPhotoDesc(e.target.value)}
                  placeholder="Foto 1: Espaço da biblioteca a ser preparado pelos voluntários"
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full agora-btn-primary py-3.5 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
              >
                {loading ? 'A estruturar proposta...' : 'Gerar Proposta + Kit de Divulgação'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold">Título da campanha</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex.: Reforma da biblioteca comunitária do bairro"
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold">Subtítulo / Resumo</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Uma frase direta que explique o impacto da campanha"
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold">História completa</label>
                <textarea
                  rows={5}
                  required
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  placeholder="Conte com transparência quem organiza, quem beneficia e como os recursos serão aplicados..."
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold">Nota de transparência (opcional)</label>
                <textarea
                  rows={2}
                  value={transparencyNote}
                  onChange={(e) => setTransparencyNote(e.target.value)}
                  placeholder="Ex.: Prestação de contas mensal com notas fiscais nas atualizações."
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Live Preview & Publish Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-3xl agora-surface space-y-5 sticky top-24">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
                <Eye className="w-4 h-4" /> Pré-visualização da Campanha
              </span>
              <span className="text-[11px] uppercase font-mono-num px-2 py-0.5 rounded agora-elevated">
                {visibility === 'public' ? 'Pública' : visibility === 'private' ? 'Privada' : 'Não listada'}
              </span>
            </div>

            {/* Live Card Preview */}
            <div className="rounded-2xl overflow-hidden border" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}>
              <div className="h-40 relative overflow-hidden flex items-center justify-center" style={{ background: 'var(--bg-obsidian)' }}>
                {previewImage ? (
                  <img src={previewImage} alt="Pré-visualização" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Imagem de capa</span>
                )}
                <span className="absolute top-3 left-3 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-black/60 text-amber-200">
                  {category}
                </span>
                {galleryUrls.length > 0 && (
                  <span className="absolute bottom-2.5 right-2.5 text-[10px] font-mono-num px-2 py-0.5 rounded-full bg-black/65 text-white">
                    +{galleryUrls.length} fotos
                  </span>
                )}
              </div>
              <div className="p-4 space-y-2">
                <h2 className="font-display font-bold text-base leading-snug">{previewTitle}</h2>
                <p className="text-xs line-clamp-2" style={{ color: 'var(--text-muted)' }}>{previewSubtitle}</p>
                <div className="text-[11px] space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {promoterName && <div>Promotor: <strong>{promoterName}</strong></div>}
                  {beneficiaryName && <div>Beneficiário: <strong>{beneficiaryName}</strong></div>}
                </div>
                <div className="pt-2 border-t flex justify-between text-xs font-mono-num" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span>{previewGoal > 0 ? `Meta: ${formatMinorBRL(previewGoal)}` : 'Iniciativa contínua'}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{location || 'Brasil'}</span>
                </div>
              </div>
            </div>

            {proposal?.whatsappSummary && (
              <div className="p-3 rounded-xl agora-elevated text-xs space-y-1">
                <div className="font-bold">Resumo para partilha:</div>
                <p style={{ color: 'var(--text-secondary)' }}>{proposal.whatsappSummary}</p>
              </div>
            )}

            {proposal?.safetyDisclaimer && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{proposal.safetyDisclaimer}</span>
              </div>
            )}

            {createdCampaign ? (
              <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 space-y-3">
                <div className="font-bold text-sm flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" /> Campanha criada com sucesso!
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={createdHref}
                    className="agora-btn-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1"
                  >
                    Abrir página da campanha →
                  </Link>
                  <Link
                    href={`/painel/promotor${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
                    className="px-4 py-2 rounded-xl agora-surface text-xs font-semibold"
                  >
                    Gerir no painel
                  </Link>
                </div>
                {createdCampaign.visibility === 'private' && createdCampaign.private_access_token && (
                  <div className="p-3 rounded-xl agora-surface text-[11px] space-y-1.5">
                    <div className="font-bold flex items-center gap-1 text-amber-300">
                      <Lock className="w-3.5 h-3.5" /> Link de acesso privado
                    </div>
                    <p style={{ color: 'var(--text-muted)' }}>
                      Esta campanha privada não aparece em listagens públicas. Partilhe apenas com pessoas autorizadas:
                    </p>
                    <button
                      type="button"
                      onClick={copyPrivateCampaignLink}
                      className="px-3 py-1.5 rounded-lg agora-elevated font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedPrivateLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedPrivateLink ? 'Link privado copiado' : 'Copiar link privado'}
                    </button>
                  </div>
                )}
              </div>
            ) : !authUser ? (
              <Link
                href={`/entrar${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
                className="block text-center py-3 rounded-xl agora-btn-primary text-xs font-bold"
              >
                Entre na sua conta Atlas ID para publicar a campanha →
              </Link>
            ) : orgs.length === 0 ? (
              <form onSubmit={handleQuickCreateOrg} className="p-4 rounded-2xl agora-elevated space-y-3">
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Building2 className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Crie primeiro a sua organização promotora
                </div>
                <input
                  required
                  minLength={2}
                  value={quickOrgName}
                  onChange={(e) => setQuickOrgName(e.target.value)}
                  placeholder="Nome da sua associação, igreja, família ou projeto"
                  className="w-full px-3 py-2 rounded-xl agora-surface text-xs outline-none"
                />
                <select
                  value={quickOrgType}
                  onChange={(e) => setQuickOrgType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl agora-surface text-xs outline-none"
                >
                  <option value="association">Associação</option>
                  <option value="church">Igreja</option>
                  <option value="community">Comunidade</option>
                  <option value="family_private">Família / Grupo</option>
                  <option value="individual">Particular</option>
                </select>
                <button
                  type="submit"
                  disabled={creatingOrg}
                  className="w-full agora-btn-primary py-2.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {creatingOrg ? 'A criar organização...' : 'Criar organização e continuar'}
                </button>
              </form>
            ) : (
              <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="space-y-1">
                  <label className="text-xs font-bold">Organização promotora</label>
                  <select
                    value={selectedOrgId}
                    onChange={(e) => setSelectedOrgId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                  >
                    {orgs.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                  <input
                    type="checkbox"
                    checked={publishImmediately}
                    onChange={(e) => setPublishImmediately(e.target.checked)}
                    className="w-4 h-4"
                  />
                  Publicar imediatamente após revisão
                </label>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handlePublishCampaign(publishImmediately)}
                  className="w-full agora-btn-primary py-3.5 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'A guardar campanha...' : publishImmediately ? 'Publicar Campanha' : 'Guardar Rascunho'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
