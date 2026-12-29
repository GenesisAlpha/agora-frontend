'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  Printer,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { BorderGlow } from '@/components/bits/BorderGlow';
import { PixLogo } from '@/components/PaymentBrandLogos';
import { CampaignDigitalSupportBox } from '@/components/CampaignDigitalSupportBox';
import { apiFetchClient, isIllustrativeCampaign } from '@/lib/api';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';
import { createDedupEventId, emitConfirmedPurchaseEvent, getStoredUtms } from '@/lib/tracking';

const PRESET_MINOR = [1500, 2500, 5000, 10000, 25000];
const MIN_AMOUNT_MINOR = 1000; // R$ 10,00

function formatCpfCnpj(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  return digits
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

export function CheckoutFlowClient({
  campaign,
  brandSlug,
  isPreviewHost,
  privateToken,
  initialAmountMinor,
}: {
  campaign: any;
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
  privateToken?: string;
  initialAmountMinor?: number;
}) {
  const defaultMinor = initialAmountMinor && initialAmountMinor >= MIN_AMOUNT_MINOR ? initialAmountMinor : 5000;
  const [amountMinor, setAmountMinor] = useState(defaultMinor);
  const [customReais, setCustomReais] = useState(String(defaultMinor / 100));
  const [contributorName, setContributorName] = useState('');
  const [contributorEmail, setContributorEmail] = useState('');
  const [payerDocument, setPayerDocument] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [step, setStep] = useState<'form' | 'checkout' | 'confirmed'>('form');
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [error, setError] = useState('');
  const [contribution, setContribution] = useState<any>(null);
  const [homologationOnly, setHomologationOnly] = useState(false);
  const [copied, setCopied] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  const isIllustrative = isIllustrativeCampaign(campaign);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  const parsedMinor = useMemo(() => {
    const val = Math.round(Number(customReais.replace(',', '.')) * 100);
    return Number.isFinite(val) ? val : 0;
  }, [customReais]);

  function selectPreset(minor: number) {
    setAmountMinor(minor);
    setCustomReais(String(minor / 100));
    setError('');
  }

  // Live expiration countdown during checkout step
  useEffect(() => {
    if (step !== 'checkout' || !contribution?.expiresAt) {
      setRemainingSeconds(null);
      return;
    }
    const updateTimer = () => {
      const diff = Math.floor((new Date(contribution.expiresAt).getTime() - Date.now()) / 1000);
      setRemainingSeconds(Math.max(0, diff));
    };
    updateTimer();
    const id = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(id);
  }, [step, contribution?.expiresAt]);

  // Automatic payment confirmation polling every 4s
  useEffect(() => {
    if (step !== 'checkout' || !contribution?.id) return;
    let active = true;
    const poll = async () => {
      const res = await apiFetchClient<any>(`/api/v1/contributions/${contribution.id}`, {}, brandSlug);
      if (!active || !res.ok || !res.data?.contribution) return;
      const latest = res.data.contribution;
      setContribution(latest);
      if (latest.status === 'confirmed' || latest.status === 'paid' || latest.status === 'settled') {
        emitConfirmedPurchaseEvent({
          dedupEventId: latest.dedupEventId || latest.id,
          valueMinor: Number(latest.amountMinor || 0),
          currency: latest.currency || 'BRL',
          contentId: campaign.slug,
          contentType: 'campaign_contribution',
        });
        setStep('confirmed');
      }
    };
    const id = window.setInterval(poll, 4000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [step, contribution?.id, brandSlug]);

  async function handleManualRefresh() {
    if (!contribution?.id) return;
    setCheckingStatus(true);
    try {
      const res = await apiFetchClient<any>(`/api/v1/contributions/${contribution.id}`, {}, brandSlug);
      if (res.ok && res.data?.contribution) {
        setContribution(res.data.contribution);
        if (
          res.data.contribution.status === 'confirmed' ||
          res.data.contribution.status === 'paid' ||
          res.data.contribution.status === 'settled'
        ) {
          setStep('confirmed');
        }
      }
    } finally {
      setCheckingStatus(false);
    }
  }

  async function handleCreateCharge(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const finalMinor = parsedMinor >= MIN_AMOUNT_MINOR ? parsedMinor : 0;
    if (finalMinor < MIN_AMOUNT_MINOR) {
      setError('O valor mínimo de contribuição via PIX é R$ 10,00.');
      return;
    }

    const cleanDoc = payerDocument.replace(/\D/g, '');
    if (cleanDoc.length > 0 && cleanDoc.length !== 11 && cleanDoc.length !== 14) {
      setError('Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.');
      return;
    }

    if (!acceptedTerms) {
      setError('Por favor, aceite os termos de contribuição e a política de privacidade para continuar.');
      return;
    }

    setLoading(true);
    try {
      const idempotencyKey = `web-${campaign.id.slice(0, 8)}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const res = await apiFetchClient<any>(
        '/api/v1/contributions',
        {
          method: 'POST',
          headers: { 'idempotency-key': idempotencyKey },
          body: JSON.stringify({
            campaignId: campaign.id,
            amountMinor: finalMinor,
            contributorName: contributorName.trim() || 'Apoiador',
            contributorEmail: contributorEmail.trim() || undefined,
            payerDocument: cleanDoc || undefined,
            isAnonymousPublic: isAnonymous,
            message: message.trim(),
            idempotencyKey,
            privateToken,
            utm: getStoredUtms(),
            dedupEventId: createDedupEventId('ctr'),
            ...(isIllustrative ? { paymentMode: 'homologation', homologation: true } : {}),
          }),
        },
        brandSlug
      );

      if (!res.ok) {
        setError(
          res.data?.message ||
            (res.data?.error === 'payer_document_required'
              ? 'Informe o seu CPF ou CNPJ para gerar a cobrança PIX.'
              : 'Não foi possível gerar o código PIX neste momento. Tente novamente.')
        );
        return;
      }
      setContribution(res.data.contribution);
      setHomologationOnly(
        Boolean(
          res.data?.homologationOnly ||
            res.data?.contribution?.paymentMode === 'homologation' ||
            isIllustrative
        )
      );
      setStep('checkout');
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

  const formatCountdown = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const isExpired = remainingSeconds !== null && remainingSeconds <= 0;

  const campaignHref =
    campaign.slug === 'micaela' && brandSlug === 'ajudar'
      ? withBrand('/micaela')
      : withBrand(`/campanhas/${campaign.slug}${privateToken ? `?token=${privateToken}` : ''}`);

  return (
    <div className="space-y-6">
      <Link
        href={campaignHref}
        className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
        style={{ color: 'var(--text-muted)' }}
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Voltar para a campanha
      </Link>

      <div className="rounded-3xl p-6 sm:p-8 agora-surface shadow-xl space-y-6">
        <div className="space-y-1 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-[11px] font-mono-num uppercase px-2.5 py-1 rounded-full"
              style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
            >
              Pagamento seguro via PIX
            </span>
            <span className="text-[11px] px-2.5 py-1 rounded-full agora-elevated" style={{ color: 'var(--text-secondary)' }}>
              Contribua sem precisar criar conta
            </span>
            {isIllustrative && (
              <span className="text-[11px] px-2.5 py-1 rounded-full agora-elevated" style={{ color: 'var(--text-muted)' }}>
                Campanha ilustrativa de apresentação
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold pt-2">{campaign.title}</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Organização: <strong>{campaign.organization_name}</strong> · Beneficiário:{' '}
            <strong>{campaign.beneficiary_name}</strong>
          </p>
        </div>

        {isIllustrative && (
          <div className="p-3.5 rounded-xl border text-xs flex items-start gap-2.5" style={{ borderColor: 'var(--border-strong)', color: 'var(--text-secondary)', background: 'rgba(201,155,66,0.08)' }}>
            <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
            <span>
              <strong>Modo de apresentação e homologação:</strong> esta campanha integra o catálogo ilustrativo da plataforma. As contribuições nesta página operam exclusivamente em ambiente de homologação, não movimentam valores reais e não geram saldo para levantamento.
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-medium flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {step === 'form' && (
          <form onSubmit={handleCreateCharge} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Valor da Contribuição (mínimo R$ 10,00)
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {PRESET_MINOR.map((minor) => (
                  <button
                    type="button"
                    key={minor}
                    onClick={() => selectPreset(minor)}
                    className="py-2.5 rounded-xl font-mono-num font-bold text-xs sm:text-sm cursor-pointer transition-colors"
                    style={
                      parsedMinor === minor
                        ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                        : { background: 'var(--bg-elevated)', color: 'var(--text-primary)' }
                    }
                  >
                    {formatMinorBRL(minor)}
                  </button>
                ))}
              </div>
              <div className="relative">
                <span
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-mono-num font-bold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="10"
                  max="500000"
                  value={customReais}
                  onChange={(e) => {
                    setCustomReais(e.target.value);
                    const v = Math.round(Number(e.target.value) * 100);
                    if (Number.isFinite(v)) setAmountMinor(v);
                  }}
                  className="w-full pl-11 pr-4 py-3 rounded-xl agora-elevated font-mono-num text-base font-bold outline-none agora-focus"
                  placeholder="10,00 ou mais"
                  required
                />
              </div>
              {parsedMinor >= MIN_AMOUNT_MINOR && (
                <div className="p-3 rounded-xl agora-elevated text-[11px] flex flex-wrap justify-between gap-2" style={{ color: 'var(--text-muted)' }}>
                  <span>
                    Total a pagar via PIX:{' '}
                    <strong className="font-mono-num" style={{ color: 'var(--text-primary)' }}>
                      {formatMinorBRL(parsedMinor)}
                    </strong>
                  </span>
                  <span>
                    Destinatário: <strong style={{ color: 'var(--text-primary)' }}>{campaign.beneficiary_name}</strong>
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Seu nome (ou apelido)</label>
                <input
                  type="text"
                  value={contributorName}
                  onChange={(e) => setContributorName(e.target.value)}
                  placeholder="Ex.: Sofia Ferreira"
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none agora-focus"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Email (para recibo)</label>
                <input
                  type="email"
                  value={contributorEmail}
                  onChange={(e) => setContributorEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none agora-focus"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">
                CPF ou CNPJ <span style={{ color: 'var(--text-muted)' }}>(obrigatório acima de R$ 200,00 ou quando exigido · nunca exibido publicamente)</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={payerDocument}
                onChange={(e) => setPayerDocument(formatCpfCnpj(e.target.value))}
                placeholder="000.000.000-00 ou 00.000.000/0001-00"
                className="w-full px-3.5 py-2.5 rounded-xl agora-elevated font-mono-num text-sm outline-none agora-focus"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Mensagem de apoio (opcional)</label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Deixe uma palavra de incentivo à iniciativa..."
                className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none agora-focus"
              />
            </div>

            <div className="space-y-2.5">
              <label className="flex items-start gap-2.5 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded"
                />
                <span>Ocultar o meu nome na lista pública de apoiadores (exibir como “Apoiador Anónimo”)</span>
              </label>

              <label className="flex items-start gap-2.5 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  required
                  className="w-4 h-4 mt-0.5 rounded"
                />
                <span>
                  Li e aceito os termos de contribuição e a política de privacidade, ciente dos encargos aplicáveis da plataforma.
                </span>
              </label>
            </div>

            <BorderGlow className="w-full" radiusClass="rounded-2xl">
              <button
                type="submit"
                disabled={loading}
                className="w-full agora-btn-primary py-4 rounded-[14px] font-display font-bold text-sm flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                <PixLogo className="w-5 h-5" />
                <span>{loading ? 'A gerar PIX...' : 'PIX'}</span>
                <span className="font-mono-num text-xs opacity-90">
                  · {formatMinorBRL(parsedMinor >= MIN_AMOUNT_MINOR ? parsedMinor : amountMinor)}
                </span>
              </button>
            </BorderGlow>
          </form>
        )}

        {step === 'checkout' && contribution && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl agora-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Estado do pagamento
                </div>
                <div className="font-bold text-sm text-amber-400 flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-4 h-4" />
                  {isExpired ? 'Código PIX expirado' : 'Aguardando pagamento PIX · Confirmação automática'}
                </div>
                {remainingSeconds !== null && !isExpired && (
                  <div className="text-[11px] font-mono-num mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Expira em {formatCountdown(remainingSeconds)}
                  </div>
                )}
              </div>
              <div className="sm:text-right font-mono-num">
                <div className="text-lg font-extrabold">{formatMinorBRL(contribution.amountMinor)}</div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Destinatário: {campaign.beneficiary_name}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 p-6 rounded-2xl agora-elevated text-center">
              {(contribution.pixQrImageUrl || contribution.qrCodeImageUrl || contribution.qrCodeDataUrl) ? (
                <img
                  src={contribution.pixQrImageUrl || contribution.qrCodeImageUrl || contribution.qrCodeDataUrl}
                  alt="QR Code PIX"
                  className="w-52 h-52 rounded-xl shadow-md bg-white p-2 object-contain"
                />
              ) : (
                <div className="w-44 h-44 rounded-xl bg-white/10 flex items-center justify-center">
                  <QrCode className="w-14 h-14 opacity-60" />
                </div>
              )}

              <div className="w-full space-y-2 text-left">
                <label
                  className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <QrCode className="w-3.5 h-3.5" /> PIX Copia e Cola
                </label>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={contribution.pixEmvCopyPaste || ''}
                    className="flex-1 px-3 py-2.5 rounded-xl agora-surface font-mono-num text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={copyEmv}
                    className="px-4 py-2.5 rounded-xl agora-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={checkingStatus}
                  onClick={handleManualRefresh}
                  className="px-4 py-2 rounded-xl agora-surface text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checkingStatus ? 'animate-spin' : ''}`} />
                  {checkingStatus ? 'A verificar...' : 'Já paguei · Verificar confirmação'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    setContribution(null);
                  }}
                  className="px-4 py-2 rounded-xl agora-surface text-xs font-semibold cursor-pointer"
                >
                  {isExpired ? 'Gerar novo código PIX' : 'Alterar valor'}
                </button>
              </div>

              <p className="text-[11px] flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {homologationOnly
                  ? 'Ambiente de apresentação e homologação: nenhuma movimentação financeira real é realizada nesta campanha.'
                  : 'Assim que o pagamento PIX for concluído no seu banco, esta página será atualizada automaticamente.'}
              </p>
            </div>
          </div>
        )}

        {step === 'confirmed' && contribution && (
          <div className="space-y-6 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold">Contribuição Confirmada!</h2>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                O seu pagamento via PIX foi confirmado automaticamente e o progresso da campanha já foi atualizado.
              </p>
            </div>

            <div className="p-5 rounded-2xl agora-elevated text-left text-xs space-y-2.5 font-mono-num max-w-md mx-auto">
              <div className="text-[11px] uppercase tracking-wider font-bold pb-2 border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent)' }}>
                Comprovativo de Contribuição
              </div>
              <div className="flex justify-between">
                <span>Recibo:</span>
                <span>{contribution.id.slice(0, 12).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span>Campanha:</span>
                <span className="truncate max-w-[200px] text-right">{campaign.title}</span>
              </div>
              <div className="flex justify-between">
                <span>Data:</span>
                <span>{new Date(contribution.confirmedAt || contribution.createdAt || Date.now()).toLocaleString('pt-BR')}</span>
              </div>
              <div className="flex justify-between">
                <span>Valor Pago:</span>
                <strong>{formatMinorBRL(contribution.amountMinor)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Destinatário:</span>
                <span className="truncate max-w-[200px] text-right">{campaign.beneficiary_name}</span>
              </div>
              <div className="flex justify-between">
                <span>Estado:</span>
                <span className={homologationOnly ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                  {homologationOnly ? 'HOMOLOGAÇÃO (SEM COBRANÇA REAL)' : 'CONFIRMADO VIA PIX'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-3 rounded-xl text-xs font-bold agora-surface inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Imprimir recibo
              </button>
              <Link
                href={withBrand(`/campanhas/${campaign.slug}${privateToken ? `?token=${privateToken}` : ''}`)}
                className="agora-btn-primary px-6 py-3 rounded-xl text-sm font-bold"
              >
                Acompanhar a campanha
              </Link>
              <Link
                href={withBrand('/painel/contribuinte')}
                className="px-6 py-3 rounded-xl text-sm font-semibold agora-elevated"
              >
                Histórico de contribuições
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Associated Campaign Digital Product (BRL PIX + International EUR/USD) */}
      <CampaignDigitalSupportBox
        campaignId={campaign.id}
        campaignTitle={campaign.title}
        initialProduct={campaign.digitalProduct}
        brandSlug={brandSlug}
        isPreviewHost={isPreviewHost}
      />
    </div>
  );
}
