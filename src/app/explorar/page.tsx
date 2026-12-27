import Link from 'next/link';
import { Compass, Search } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CampaignCard } from '@/components/CampaignCard';
import { apiFetchServer, type CampaignSummary } from '@/lib/api';
import { BRAND_CONFIG } from '@/lib/brand';
import { getRequestBrand } from '@/lib/server-brand';
import { filterCampaignList, mergeDemoCampaigns , sanitizeCampaignList } from '@/lib/demo-campaigns';

export const dynamic = 'force-dynamic';

export default async function ExplorarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const brand = BRAND_CONFIG[brandSlug];

  const q = typeof sp.q === 'string' ? sp.q : '';
  const category = typeof sp.category === 'string' ? sp.category : '';
  const type = typeof sp.type === 'string' ? sp.type : '';

  // Backend list is filtered server-side; local demo fixtures are filtered
  // in-memory with the same semantics and merged afterwards.
  const qs = new URLSearchParams({ brand: brandSlug });
  if (q) qs.set('q', q);
  if (category) qs.set('category', category);
  if (type) qs.set('type', type);

  const data = await apiFetchServer<{ items: CampaignSummary[] }>(`/api/v1/campaigns?${qs.toString()}`, {
    brand: brandSlug,
  });
  const backendItems = (data?.items || []) as (CampaignSummary & { ends_at?: string | null })[];

  const merged = sanitizeCampaignList(brandSlug === 'agora' ? mergeDemoCampaigns(backendItems) : backendItems);
  const items = q || category || type ? filterCampaignList(merged, { q, category, type }) : merged;

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-widest inline-flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
            <Compass className="w-3.5 h-3.5" /> Explorar · {brand.name}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Descubra campanhas públicas e verificáveis
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Campanhas privadas ou não listadas nunca são exibidas nesta pesquisa pública. Todas as campanhas
            passam por verificação de moderação antes da publicação.
          </p>
        </div>

        {/* Category chips */}
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/explorar${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors agora-focus"
            style={
              !category
                ? { background: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                : { borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }
            }
          >
            Todas
          </Link>
          {brand.categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/explorar?category=${cat.slug}${isPreviewHost ? `&brand=${brandSlug}` : ''}`}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors agora-focus"
              style={
                category === cat.slug
                  ? { background: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                  : { borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }
              }
            >
              {cat.label}
            </Link>
          ))}
        </div>

        {/* Search & Filters Form */}
        <form method="GET" className="p-4 sm:p-5 rounded-2xl agora-surface grid grid-cols-1 md:grid-cols-12 gap-3">
          {isPreviewHost && <input type="hidden" name="brand" value={brandSlug} />}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Pesquisar por causa, organização ou cidade..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm agora-elevated outline-none agora-focus"
            />
          </div>
          <div className="md:col-span-3">
            <select
              name="category"
              defaultValue={category}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm agora-elevated outline-none agora-focus"
            >
              <option value="">Todas as categorias</option>
              {brand.categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              name="type"
              defaultValue={type}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm agora-elevated outline-none agora-focus"
            >
              <option value="">Qualquer duração</option>
              <option value="temporary">Temporária</option>
              <option value="permanent">Permanente</option>
            </select>
          </div>
          <div className="md:col-span-2 flex gap-2">
            <button type="submit" className="w-full agora-btn-primary rounded-xl text-sm font-bold py-2.5 cursor-pointer agora-focus">
              Filtrar
            </button>
          </div>
        </form>

        {/* Results */}
        {items.length === 0 ? (
          <div className="p-12 text-center rounded-2xl agora-surface space-y-3">
            <p className="font-semibold">Nenhuma campanha encontrada com os filtros atuais.</p>
            <Link
              href={`/explorar${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
              className="inline-block text-xs font-bold underline"
              style={{ color: 'var(--accent)' }}
            >
              Limpar filtros
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((c) => (
              <CampaignCard key={c.id} campaign={c} brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
