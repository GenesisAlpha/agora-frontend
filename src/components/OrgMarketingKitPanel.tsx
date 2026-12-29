'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Link2, Megaphone, QrCode } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';
import { sanitizeCampaignTitle } from '@/lib/demo-campaigns';

export function OrgMarketingKitPanel({
  brandSlug,
  organizationId,
  campaigns,
}: {
  brandSlug: BrandSlug;
  organizationId: string;
  campaigns: any[];
}) {
  const [metaPixelId, setMetaPixelId] = useState('');
  const [tiktokPixelId, setTiktokPixelId] = useState('');
  const [ga4MeasurementId, setGa4MeasurementId] = useState('');
  const [googleAdsId, setGoogleAdsId] = useState('');
  const [googleAdsLabel, setGoogleAdsLabel] = useState('');
  const [metaCapiEnabled, setMetaCapiEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  // UTM Builder & QR Share Kit
  const [targetSlug, setTargetSlug] = useState(campaigns[0]?.slug || '');
  const [utmSource, setUtmSource] = useState('instagram');
  const [utmMedium, setUtmMedium] = useState('social');
  const [utmCampaign, setUtmCampaign] = useState('lancamento');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!organizationId) return;
    apiFetchClient<any>(`/api/v1/marketing/config?organizationId=${encodeURIComponent(organizationId)}`, {}, brandSlug).then(
      (res) => {
        const c = res.ok ? res.data?.config : null;
        if (!c) return;
        setMetaPixelId(c.metaPixelId || c.meta_pixel_id || '');
        setTiktokPixelId(c.tiktokPixelId || c.tiktok_pixel_id || '');
        setGa4MeasurementId(c.ga4MeasurementId || c.ga4_measurement_id || '');
        setGoogleAdsId(c.googleAdsId || c.google_ads_id || '');
        setGoogleAdsLabel(c.googleAdsLabel || c.google_ads_label || '');
        setMetaCapiEnabled(Boolean(c.metaCapiEnabled ?? c.meta_capi_enabled));
      }
    );
  }, [organizationId, brandSlug]);

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/marketing/config',
        {
          method: 'PUT',
          body: JSON.stringify({
            organizationId,
            metaPixelId: metaPixelId.trim() || null,
            tiktokPixelId: tiktokPixelId.trim() || null,
            ga4MeasurementId: ga4MeasurementId.trim() || null,
            googleAdsId: googleAdsId.trim() || null,
            googleAdsLabel: googleAdsLabel.trim() || null,
            metaCapiEnabled,
          }),
        },
        brandSlug
      );
      if (res.ok) setSavedMsg('Configuração de pixels e atribuição guardada (apenas IDs públicos, sem segredos).');
      else setSavedMsg(res.data?.message || 'Não foi possível guardar a configuração.');
    } finally {
      setSaving(false);
    }
  }

  const shareUrl = useMemo(() => {
    const base = targetSlug
      ? `https://www.agora.charity/campanhas/${targetSlug}`
      : 'https://www.agora.charity/impacto-digital';
    const qs = new URLSearchParams();
    if (utmSource.trim()) qs.set('utm_source', utmSource.trim());
    if (utmMedium.trim()) qs.set('utm_medium', utmMedium.trim());
    if (utmCampaign.trim()) qs.set('utm_campaign', utmCampaign.trim());
    const q = qs.toString();
    return q ? `${base}?${q}` : base;
  }, [targetSlug, utmSource, utmMedium, utmCampaign]);

  async function copyShareUrl() {
    await navigator.clipboard.writeText(shareUrl).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="p-6 rounded-3xl agora-surface space-y-6">
      <div>
        <h2 className="font-bold text-base flex items-center gap-2">
          <Megaphone className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Marketing, Pixels &amp; Share Kit (QR + UTM)
        </h2>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
          Atribuição privacy-first com consentimento explícito e eventos Purchase deduplicados apenas após confirmação real.
        </p>
      </div>

      {savedMsg && <div className="p-3 rounded-xl agora-elevated text-xs font-semibold text-emerald-400">{savedMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pixels Configuration */}
        <form onSubmit={handleSaveConfig} className="space-y-3 text-xs">
          <div className="font-bold uppercase tracking-wider text-[11px]" style={{ color: 'var(--text-muted)' }}>
            IDs Públicos de Medição da Organização
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              value={metaPixelId}
              onChange={(e) => setMetaPixelId(e.target.value)}
              placeholder="Meta Pixel ID (números)"
              className="px-3 py-2 rounded-xl agora-elevated font-mono-num outline-none"
            />
            <input
              value={tiktokPixelId}
              onChange={(e) => setTiktokPixelId(e.target.value)}
              placeholder="TikTok Pixel ID"
              className="px-3 py-2 rounded-xl agora-elevated font-mono-num outline-none"
            />
            <input
              value={ga4MeasurementId}
              onChange={(e) => setGa4MeasurementId(e.target.value)}
              placeholder="GA4 ID (G-XXXXXXXXXX)"
              className="px-3 py-2 rounded-xl agora-elevated font-mono-num outline-none"
            />
            <input
              value={googleAdsId}
              onChange={(e) => setGoogleAdsId(e.target.value)}
              placeholder="Google Ads ID (AW-...)"
              className="px-3 py-2 rounded-xl agora-elevated font-mono-num outline-none"
            />
          </div>
          <input
            value={googleAdsLabel}
            onChange={(e) => setGoogleAdsLabel(e.target.value)}
            placeholder="Google Ads Conversion Label (opcional)"
            className="w-full px-3 py-2 rounded-xl agora-elevated font-mono-num outline-none"
          />
          <label className="flex items-center gap-2 cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={metaCapiEnabled}
              onChange={(e) => setMetaCapiEnabled(e.target.checked)}
              className="w-4 h-4"
            />
            Ativar eventos server-side (Meta CAPI) após confirmação de pagamento
          </label>
          <button
            type="submit"
            disabled={saving}
            className="agora-btn-primary px-5 py-2 rounded-xl font-bold cursor-pointer disabled:opacity-60"
          >
            {saving ? 'A guardar...' : 'Guardar Pixels'}
          </button>
        </form>

        {/* UTM Builder & QR Share Kit */}
        <div className="space-y-3 text-xs">
          <div className="font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
            <QrCode className="w-3.5 h-3.5" /> Construtor UTM &amp; Link de Partilha
          </div>
          <select
            value={targetSlug}
            onChange={(e) => setTargetSlug(e.target.value)}
            className="w-full px-3 py-2 rounded-xl agora-elevated outline-none"
          >
            <option value="">AGORA Impacto Digital (/impacto-digital)</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.slug}>
                Campanha: {sanitizeCampaignTitle(c.title)}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-3 gap-2">
            <input
              value={utmSource}
              onChange={(e) => setUtmSource(e.target.value)}
              placeholder="utm_source"
              className="px-2.5 py-2 rounded-xl agora-elevated font-mono-num outline-none"
            />
            <input
              value={utmMedium}
              onChange={(e) => setUtmMedium(e.target.value)}
              placeholder="utm_medium"
              className="px-2.5 py-2 rounded-xl agora-elevated font-mono-num outline-none"
            />
            <input
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="utm_campaign"
              className="px-2.5 py-2 rounded-xl agora-elevated font-mono-num outline-none"
            />
          </div>
          <div className="flex gap-2">
            <input
              readOnly
              value={shareUrl}
              className="flex-1 px-3 py-2 rounded-xl agora-elevated font-mono-num text-[11px] outline-none"
            />
            <button
              type="button"
              onClick={copyShareUrl}
              className="px-3.5 py-2 rounded-xl agora-btn-primary font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl agora-elevated">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(shareUrl)}`}
              alt="QR Code de partilha"
              className="w-16 h-16 rounded-lg bg-white p-1 shrink-0"
            />
            <div className="space-y-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              <div className="font-bold flex items-center gap-1">
                <Link2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Kit QR pronto para cartazes e stories
              </div>
              <p style={{ color: 'var(--text-muted)' }}>
                O QR Code aponta diretamente para o link com os parâmetros UTM acima.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
