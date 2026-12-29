'use client';

import { useEffect, useState } from 'react';
import { Heart, PackageCheck, ShieldCheck } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';

function formatEur(minor: number): string {
  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(Number(minor || 0) / 100);
}

export function MyPetsImpactCard({ brandSlug }: { brandSlug: BrandSlug }) {
  const [impact, setImpact] = useState<any>(null);

  useEffect(() => {
    apiFetchClient<any>('/api/v1/programs/missao-mypets-1-ebook-1-kg-racao/impact', {}, brandSlug).then((res) => {
      if (res.ok && res.data) {
        setImpact(res.data.summary || res.data.impact || res.data);
      }
    });
  }, [brandSlug]);

  const confirmedSales = Number(impact?.confirmedSalesCount ?? impact?.confirmed_sales_count ?? 0);
  const netValueMinor = Number(impact?.netCommercialMinor ?? impact?.net_commercial_minor ?? 0);
  const missionAllocatedMinor = Number(impact?.missionAllocationMinor ?? impact?.mission_allocation_minor ?? 0);
  const purchasedKg = Number(impact?.documentedFeedPurchasedKg ?? impact?.documented_feed_purchased_kg ?? 0);
  const deliveredKg = Number(impact?.documentedFeedDeliveredKg ?? impact?.documented_feed_delivered_kg ?? 0);

  return (
    <section
      className="p-6 rounded-3xl agora-surface border space-y-4"
      style={{ borderColor: 'rgba(16,185,129,0.35)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <Heart className="w-3.5 h-3.5 fill-current" /> Registo de Impacto Verificado · Missão MyPets
          </div>
          <h2 className="font-display font-bold text-lg">1 eBook = 1 kg de ração (Prestação de Contas Real)</h2>
        </div>
        <span className="text-[11px] inline-flex items-center gap-1 px-2.5 py-1 rounded-full agora-elevated" style={{ color: 'var(--text-muted)' }}>
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Apenas vendas e entregas documentadas
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        <div className="p-3.5 rounded-2xl agora-elevated">
          <div style={{ color: 'var(--text-muted)' }}>Vendas Confirmadas</div>
          <div className="font-mono-num font-extrabold text-lg mt-1">{confirmedSales}</div>
        </div>
        <div className="p-3.5 rounded-2xl agora-elevated">
          <div style={{ color: 'var(--text-muted)' }}>Valor Comercial Líquido</div>
          <div className="font-mono-num font-extrabold text-lg mt-1">{formatEur(netValueMinor)}</div>
        </div>
        <div className="p-3.5 rounded-2xl agora-elevated">
          <div style={{ color: 'var(--text-muted)' }}>Alocação à Missão</div>
          <div className="font-mono-num font-extrabold text-lg mt-1 text-emerald-400">{formatEur(missionAllocatedMinor)}</div>
        </div>
        <div className="p-3.5 rounded-2xl agora-elevated">
          <div style={{ color: 'var(--text-muted)' }}>Ração Comprada (doc.)</div>
          <div className="font-mono-num font-extrabold text-lg mt-1">{purchasedKg} kg</div>
        </div>
        <div className="p-3.5 rounded-2xl agora-elevated">
          <div style={{ color: 'var(--text-muted)' }}>Entregas Documentadas</div>
          <div className="font-mono-num font-extrabold text-lg mt-1 inline-flex items-center gap-1">
            <PackageCheck className="w-4 h-4 text-emerald-400" /> {deliveredKg} kg
          </div>
        </div>
      </div>
    </section>
  );
}
