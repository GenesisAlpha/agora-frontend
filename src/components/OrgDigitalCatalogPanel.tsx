'use client';

import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FileUp,
  Sparkles,
  Upload,
  XCircle,
} from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';
import { sanitizeCampaignTitle } from '@/lib/demo-campaigns';

export function OrgDigitalCatalogPanel({
  brandSlug,
  organizationId,
  campaigns,
}: {
  brandSlug: BrandSlug;
  organizationId?: string;
  campaigns: any[];
}) {
  const [tab, setTab] = useState<'upload' | 'request'>('upload');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Tab A: Upload own digital product (20% international / 15% PIX)
  const [campaignId, setCampaignId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [pdfDataUrl, setPdfDataUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  // Tab B: Request Team AGORA production (30% international)
  const [reqCampaignId, setReqCampaignId] = useState('');
  const [reqTheme, setReqTheme] = useState('');
  const [reqTitle, setReqTitle] = useState('');
  const [reqBrief, setReqBrief] = useState('');
  const [reqAudience, setReqAudience] = useState('');
  const [submittingReq, setSubmittingReq] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);

  async function loadRequests() {
    const res = await apiFetchClient<any>('/api/v1/content-production-requests', {}, brandSlug);
    if (res.ok && Array.isArray(res.data?.items)) {
      const items = organizationId
        ? res.data.items.filter((r: any) => !r.organization_id || r.organization_id === organizationId)
        : res.data.items;
      setRequests(items);
    }
  }

  useEffect(() => {
    loadRequests();
  }, [brandSlug, organizationId]);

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
      if (typeof reader.result === 'string') {
        setPdfDataUrl(reader.result);
      }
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
    if (!pdfDataUrl) {
      setFeedback({ kind: 'err', text: 'Selecione um ficheiro PDF válido para carregar.' });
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
            description: description.trim(),
            coverImageUrl: coverUrl.trim() || undefined,
            filename: pdfFileName || 'guia-digital.pdf',
            pdfBase64: pdfDataUrl,
            tiers: [1000, 2000, 3000, 5000, 10000],
          }),
        },
        brandSlug
      );
      if (res.ok) {
        setFeedback({
          kind: 'ok',
          text: 'Produto digital carregado com sucesso e enviado para validação editorial (20% internacional · 15% PIX).',
        });
        setTitle('');
        setDescription('');
        setCoverUrl('');
        setPdfFileName('');
        setPdfDataUrl('');
      } else {
        setFeedback({
          kind: 'err',
          text: res.data?.message || res.data?.error || 'Não foi possível carregar o PDF.',
        });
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
            theme: reqTheme.trim(),
            title: reqTitle.trim(),
            brief: reqBrief.trim(),
            targetAudience: reqAudience.trim(),
            desiredTiers: [1000, 2000, 3000, 5000, 10000],
          }),
        },
        brandSlug
      );
      if (res.ok) {
        setFeedback({
          kind: 'ok',
          text: 'Pedido de produção enviado à Team AGORA (taxa internacional 30%). A nossa equipa foi notificada.',
        });
        setReqTheme('');
        setReqTitle('');
        setReqBrief('');
        setReqAudience('');
        loadRequests();
      } else {
        setFeedback({
          kind: 'err',
          text: res.data?.message || 'Não foi possível registar o pedido de produção.',
        });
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
            <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Catálogo Digital &amp; Produção Team AGORA
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Associe um eBook ou guia digital à sua campanha com patamares 10 / 20 / 30 / 50 / 100 (BRL, EUR e USD).
          </p>
        </div>
        <div className="flex rounded-xl p-1 agora-elevated text-xs font-bold">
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
          <strong>PIX:</strong> 15% · libertação D+2 (novas orgs) / D+1 (validadas) · saldo em PagarPiX / AtlasWallet
        </span>
        <span>
          <strong>Internacional (EUR/USD):</strong> 20% produto próprio · 30% Team AGORA · libertação 10–15 dias (novas orgs)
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

      {tab === 'upload' ? (
        <form onSubmit={handleUploadProduct} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              minLength={4}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título do eBook ou Guia Digital"
              className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
            />
            <select
              value={campaignId}
              onChange={(e) => setCampaignId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
            >
              <option value="">Associar a campanha (opcional)</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {sanitizeCampaignTitle(c.title)}
                </option>
              ))}
            </select>
          </div>
          <textarea
            required
            minLength={15}
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição do conteúdo digital e da missão solidária associada..."
            className="w-full px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="URL da imagem de capa (opcional)"
              className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
            />
            <label className="px-3.5 py-2.5 rounded-xl agora-elevated font-semibold flex items-center justify-center gap-2 cursor-pointer hover:opacity-90">
              <FileUp className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              {pdfFileName ? `PDF: ${pdfFileName}` : 'Carregar ficheiro PDF (máx. 30 MB)'}
              <input type="file" accept="application/pdf,.pdf" onChange={handlePdfFile} className="hidden" />
            </label>
          </div>
          <button
            type="submit"
            disabled={uploading}
            className="agora-btn-primary px-5 py-2.5 rounded-xl font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'A enviar PDF privado...' : 'Submeter Produto Digital (Patamares 10–100)'}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <form onSubmit={handleRequestProduction} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={reqCampaignId}
                onChange={(e) => setReqCampaignId(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
              >
                <option value="">Campanha associada (opcional)</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {sanitizeCampaignTitle(c.title)}
                  </option>
                ))}
              </select>
              <input
                required
                value={reqTheme}
                onChange={(e) => setReqTheme(e.target.value)}
                placeholder="Tema (ex.: Proteção Animal, Educação...)"
                className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
              />
              <input
                required
                value={reqAudience}
                onChange={(e) => setReqAudience(e.target.value)}
                placeholder="Público-alvo (ex.: Famílias, Tutores)"
                className="px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
              />
            </div>
            <input
              required
              minLength={4}
              value={reqTitle}
              onChange={(e) => setReqTitle(e.target.value)}
              placeholder="Título sugerido para o produto digital"
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
            />
            <textarea
              required
              minLength={15}
              rows={3}
              value={reqBrief}
              onChange={(e) => setReqBrief(e.target.value)}
              placeholder="Descreva a causa, os tópicos desejados e o impacto que pretende comunicar..."
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated outline-none"
            />
            <button
              type="submit"
              disabled={submittingReq}
              className="agora-btn-primary px-5 py-2.5 rounded-xl font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {submittingReq ? 'A enviar pedido...' : 'Solicitar Produção à Team AGORA (30% internacional)'}
            </button>
          </form>

          {requests.length > 0 && (
            <div className="pt-3 border-t space-y-2 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                Os seus pedidos à Team AGORA ({requests.length})
              </div>
              {requests.map((r) => (
                <div key={r.id} className="p-3 rounded-xl agora-elevated flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold">{r.title}</span>
                    <span className="ml-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {r.theme} · {new Date(r.created_at).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded uppercase font-mono-num text-[10px] agora-surface">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
