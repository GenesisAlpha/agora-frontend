'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, QrCode, ShieldCheck } from 'lucide-react';
import { BorderGlow } from '@/components/bits/BorderGlow';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';

const PRESET_MINOR = [2500, 5000, 10000, 25000];

export function CheckoutFlowClient({
  campaign,
  brandSlug,
  isPreviewHost,
  privateToken,
}: {
  campaign: any;
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
  privateToken?: string;
}) {
  const [amountMinor, setAmountMinor] = useState(5000);
  const [customReais, setCustomReais] = useState('50');
  const [contributorName, setContributorName] = useState('');
  const [contributorEmail, setContributorEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [step, setStep] = useState<'form' | 'checkout' | 'confirmed'>('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [contribution, setContribution] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  function selectPreset(minor: number) {
    setAmountMinor(minor);
    setCustomReais(String(minor / 100));
  }

  async function handleCreateCharge(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const parsedMinor = Math.round(Number(customReais.replace(',', '.')) * 100);
      const finalMinor = Number.isFinite(parsedMinor) && parsedMinor >= 100 ? parsedMinor : amountMinor;
      const idempotencyKey = `web-${campaign.id.slice(0, 8)}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const res = await apiFetchClient<any>(
        '/api/v1/contributions',
        {
          method: 'POST',
          headers: { 'idempotency-key': idempotencyKey },
          body: JSON.stringify({
            campaignId: campaign.id,
            amountMinor: finalMinor,
            contributorName: contributorName.trim() || 'Apoiador Sandbox',
            contributorEmail: contributorEmail.trim() || undefined,
            isAnonymousPublic: isAnonymous,
            message: message.trim(),
            idempotencyKey,
            privateToken,
          }),
        },
        brandSlug
      );

      if (!res.ok) {
        setError(res.data?.error || 'Não foi possível criar a cobrança PagarPiX sandbox.');
        return;
      }
      setContribution(res.data.contribution);
      setStep('checkout');
    } finally {
      setLoading(false);
    }
  }

  async function handleSimulateSignedWebhook() {
    if (!contribution?.id) return;
    setError('');
    setLoading(true);
    try {
      const res = await apiFetchClient<any>(
        `/api/v1/contributions/${contribution.id}/sandbox-confirm`,
        { method: 'POST' },
        brandSlug
      );
      if (!res.ok) {
        setError(res.data?.error || 'Falha ao processar confirmação via webhook assinado.');
        return;
      }
      setContribution(res.data.contribution);
      if (res.data.contribution?.status === 'confirmed') {
        setStep('confirmed');
      }
    } finally {
      setLoading(false);
    }
  }

  async function copyEmv() {
    if (!contribution?.pixEmvCopyPaste) return;
    await navigator.clipboard.writeText(contribution.pixEmvCopyPaste).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      <Link
        href={withBrand(`/campanhas/${campaign.slug}${privateToken ? `?token=${privateToken}` : ''}`)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
        style={{ color: 'var(--text-muted)' }}
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Voltar para a campanha
      </Link>

      <div className="rounded-3xl p-6 sm:p-8 agora-surface shadow-xl space-y-6">
        <div className="space-y-1 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="text-[11px] font-mono-num uppercase px-2.5 py-1 rounded-full" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
            Checkout PagarPiX · Modo Sandbox
          </span>
          <h1 className="text-2xl font-extrabold pt-2">{campaign.title}</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Organização: <strong>{campaign.organization_name}</strong> · Beneficiário: <strong>{campaign.beneficiary_name}</strong>
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        {step === 'form' && (
          <form onSubmit={handleCreateCharge} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Valor da Contribuição Sandbox (BRL)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_MINOR.map((minor) => (
                  <button
                    type="button"
                    key={minor}
                    onClick={() => selectPreset(minor)}
                    className="py-2.5 rounded-xl font-mono-num font-bold text-sm cursor-pointer transition-colors"
                    style={
                      Number(customReais) * 100 === minor
                        ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                        : { background: 'var(--bg-elevated)', color: 'var(--text-primary)' }
                    }
                  >
                    {formatMinorBRL(minor)}
                  </button>
                ))}
              </div>
              <input
                type="number"
                step="0.01"
                min="1"
                max="500000"
                value={customReais}
                onChange={(e) => setCustomReais(e.target.value)}
                className="w-full px-4 py-3 rounded-xl agora-elevated font-mono-num text-base font-bold outline-none"
                placeholder="Outro valor em R$"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Seu nome (ou apelido)</label>
                <input
                  type="text"
                  value={contributorName}
                  onChange={(e) => setContributorName(e.target.value)}
                  placeholder="Ex.: Sofia Ferreira"
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Email (opcional, para recibo sandbox)</label>
                <input
                  type="email"
                  value={contributorEmail}
                  onChange={(e) => setContributorEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Mensagem de apoio (opcional)</label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Deixe uma palavra de incentivo à iniciativa..."
                className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Ocultar meu nome na lista pública de apoiadores (exibir como “Apoiador Anónimo”)
            </label>

            <BorderGlow className="w-full" radiusClass="rounded-2xl">
              <button
                type="submit"
                disabled={loading}
                className="w-full agora-btn-primary py-4 rounded-[14px] font-display font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {loading ? 'A gerar cobrança PagarPiX Sandbox...' : 'Gerar Cobrança Pix Sandbox'}
              </button>
            </BorderGlow>
          </form>
        )}

        {step === 'checkout' && contribution && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl agora-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Estado da Contribuição</div>
                <div className="font-bold text-sm uppercase text-amber-400">
                  {contribution.status} · Aguardando Webhook Assinado PagarPiX
                </div>
              </div>
              <div className="sm:text-right font-mono-num">
                <div className="text-lg font-extrabold">{formatMinorBRL(contribution.amountMinor)}</div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Taxa: {formatMinorBRL(contribution.feeMinor)} · Líquido: {formatMinorBRL(contribution.netMinor)}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 p-6 rounded-2xl agora-elevated text-center">
              {contribution.pixQrImageUrl && (
                <img
                  src={contribution.pixQrImageUrl}
                  alt="QR Code Pix Sandbox PagarPiX"
                  className="w-48 h-52 rounded-xl shadow-md bg-white p-1"
                />
              )}
              <div className="w-full space-y-2 text-left">
                <label className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                  <QrCode className="w-3.5 h-3.5" /> Pix Copia-e-Cola (Sandbox)
                </label>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={contribution.pixEmvCopyPaste || ''}
                    className="flex-1 px-3 py-2 rounded-xl agora-surface font-mono-num text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={copyEmv}
                    className="px-3.5 py-2 rounded-xl agora-surface text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
              </div>

              <div className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                Ref: {contribution.externalId} · Integração: {contribution.providerIntegrationMode}
              </div>
            </div>

            <div className="p-4 rounded-2xl border space-y-3" style={{ borderColor: 'var(--accent)', background: 'var(--badge-bg)' }}>
              <div className="text-xs font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Confirmação Sandbox via Webhook Assinado HMAC-SHA256
              </div>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Para validar o fluxo completo sem dinheiro real, clique abaixo para disparar um evento{' '}
                <code>charge.paid</code> assinado criptograficamente para <code>POST /api/v1/webhooks/pagarpix</code>.
                A plataforma nunca confirma uma contribuição apenas por redirect do navegador.
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={handleSimulateSignedWebhook}
                className="w-full agora-btn-primary py-3.5 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
              >
                {loading ? 'A verificar assinatura HMAC & reconciliar...' : 'Confirmar Pagamento Sandbox (Disparar Webhook Assinado)'}
              </button>
            </div>
          </div>
        )}

        {step === 'confirmed' && contribution && (
          <div className="space-y-6 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold">Contribuição Sandbox Confirmada!</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Webhook <code>charge.paid</code> validado via HMAC-SHA256 e progresso da campanha atualizado.
              </p>
            </div>

            <div className="p-5 rounded-2xl agora-elevated text-left text-xs space-y-2 font-mono-num max-w-md mx-auto">
              <div className="flex justify-between"><span>ID Contribuição:</span><span>{contribution.id.slice(0, 12)}…</span></div>
              <div className="flex justify-between"><span>Referência Externa:</span><span>{contribution.externalId}</span></div>
              <div className="flex justify-between"><span>Montante Bruto:</span><strong>{formatMinorBRL(contribution.amountMinor)}</strong></div>
              <div className="flex justify-between"><span>Taxa Simulada:</span><span>{formatMinorBRL(contribution.feeMinor)}</span></div>
              <div className="flex justify-between"><span>Montante Líquido:</span><strong>{formatMinorBRL(contribution.netMinor)}</strong></div>
              <div className="flex justify-between"><span>Modo:</span><span className="text-amber-400">SANDBOX (SEM FUNDOS REAIS)</span></div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href={withBrand(`/campanhas/${campaign.slug}${privateToken ? `?token=${privateToken}` : ''}`)}
                className="agora-btn-primary px-6 py-3 rounded-xl text-sm font-bold"
              >
                Ver progresso atualizado na campanha
              </Link>
              <Link href={withBrand('/painel/contribuinte')} className="px-6 py-3 rounded-xl text-sm font-semibold agora-elevated">
                Ir para Área do Contribuinte
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
