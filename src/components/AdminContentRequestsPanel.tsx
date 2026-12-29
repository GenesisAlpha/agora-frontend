'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';

const WORKFLOW_STATES = [
  'submitted',
  'briefing',
  'in_production',
  'editorial_review',
  'awaiting_approval',
  'approved',
  'published',
  'revision_requested',
];

const PIPELINE_STAGES = [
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

const AGENTS = [
  { id: 'hermes', label: 'Hermes' },
  { id: 'atlas-media-factory', label: 'Atlas Media Factory' },
  { id: 'human_editor', label: 'Editor Humano' },
];

export function AdminContentRequestsPanel({ brandSlug }: { brandSlug: BrandSlug }) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [feedback, setFeedback] = useState('');

  async function load() {
    setLoading(true);
    const res = await apiFetchClient<any>('/api/v1/content-production-requests', {}, brandSlug);
    if (res.ok) setItems(res.data?.items || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [brandSlug]);

  async function patchRequest(id: string, body: Record<string, any>, msg: string) {
    setBusyId(id);
    setFeedback('');
    try {
      const res = await apiFetchClient<any>(
        `/api/v1/content-production-requests/${id}`,
        { method: 'PATCH', body: JSON.stringify(body) },
        brandSlug
      );
      if (res.ok) {
        setFeedback(msg);
        await load();
      } else {
        setFeedback(res.data?.message || 'Não foi possível atualizar o pedido.');
      }
    } finally {
      setBusyId('');
    }
  }

  return (
    <section className="p-6 rounded-3xl agora-surface space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Fila de Produção Team AGORA ({items.length})
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Workflow de 8 estados, atribuição (Hermes / Atlas Media Factory / Editor Humano), pipeline de 12 etapas e aprovação humana.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3 py-1.5 rounded-xl agora-elevated text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Atualizar
        </button>
      </div>

      {feedback && <div className="p-3 rounded-xl agora-elevated text-xs font-semibold text-emerald-400">{feedback}</div>}

      {loading ? (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>A carregar pedidos...</p>
      ) : items.length === 0 ? (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Nenhum pedido de produção digital na fila.</p>
      ) : (
        <div className="space-y-3 text-xs">
          {items.map((r) => {
            const busy = busyId === r.id;
            return (
              <div key={r.id} className="p-4 rounded-2xl agora-elevated space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="font-bold flex flex-wrap items-center gap-2">
                      <span>{r.title}</span>
                      <span className="px-2 py-0.5 rounded uppercase font-mono-num text-[10px] agora-surface">
                        {r.status}
                      </span>
                      {r.collection_slug && (
                        <span className="text-[10px] font-mono-num" style={{ color: 'var(--accent)' }}>
                          {r.collection_slug} · {(r.language || 'pt').toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Tema: {r.theme} · Público: {r.target_audience || 'Geral'} · {new Date(r.created_at).toLocaleDateString('pt-BR')}
                    </div>
                    {r.brief && <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{r.brief}</p>}
                  </div>
                  <button
                    type="button"
                    disabled={busy || r.status === 'approved' || r.status === 'published'}
                    onClick={() =>
                      patchRequest(
                        r.id,
                        { status: 'approved', pipelineStage: 'human_approval', humanApproved: true },
                        'Aprovação humana registada com sucesso.'
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Aprovação Humana
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <select
                    disabled={busy}
                    value={r.status}
                    onChange={(e) => patchRequest(r.id, { status: e.target.value }, `Estado atualizado para ${e.target.value}.`)}
                    className="px-2.5 py-1.5 rounded-lg agora-surface text-xs outline-none"
                  >
                    {WORKFLOW_STATES.map((st) => (
                      <option key={st} value={st}>Estado: {st}</option>
                    ))}
                  </select>
                  <select
                    disabled={busy}
                    value={r.assigned_agent || 'human_editor'}
                    onChange={(e) => patchRequest(r.id, { assignedAgent: e.target.value }, `Atribuído a ${e.target.value}.`)}
                    className="px-2.5 py-1.5 rounded-lg agora-surface text-xs outline-none"
                  >
                    {AGENTS.map((a) => (
                      <option key={a.id} value={a.id}>Agente: {a.label}</option>
                    ))}
                  </select>
                  <select
                    disabled={busy}
                    value={r.pipeline_stage || 'briefing'}
                    onChange={(e) => patchRequest(r.id, { pipelineStage: e.target.value }, `Pipeline avançado para ${e.target.value}.`)}
                    className="px-2.5 py-1.5 rounded-lg agora-surface text-xs outline-none"
                  >
                    {PIPELINE_STAGES.map((st, idx) => (
                      <option key={st} value={st}>Etapa {idx + 1}/12: {st}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
