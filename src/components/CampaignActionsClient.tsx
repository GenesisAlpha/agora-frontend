'use client';

import { useState } from 'react';
import { Check, Copy, Flag, Heart, Link2, Share2 } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';

export function CampaignActionsClient({
  campaignId,
  campaignTitle,
  campaignSlug,
  brandSlug,
  whatsappSummary,
  domain,
  isDemo,
}: {
  campaignId: string;
  campaignTitle: string;
  campaignSlug: string;
  brandSlug: string;
  whatsappSummary: string;
  domain: string;
  isDemo?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [favMsg, setFavMsg] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState('');

  const shareUrl = typeof window !== 'undefined' ? window.location.href : `https://${domain}/campanhas/${campaignSlug}`;
  const shareText = `${whatsappSummary || campaignTitle}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const tgHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;

  async function copyLink() {
    await navigator.clipboard.writeText(shareUrl).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function nativeShare() {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await (navigator as Navigator & { share: (data: ShareData) => Promise<void> }).share({
          title: campaignTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        /* user cancelled — fall through silently */
      }
    }
    copyLink();
  }

  async function toggleFavorite() {
    if (isDemo) {
      setFavMsg('Favoritos indisponíveis em campanhas demonstrativas.');
      return;
    }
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

  const shareBtn =
    'py-2.5 px-3 rounded-xl text-xs font-bold text-center agora-elevated hover:opacity-90 inline-flex items-center justify-center gap-1.5 transition-transform hover:-translate-y-px agora-focus';

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className={shareBtn}
          style={{ color: '#22c55e' }}
        >
          <Share2 className="w-3.5 h-3.5" /> WhatsApp
        </a>
        <button onClick={nativeShare} className={shareBtn + ' cursor-pointer'} style={{ color: 'var(--accent)' }}>
          <Link2 className="w-3.5 h-3.5" /> Partilhar
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-[11px]">
        <a href={xHref} target="_blank" rel="noopener noreferrer" className={shareBtn}>
          X
        </a>
        <a href={fbHref} target="_blank" rel="noopener noreferrer" className={shareBtn}>
          Facebook
        </a>
        <a href={tgHref} target="_blank" rel="noopener noreferrer" className={shareBtn}>
          Telegram
        </a>
      </div>

      <div className="flex items-center justify-between text-xs pt-1" style={{ color: 'var(--text-muted)' }}>
        <button onClick={copyLink} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Link copiado' : 'Copiar link'}
        </button>
        <button onClick={toggleFavorite} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
          <Heart className="w-3.5 h-3.5" /> Favoritar
        </button>
        <button onClick={() => setReportOpen(!reportOpen)} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
          <Flag className="w-3.5 h-3.5" /> Denunciar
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
