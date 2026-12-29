'use client';

import { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  Clock,
  Info,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';

const STATUS_META: Record<string, { label: string; color: string }> = {
  pending_review: { label: 'Em análise manual', color: '#FBBF24' },
  reserved: { label: 'Reservado · Direto assistido', color: '#38BDF8' },
  approved: { label: 'Aprovado · Aguarda envio', color: '#60A5FA' },
  forwarded: { label: 'Encaminhado para execução', color: '#A78BFA' },
  executed: { label: 'Executado · Comprovativo registado', color: '#34D399' },
  reconciled: { label: 'Reconciliado e concluído', color: '#10B981' },
  rejected: { label: 'Rejeitado', color: '#FB7185' },
  cancelled: { label: 'Cancelado', color: '#94A3B8' },
};

function maskDestination(val?: string | null): string {
  if (!val) return '—';
  const s = String(val).trim();
  if (s.length <= 8) return s;
  return `${s.slice(0, 4)}…${s.slice(-4)}`;
}

export function WithdrawalPanel({
  brandSlug,
  organizationId,
  availableMinor,
  isIllustrative,
  title = 'Solicitar levantamento',
  onUpdated,
}: {
  brandSlug: BrandSlug;
  organizationId?: string;
  availableMinor: number;
  isIllustrative?: boolean;
  title?: string;
  onUpdated?: () => void;
}) {
  const [mode, setMode] = useState<'direct_assisted' | 'manual_review'>('direct_assisted');
  const [destinationType, setDestinationType] = useState<'pix' | 'liquid'>('pix');
  const [destinationKey, setDestinationKey] = useState('');
  const [amountReais, setAmountReais] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const effectiveAvailable = isIllustrative ? 0 : Math.max(0, Number(availableMinor || 0));
  const requestedMinor = Math.round(Number(amountReais.replace(',', '.')) * 100);
  const validRequested = Number.isFinite(requestedMinor) && requestedMinor >= 1000 ? requestedMinor : 0;

  async function loadWithdrawals() {
    setLoadingHistory(true);
    const res = await apiFetchClient<any>('/api/v1/withdrawals', {}, brandSlug);
    if (res.ok && Array.isArray(res.data?.items)) {
      const items = organizationId
        ? res.data.items.filter((w: any) => w.organization_id === organizationId)
        : res.data.items;
      setHistory(items);
    }
    setLoadingHistory(false);
  }

  useEffect(() => {
    loadWithdrawals();
  }, [brandSlug, organizationId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (isIllustrative || effectiveAvailable <= 0) {
      setFeedback({
        kind: 'err',
        text: 'Não há saldo operacional disponível (D+1 libertado). Valores ilustrativos nunca podem ser levantados.',
      });
      return;
    }
    if (!organizationId) {
      setFeedback({ kind: 'err', text: 'Selecione uma organização para solicitar o levantamento.' });
      return;
    }
    if (validRequested < 1000 || validRequested > effectiveAvailable) {
      setFeedback({
        kind: 'err',
        text: `Indique um valor entre R$ 10,00 e ${formatMinorBRL(effectiveAvailable)}.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const idempotencyKey = `wd-${organizationId.slice(0, 8)}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const res = await apiFetchClient<any>(
        '/api/v1/withdrawals',
        {
          method: 'POST',
          headers: { 'idempotency-key': idempotencyKey },
          body: JSON.stringify({
            organizationId,
            mode,
            destinationType,
            pixKey: destinationKey.trim(),
            destinationKey: destinationKey.trim(),
            destinationValue: destinationKey.trim(),
            amountMinor: validRequested,
            notes: notes.trim() || undefined,
            idempotencyKey,
          }),
        },
        brandSlug
      );

      if (res.ok) {
        const code = res.data?.ticket?.ticket_code ? ` (Ticket ${res.data.ticket.ticket_code})` : '';
        setFeedback({
          kind: 'ok',
          text:
            mode === 'direct_assisted'
              ? `Pedido registado em Modo A (Processamento direto assistido)${code}. Saldo reservado e equipa operacional notificada.`
              : `Pedido registado em Modo B (Análise manual)${code}. Aguardando aprovação operacional.`,
        });
        setAmountReais('');
        setNotes('');
        loadWithdrawals();
        onUpdated?.();
      } else {
        setFeedback({
          kind: 'err',
          text: res.data?.message || 'Não foi possível registar o pedido de levantamento neste momento.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id: string) {
    const res = await apiFetchClient<any>(`/api/v1/withdrawals/${id}/cancel`, { method: 'POST' }, brandSlug);
    if (res.ok) {
      setFeedback({ kind: 'ok', text: 'Pedido cancelado e saldo reservado libertado.' });
      loadWithdrawals();
      onUpdated?.();
    } else {
      setFeedback({ kind: 'err', text: res.data?.message || 'Não foi possível cancelar este pedido.' });
    }
  }

  return (
    <section className="p-6 rounded-3xl agora-surface space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-base flex items-center gap-2">
            <ArrowDownToLine className="w-4 h-4" style={{ color: 'var(--accent)' }} /> {title}
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Apenas saldos operacionais confirmados e liquidados (D+1) ficam disponíveis. Valores ilustrativos nunca são levantáveis.
          </p>
        </div>

        {/* Mode A vs Mode B Selector */}
        <div className="flex rounded-xl p-1 agora-elevated text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('direct_assisted')}
            className="px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
            style={
              mode === 'direct_assisted'
                ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                : { color: 'var(--text-secondary)' }
            }
          >
            Modo A · Direto Assistido
          </button>
          <button
            type="button"
            onClick={() => setMode('manual_review')}
            className="px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
            style={
              mode === 'manual_review'
                ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                : { color: 'var(--text-secondary)' }
            }
          >
            Modo B · Análise Manual
          </button>
        </div>
      </div>

      {/* Mode explanation */}
      <div className="p-3.5 rounded-xl agora-elevated text-xs flex items-start gap-2.5" style={{ color: 'var(--text-secondary)' }}>
        <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
        <span>
          {mode === 'direct_assisted'
            ? 'Modo A (Processamento direto assistido): valida automaticamente identidade, permissões, destino e saldo D+1 libertado, reserva o valor e encaminha para execução operacional assistida.'
            : 'Modo B (Análise manual): abre um pedido de revisão operacional com validação prévia antes do encaminhamento e execução.'}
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

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-semibold">Destino</label>
            <select
              value={destinationType}
              onChange={(e) => setDestinationType(e.target.value as 'pix' | 'liquid')}
              className="w-full px-3 py-2.5 rounded-xl agora-elevated text-xs outline-none"
            >
              <option value="pix">Chave PIX</option>
              <option value="liquid">Carteira Liquid</option>
            </select>
          </div>
          <div className="sm:col-span-4 space-y-1">
            <label className="text-xs font-semibold">
              {destinationType === 'pix' ? 'Chave PIX de destino' : 'Endereço Liquid de destino'}
            </label>
            <input
              type="text"
              required
              value={destinationKey}
              onChange={(e) => setDestinationKey(e.target.value)}
              placeholder={destinationType === 'pix' ? 'CPF, CNPJ, email, telefone ou aleatória' : 'lq1...'}
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-xs outline-none"
            />
          </div>
          <div className="sm:col-span-3 space-y-1">
            <label className="text-xs font-semibold">
              Valor R$ (disp.: {formatMinorBRL(effectiveAvailable)})
            </label>
            <input
              type="number"
              step="0.01"
              min="10"
              disabled={effectiveAvailable <= 0}
              value={amountReais}
              onChange={(e) => setAmountReais(e.target.value)}
              placeholder={effectiveAvailable > 0 ? String((effectiveAvailable / 100).toFixed(2)) : 'Sem saldo D+1'}
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated font-mono-num text-xs outline-none disabled:opacity-50"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={submitting || effectiveAvailable <= 0}
              className="w-full agora-btn-primary py-2.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'A solicitar...' : 'Solicitar levantamento'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Observação opcional para a equipa financeira..."
            className="sm:col-span-7 px-3.5 py-2 rounded-xl agora-elevated text-xs outline-none"
          />
          <div className="sm:col-span-5 text-[11px] font-mono-num flex flex-wrap justify-between gap-2 px-3 py-2 rounded-xl agora-elevated" style={{ color: 'var(--text-muted)' }}>
            <span>Custo de envio: <strong>R$ 0,00</strong></span>
            <span>Prazo: <strong>D+1 · Assistido</strong></span>
            {validRequested > 0 && (
              <span>Líquido: <strong style={{ color: 'var(--text-primary)' }}>{formatMinorBRL(validRequested)}</strong></span>
            )}
          </div>
        </div>
      </form>

      {/* Withdrawal Tracking & Timeline */}
      <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Acompanhamento de Levantamentos ({history.length})
          </span>
          <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Confirmação auditada com comprovativo
          </span>
        </div>

        {loadingHistory ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>A carregar pedidos...</p>
        ) : history.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Ainda não existem pedidos de levantamento registados.</p>
        ) : (
          <div className="space-y-2.5">
            {history.slice(0, 10).map((w) => {
              const meta = STATUS_META[w.status] || { label: w.status, color: '#94A3B8' };
              const canCancel = w.status === 'pending_review' || w.status === 'reserved';
              const modeLabel =
                w.mode === 'direct_assisted' || w.mode === 'auto'
                  ? 'Modo A · Direto Assistido'
                  : 'Modo B · Análise Manual';
              return (
                <div
                  key={w.id}
                  className="p-3.5 rounded-2xl agora-elevated flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold font-mono-num">{formatMinorBRL(w.amount_minor)}</span>
                      <span
                        className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full agora-surface"
                        style={{ color: meta.color }}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[10px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                        {modeLabel}
                      </span>
                      {w.ticket_code && (
                        <span className="text-[10px] font-mono-num px-2 py-0.5 rounded agora-surface">
                          {w.ticket_code}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] flex flex-wrap gap-x-3 gap-y-0.5" style={{ color: 'var(--text-muted)' }}>
                      <span>Destino ({String(w.destination_type || 'pix').toUpperCase()}): {maskDestination(w.destination_key)}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(w.created_at).toLocaleString('pt-BR')}
                      </span>
                      {w.execution_txid && <span className="font-mono-num text-emerald-400">TXID: {w.execution_txid}</span>}
                    </div>
                  </div>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => handleCancel(w.id)}
                      className="px-3 py-1.5 rounded-lg agora-surface text-[11px] font-bold text-rose-300 cursor-pointer hover:opacity-90"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
