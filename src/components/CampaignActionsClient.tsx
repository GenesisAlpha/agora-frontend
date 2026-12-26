'use client';

import { useState } from 'react';
import { Check, Copy, Flag, Heart, Share2 } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';

export function CampaignActionsClient({
  campaignId,
  campaignTitle,
  campaignSlug,
  brandSlug,
  whatsappSummary,
  domain,
}: {
  campaignId: string;
  campaignTitle: string;
  campaignSlug: string;
  brandSlug: string;
  whatsappSummary: string;
  domain: string;
}) {
  const [copied, setCopied] = useState(false);
  const [favMsg, setFavMsg] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState('');

  const shareUrl = typeof window !== 'undefined' ? window.location.href : `https://${domain}/campanhas/${campaignSlug}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${whatsappSummary || campaignTitle} ${shareUrl}`)}`;

  async function copyLink() {
    await navigator.clipboard.writeText(shareUrl).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function toggleFavorite() {
    const res = await apiFetchClient<{ favorited?: boolean; error?: string }>(
      `/api/v1/campaigns/${campaignId}/favorite`,
      { method: 'POST' },
      brandSlug
    );
    if (res.ok) setFavMsg(res.data.favorited ? 'Guardado nos favoritos' : 'Removido dos favoritos');
    else setFavMsg('Entre na sua conta para guardar favoritos');
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!reportReason.trim()) return;
    const res = await apiFetchClient(
      `/api/v1/campaigns/${campaignId}/report`,
      { method: 'POST', body: JSON.stringify({ reason: reportReason }) },
      brandSlug
    );
    if (res.ok) {
      setReportStatus('Denúncia registada para análise da equipa de moderação.');
      setReportReason('');
      setReportOpen(false);
    } else {
      setReportStatus('Não foi possível registar a denúncia.');
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="py-2.5 px-3 rounded-xl text-xs font-bold text-center agora-elevated hover:opacity-90 inline-flex items-center justify-center gap-1.5"
        >
          <Share2 className="w-3.5 h-3.5" /> WhatsApp
        </a>
        <button
          onClick={copyLink}
          className="py-2.5 px-3 rounded-xl text-xs font-bold agora-elevated hover:opacity-90 inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copiado!' : 'Copiar link'}
        </button>
      </div>

      <div className="flex items-center justify-between text-xs pt-1" style={{ color: 'var(--text-muted)' }}>
        <button onClick={toggleFavorite} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
          <Heart className="w-3.5 h-3.5" /> Favoritar
        </button>
        <button onClick={() => setReportOpen(!reportOpen)} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
          <Flag className="w-3.5 h-3.5" /> Denunciar campanha
        </button>
      </div>

      {favMsg && <p className="text-[11px]" style={{ color: 'var(--accent)' }}>{favMsg}</p>}
      {reportStatus && <p className="text-[11px] text-emerald-400">{reportStatus}</p>}

      {reportOpen && (
        <form onSubmit={submitReport} className="p-3 rounded-xl agora-elevated space-y-2">
          <input
            type="text"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Descreva o motivo da denúncia..."
            className="w-full px-3 py-2 rounded-lg text-xs agora-surface outline-none"
            required
          />
          <button type="submit" className="w-full py-1.5 rounded-lg text-xs font-bold bg-rose-600 text-white cursor-pointer">
            Enviar para Moderação
          </button>
        </form>
      )}
    </div>
  );
}
