'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  Globe,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';
import { InternationalPaymentMarks, PixLogo } from './PaymentBrandLogos';
import { WhopCheckoutEmbedBox } from './WhopCheckoutEmbedBox';

const TIERS_MINOR = [1000, 2000, 3000, 5000, 10000];
const CURRENCIES: ('BRL' | 'EUR' | 'USD')[] = ['BRL', 'EUR', 'USD'];

function formatMoney(minor: number, currency: 'BRL' | 'EUR' | 'USD'): string {
  const locale = currency === 'BRL' ? 'pt-BR' : currency === 'EUR' ? 'pt-PT' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(minor / 100);
}

export function CampaignDigitalSupportBox({
  campaignId,
  campaignTitle,
  initialProduct,
  brandSlug,
  isPreviewHost,
}: {
  campaignId: string;
  campaignTitle: string;
  initialProduct?: any;
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
}) {
  const [product, setProduct] = useState<any>(initialProduct || null);
  const [currency, setCurrency] = useState<'BRL' | 'EUR' | 'USD'>('BRL');
  const [tierMinor, setTierMinor] = useState<number>(2000);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderRes, setOrderRes] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  useEffect(() => {
    if (initialProduct) {
      setProduct(initialProduct);
      return;
    }
    if (!campaignId) return;
    apiFetchClient<{ items: any[] }>(`/api/v1/digital-products?campaignId=${encodeURIComponent(campaignId)}`, {}, brandSlug).then(
      (res) => {
        if (res.ok && res.data?.items?.length) {
          const match = res.data.items.find((p) => p.campaign_id === campaignId) || res.data.items[0];
          setProduct(match);
        }
      }
    );
  }, [campaignId, initialProduct, brandSlug]);

  if (!product) return null;

  async function handleStartOrder(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setOrderRes(null);
    try {
      const provider = currency === 'BRL' ? 'pagarpix' : 'whop';
      const idempotencyKey = `camp-dig-${campaignId.slice(0, 8)}-${currency}-${tierMinor}-${Date.now()}`;
      const res = await apiFetchClient<any>(
        '/api/v1/digital-orders',
        {
          method: 'POST',
          headers: { 'idempotency-key': idempotencyKey },
          body: JSON.stringify({
            productId: product.id,
            campaignId,
            currency,
            tierAmountMinor: tierMinor,
            provider,
            buyerName: buyerName.trim() || 'Apoiador',
            buyerEmail: buyerEmail.trim(),
            idempotencyKey,
          }),
        },
        brandSlug
      );
      if (!res.ok) {
        setError(res.data?.message || 'Não foi possível iniciar o pagamento neste momento.');
        return;
      }
      setOrderRes(res.data);
    } finally {
      setLoading(false);
    }
  }

  async function copyPix() {
    const code = orderRes?.pixEmvCopyPaste || orderRes?.order?.pix_emv_copy_paste;
    if (!code) return;
    await navigator.clipboard.writeText(code).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const checkoutConfigId = orderRes?.checkoutConfigId || orderRes?.order?.checkout_config_id || null;
  const planId = orderRes?.planId || null;
  const purchaseUrl = orderRes?.purchaseUrl || orderRes?.checkoutUrl || orderRes?.order?.checkout_url || null;
  const pixQr = orderRes?.pixQrImageUrl || orderRes?.order?.pix_qr_image_url || null;
  const pixEmv = orderRes?.pixEmvCopyPaste || orderRes?.order?.pix_emv_copy_paste || null;

  return (
    <section className="rounded-3xl p-6 sm:p-7 agora-surface border space-y-5" style={{ borderColor: 'var(--border-strong)' }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            <BookOpen className="w-3.5 h-3.5" /> Apoie com Produto Digital · PDF Seguro
          </div>
          <h3 className="font-display text-lg font-bold">{product.title}</h3>
          <p className="text-xs leading-relaxed max-w-xl" style={{ color: 'var(--text-secondary)' }}>
            Adquira o guia digital oficial ligado a <strong>{campaignTitle}</strong> e receba o PDF seguro na sua Biblioteca Digital.
          </p>
        </div>

        {/* Currency Tabs */}
        <div className="flex rounded-xl p-1 agora-elevated text-xs font-bold">
          {CURRENCIES.map((cur) => (
            <button
              key={cur}
              type="button"
              onClick={() => {
                setCurrency(cur);
                setOrderRes(null);
                setError('');
              }}
              className="px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
              style={
                currency === cur
                  ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              {cur}
            </button>
          ))}
        </div>
      </div>

      {/* Multi-tier selector: 10, 20, 30, 50, 100 */}
      <div className="grid grid-cols-5 gap-2">
        {TIERS_MINOR.map((minor) => (
          <button
            key={minor}
            type="button"
            onClick={() => {
              setTierMinor(minor);
              setOrderRes(null);
            }}
            className="py-2.5 rounded-xl font-mono-num font-bold text-xs sm:text-sm cursor-pointer transition-colors"
            style={
              tierMinor === minor
                ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                : { background: 'var(--bg-elevated)', color: 'var(--text-primary)' }
            }
          >
            {formatMoney(minor, currency)}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!orderRes ? (
        <form onSubmit={handleStartOrder} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Seu nome"
              className="px-3.5 py-2.5 rounded-xl agora-elevated text-xs outline-none"
            />
            <input
              type="email"
              required
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              placeholder="Seu email (para entrega do PDF)"
              className="px-3.5 py-2.5 rounded-xl agora-elevated text-xs outline-none"
            />
          </div>

          {currency === 'BRL' ? (
            <button
              type="submit"
              disabled={loading}
              className="w-full agora-btn-primary agora-sheen py-3.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
            >
              <PixLogo className="w-5 h-5" />
              <span>{loading ? 'A gerar PIX...' : 'PIX'}</span>
              <span className="font-mono-num text-xs opacity-90">· {formatMoney(tierMinor, 'BRL')}</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="w-full agora-btn-primary agora-sheen py-3.5 px-4 rounded-xl font-display font-bold text-xs sm:text-sm flex flex-wrap items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
            >
              <span>{loading ? 'A preparar...' : 'Pagamentos Internacionais'}</span>
              <InternationalPaymentMarks compact />
              <span className="font-mono-num text-xs opacity-90">· {formatMoney(tierMinor, currency)}</span>
            </button>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Entrega imediata em PDF seguro
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full agora-elevated">
              <Globe className="w-3 h-3" /> Pagamentos Locais LATAM · Em breve
            </span>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {currency === 'BRL' && (pixQr || pixEmv) ? (
            <div className="p-5 rounded-2xl agora-elevated flex flex-col items-center gap-3 text-center">
              {pixQr && <img src={pixQr} alt="QR Code PIX" className="w-44 h-44 rounded-xl bg-white p-2 object-contain" />}
              {pixEmv && (
                <div className="w-full flex gap-2">
                  <input readOnly value={pixEmv} className="flex-1 px-3 py-2 rounded-xl agora-surface font-mono-num text-xs outline-none" />
                  <button
                    type="button"
                    onClick={copyPix}
                    className="px-3.5 py-2 rounded-xl agora-btn-primary text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
              )}
              <div className="text-[11px] flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                <QrCode className="w-3.5 h-3.5" /> Após a confirmação, o PDF fica disponível na sua{' '}
                <Link href={withBrand('/painel/biblioteca')} className="underline font-bold" style={{ color: 'var(--accent)' }}>
                  Biblioteca Digital
                </Link>.
              </div>
            </div>
          ) : (
            <WhopCheckoutEmbedBox
              checkoutConfigId={checkoutConfigId}
              planId={planId}
              purchaseUrl={purchaseUrl}
              theme={brandSlug === 'agora' ? 'dark' : 'light'}
            />
          )}
        </div>
      )}
    </section>
  );
}
