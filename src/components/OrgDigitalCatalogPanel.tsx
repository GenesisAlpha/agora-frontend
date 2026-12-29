'use client';

import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FileUp,
  Library,
  Sparkles,
  Upload,
  XCircle,
} from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';
import { sanitizeCampaignTitle } from '@/lib/demo-campaigns';

const COLLECTIONS = [
  { slug: 'agora-faith', label: 'AGORA Faith' },
  { slug: 'agora-animal', label: 'AGORA Animal' },
  { slug: 'agora-health', label: 'AGORA Health' },
  { slug: 'agora-education', label: 'AGORA Education' },
  { slug: 'agora-living', label: 'AGORA Living' },
  { slug: 'agora-green', label: 'AGORA Green' },
  { slug: 'agora-social', label: 'AGORA Social' },
  { slug: 'agora-culture-sports', label: 'AGORA Culture & Sports' },
];

const PIPELINE_STEPS = [
  'briefing',
  'research',
  'outline',
  'drafting',
  'subject_review',
  'editorial_polish',
  'design_layout',
  'cover_art',
  'pdf_build',
  'qa_integrity',
  'human_approval',
  'marketing_kit',
];

export function OrgDigitalCatalogPanel({
  brandSlug,
  organizationId,
  campaigns,
}: {
  brandSlug: BrandSlug;
  organizationId?: string;
  campaigns: any[];
}) {
  const [tab, setTab] = useState<'library' | 'upload' | 'request'>('library');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Tab 1: Central Library association
  const [centralProducts, setCentralProducts] = useState<any[]>([]);
  const [libProductId, setLibProductId] = useState('');
  const [libCampaignId, setLibCampaignId] = useState('');
  const [linking, setLinking] = useState(false);

  // Tab 2: Upload own digital product (20% international / 15% PIX)
  const [campaignId, setCampaignId] = useState('');
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [collectionSlug, setCollectionSlug] = useState('agora-social');
  const [language, setLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [hotmartUrl, setHotmartUrl] = useState('');
  const [verifiedAssetUrl, setVerifiedAssetUrl] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [pdfDataUrl, setPdfDataUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  // Tab 3: Request Team AGORA production (30% international)
  const [reqCampaignId, setReqCampaignId] = useState('');
  const [reqCollection, setReqCollection] = useState('agora-social');
  const [reqLanguage, setReqLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [reqTheme, setReqTheme] = useState('');
  const [reqTitle, setReqTitle] = useState('');
  const [reqBrief, setReqBrief] = useState('');
  const [reqAudience, setReqAudience] = useState('');
  const [reqSubjectReview, setReqSubjectReview] = useState(false);
  const [submittingReq, setSubmittingReq] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);

  async function loadData() {
    const [pRes, rRes] = await Promise.all([
      apiFetchClient<any>('/api/v1/digital-products', {}, brandSlug),
      apiFetchClient<any>('/api/v1/content-production-requests', {}, brandSlug),
    ]);
    if (pRes.ok && Array.isArray(pRes.data?.items)) {
      setCentralProducts(pRes.data.items);
      if (pRes.data.items.length && !libProductId) setLibProductId(pRes.data.items[0].id);
    }
    if (rRes.ok && Array.isArray(rRes.data?.items)) {
      const items = organizationId
        ? rRes.data.items.filter((r: any) => !r.organization_id || r.organization_id === organizationId)
        : rRes.data.items;
      setRequests(items);
    }
  }

  useEffect(() => {
    loadData();
  }, [brandSlug, organizationId]);

  async function handleLinkCentralProduct(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!libCampaignId || !libProductId) {
      setFeedback({ kind: 'err', text: 'Selecione uma campanha e um produto da Biblioteca Central.' });
      return;
    }
    setLinking(true);
    try {
      const res = await apiFetchClient<any>(
        `/api/v1/campaigns/${libCampaignId}/digital-products`,
        { method: 'POST', body: JSON.stringify({ productId: libProductId }) },
        brandSlug
      );
      if (res.ok) {
        setFeedback({ kind: 'ok', text: 'Produto da Biblioteca Central associado à campanha com sucesso.' });
      } else {
        setFeedback({ kind: 'err', text: res.data?.message || 'Não foi possível associar o produto.' });
      }
    } finally {
      setLinking(false);
    }
  }

  function handlePdfFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 30 * 1024 * 1024) {
      setFeedback({ kind: 'err', text: 'O ficheiro PDF deve ter no máximo 30 MB.' });
      return;
    }
    setPdfFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPdfDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleUploadProduct(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!organizationId) {
      setFeedback({ kind: 'err', text: 'Selecione uma organização para publicar o produto digital.' });
      return;
    }
    if (!pdfDataUrl && !verifiedAssetUrl.trim()) {
      setFeedback({ kind: 'err', text: 'Carregue um ficheiro PDF (máx. 30 MB) ou informe um link verificado.' });
      return;
    }

    setUploading(true);
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/digital-products/upload-asset',
        {
          method: 'POST',
          body: JSON.stringify({
            organizationId,
            campaignId: campaignId || undefined,
            title: title.trim(),
            sku: sku.trim() || undefined,
            collectionSlug,
            language,
            description: description.trim(),
            coverImageUrl: coverUrl.trim() || undefined,
            hotmartCheckoutUrl: hotmartUrl.trim() || undefined,
            verifiedAssetUrl: verifiedAssetUrl.trim() || undefined,
            filename: pdfFileName || 'guia-digital.pdf',
            pdfBase64: pdfDataUrl || undefined,
            tiers: [1000, 2000, 3000, 5000, 10000],
          }),
        },
        brandSlug
      );
      if (res.ok) {
        setFeedback({
          kind: 'ok',
          text: 'Produto digital submetido para validação editorial (20% internacional · 15% PIX).',
        });
        setTitle('');
        setSku('');
        setDescription('');
        setCoverUrl('');
        setHotmartUrl('');
        setVerifiedAssetUrl('');
        setPdfFileName('');
        setPdfDataUrl('');
        loadData();
      } else {
        setFeedback({ kind: 'err', text: res.data?.message || res.data?.error || 'Não foi possível carregar o produto.' });
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleRequestProduction(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!organizationId) {
      setFeedback({ kind: 'err', text: 'Selecione uma organização para enviar o pedido à Team AGORA.' });
      return;
    }
    setSubmittingReq(true);
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/content-production-requests',
        {
          method: 'POST',
          body: JSON.stringify({
            organizationId,
            campaignId: reqCampaignId || undefined,
            collectionSlug: reqCollection,
            language: reqLanguage,
            theme: reqTheme.trim(),
            title: reqTitle.trim(),
            brief: reqBrief.trim(),
            targetAudience: reqAudience.trim(),
            requiresSubjectMatterReview: reqSubjectReview,
            desiredTiers: [1000, 2000, 3000, 5000, 10000],
          }),
        },
        brandSlug
      );
      if (res.ok) {
        setFeedback({
          kind: 'ok',
          text: 'Pedido de produção enviado à Team AGORA (30% internacional · aprovação humana obrigatória).',
        });
        setReqTheme('');
        setReqTitle('');
        setReqBrief('');
        setReqAudience('');
        loadData();
      } else {
        setFeedback({ kind: 'err', text: res.data?.message || 'Não foi possível registar o pedido.' });
      }
    } finally {
      setSubmittingReq(false);
    }
  }

  return (
    <section className="p-6 rounded-3xl agora-surface space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-base flex items-center gap-2">
            <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Fábrica Digital &amp; Produção Team AGORA
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Associe produtos verificados da Biblioteca Central, carregue o seu próprio PDF ou solicite produção editorial à Team AGORA.
          </p>
        </div>
        <div className="flex flex-wrap rounded-xl p-1 agora-elevated text-xs font-bold gap-0.5">
          <button
            type="button"
            onClick={() => setTab('library')}
            className="px-3 py-1.5 rounded-lg cursor-pointer"
            style={tab === 'library' ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { color: 'var(--text-secondary)' }}
          >
            Biblioteca Central
          </button>
          <button
            type="button"
            onClick={() => setTab('upload')}
            className="px-3 py-1.5 rounded-lg cursor-pointer"
            style={tab === 'upload' ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { color: 'var(--text-secondary)' }}
          >
            Produto Próprio (20%)
          </button>
          <button
            type="button"
            onClick={() => setTab('request')}
            className="px-3 py-1.5 rounded-lg cursor-pointer"
            style={tab === 'request' ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : { color: 'var(--text-secondary)' }}
          >
            Produção Team AGORA (30%)
          </button>
        </div>
      </div>

      {/* Authenticated Commercial Policy V2 Summary */}
      <div className="p-3.5 rounded-xl agora-elevated text-[11px] flex flex-wrap justify-between gap-2" style={{ color: 'var(--text-secondary)' }}>
        <span>
          <strong>PIX:</strong> 15% · D+2 novas orgs / D+1 validadas (PagarPiX / AtlasWallet)
        </span>
        <span>
          <strong>Internacional (EUR/USD):</strong> 20% produto próprio · 30% Team AGORA · 10–15 dias novas orgs
        </span>
      </div>

      {feedback && (
        <div
          role="status"
          className="p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2"
          style={
            feedback.kind === 'ok'
              ? { background: 'rgba(16,185,129,0.12)', color: '#6EE7B7', border: '1px solid rgba(16,185,129,0.35)' }
              : { background: 'rgba(244,63,94,0.12)', color: '#FDA4AF', border: '1px solid rgba(244,63,94,0.35)' }
          }
        >
          {feedback.kind === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Tab 1: Central Library */}
      {tab === 'library' && (
        <form onSubmit={handleLinkCentralProduct} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              required
              value={libCampaignId}
              onChange={(e) => setLibCampaignId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
            >
              <option value="">Selecione a campanha...</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {sanitizeCampaignTitle(c.title)}
                </option>
              ))}
            </select>
            <select
              required
              value={libProductId}
              onChange={(e) => setLibProductId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
            >
              <option value="">Selecione um produto verificado...</option>
              {centralProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} {p.sku ? `(${p.sku})` : ''}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={linking}
            className="agora-btn-primary px-5 py-2.5 rounded-xl font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Library className="w-3.5 h-3.5" />
            {linking ? 'A associar...' : 'Associar Produto da Biblioteca Central'}
          </button>
        </form>
      )}

      {/* Tab 2: Upload Own Product */}
      {tab === 'upload' && (
        <form onSubmit={handleUploadProduct} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              minLength={4}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título do eBook / Guia Digital"
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
            />
            <input
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="SKU (ex.: ORG-EB01)"
              className="px-3.5 py-2.5 rounded-xl agora-elevated font-mono-num outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={collectionSlug} onChange={(e) => setCollectionSlug(e.target.value)} className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none">
              {COLLECTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
            </select>
            <select value={language} onChange={(e) => setLanguage(e.target.value as any)} className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none">
              <option value="pt">Português (PT)</option>
              <option value="en">English (EN)</option>
              <option value="es">Español (ES)</option>
            </select>
            <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none">
              <option value="">Campanha associada (opcional)</option>
              {campaigns.map((c) => <option key={c.id} value={c.id}>{sanitizeCampaignTitle(c.title)}</option>)}
            </select>
          </div>
          <textarea
            required
            minLength={15}
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição do conteúdo digital e da missão associada..."
            className="w-full px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="url" value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="URL da capa (opcional)" className="px-3 py-2.5 rounded-xl agora-elevated outline-none" />
            <input type="url" value={hotmartUrl} onChange={(e) => setHotmartUrl(e.target.value)} placeholder="Link Hotmart (opcional)" className="px-3 py-2.5 rounded-xl agora-elevated outline-none" />
            <input type="url" value={verifiedAssetUrl} onChange={(e) => setVerifiedAssetUrl(e.target.value)} placeholder="Ou URL de ativo verificado" className="px-3 py-2.5 rounded-xl agora-elevated outline-none" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="px-3.5 py-2.5 rounded-xl agora-elevated font-semibold inline-flex items-center gap-2 cursor-pointer hover:opacity-90">
              <FileUp className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              {pdfFileName ? `PDF: ${pdfFileName}` : 'Carregar PDF privado (máx. 30 MB)'}
              <input type="file" accept="application/pdf,.pdf" onChange={handlePdfFile} className="hidden" />
            </label>
            <button
              type="submit"
              disabled={uploading}
              className="agora-btn-primary px-5 py-2.5 rounded-xl font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'A submeter...' : 'Submeter Produto Próprio (20% intl)'}
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Team AGORA Production Request */}
      {tab === 'request' && (
        <div className="space-y-4">
          <form onSubmit={handleRequestProduction} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={reqCollection} onChange={(e) => setReqCollection(e.target.value)} className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none">
                {COLLECTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
              </select>
              <select value={reqLanguage} onChange={(e) => setReqLanguage(e.target.value as any)} className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none">
                <option value="pt">Português (PT)</option>
                <option value="en">English (EN)</option>
                <option value="es">Español (ES)</option>
              </select>
              <select value={reqCampaignId} onChange={(e) => setReqCampaignId(e.target.value)} className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none">
                <option value="">Campanha associada (opcional)</option>
                {campaigns.map((c) => <option key={c.id} value={c.id}>{sanitizeCampaignTitle(c.title)}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required value={reqTheme} onChange={(e) => setReqTheme(e.target.value)} placeholder="Tema principal" className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none" />
              <input required value={reqAudience} onChange={(e) => setReqAudience(e.target.value)} placeholder="Público-alvo" className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none" />
            </div>
            <input required minLength={4} value={reqTitle} onChange={(e) => setReqTitle(e.target.value)} placeholder="Título sugerido" className="w-full px-3.5 py-2.5 rounded-xl agora-elevated outline-none" />
            <textarea required minLength={15} rows={3} value={reqBrief} onChange={(e) => setReqBrief(e.target.value)} placeholder="Briefing editorial detalhado e objetivos da campanha..." className="w-full px-3.5 py-2.5 rounded-xl agora-elevated outline-none" />
            <label className="flex items-center gap-2 cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={reqSubjectReview} onChange={(e) => setReqSubjectReview(e.target.checked)} className="w-4 h-4" />
              Requer revisão técnica especializada (saúde, veterinária ou jurídico)
            </label>
            <button
              type="submit"
              disabled={submittingReq}
              className="agora-btn-primary px-5 py-2.5 rounded-xl font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {submittingReq ? 'A enviar...' : 'Solicitar Produção à Team AGORA (30% intl)'}
            </button>
          </form>

          {requests.length > 0 && (
            <div className="pt-3 border-t space-y-2.5 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                Pipeline de Produção ({requests.length})
              </div>
              {requests.map((r) => {
                const stageIdx = Math.max(0, PIPELINE_STEPS.indexOf(r.pipeline_stage || 'briefing'));
                const progressPct = Math.round(((stageIdx + 1) / PIPELINE_STEPS.length) * 100);
                return (
                  <div key={r.id} className="p-3.5 rounded-xl agora-elevated space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">{r.title}</span>
                      <div className="flex items-center gap-1.5 font-mono-num text-[10px]">
                        <span className="px-2 py-0.5 rounded uppercase agora-surface">{r.status}</span>
                        <span style={{ color: 'var(--accent)' }}>
                          Etapa {stageIdx + 1}/12 ({r.pipeline_stage || 'briefing'})
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface)' }}>
                      <div className="h-full rounded-full" style={{ width: `${progressPct}%`, background: 'var(--accent)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
