export type BrandSlug = 'agora' | 'ajudar';

export interface BrandMeta {
  slug: BrandSlug;
  name: string;
  shortName: string;
  domain: string;
  eyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
  mode: 'dark' | 'light';
  categories: { slug: string; label: string }[];
}

export const BRAND_CONFIG: Record<BrandSlug, BrandMeta> = {
  agora: {
    slug: 'agora',
    name: 'Agora.Charity',
    shortName: 'AGORA',
    domain: 'agora.charity',
    eyebrow: 'INFRAESTRUTURA SOCIAL & CROWDFUNDING INSTITUCIONAL',
    heroTitle: 'Comunidades, instituições e projetos permanentes com transparência verificável.',
    heroSubtitle:
      'Igrejas, associações, organizações e criadores constroem iniciativas de impacto contínuo com prestação de contas aberta e integração nativa PagarPiX.',
    ctaPrimary: 'Explorar iniciativas',
    ctaSecondary: 'Criar campanha assistida',
    mode: 'dark',
    categories: [
      { slug: 'igrejas', label: 'Igrejas' },
      { slug: 'associacoes', label: 'Associações' },
      { slug: 'crowdfunding', label: 'Crowdfunding' },
      { slug: 'comunidades', label: 'Comunidades' },
      { slug: 'educacao', label: 'Educação' },
      { slug: 'projetos', label: 'Projetos' },
    ],
  },
  ajudar: {
    slug: 'ajudar',
    name: 'Ajudar.Charity',
    shortName: 'AJUDAR',
    domain: 'ajudar.charity',
    eyebrow: 'SOLIDARIEDADE DIRETA & MOBILIZAÇÃO COMUNITÁRIA',
    heroTitle: 'Apoio humano, rápido e transparente para quem mais precisa agora.',
    heroSubtitle:
      'Campanhas familiares, saúde, emergências, proteção animal e causas sociais com acompanhamento público de cada contribuição confirmada.',
    ctaPrimary: 'Ver causas ativas',
    ctaSecondary: 'Pedir apoio com IA',
    mode: 'light',
    categories: [
      { slug: 'saude', label: 'Saúde' },
      { slug: 'protecao-animal', label: 'Proteção Animal' },
      { slug: 'emergencias', label: 'Emergências' },
      { slug: 'familias', label: 'Famílias' },
      { slug: 'solidariedade', label: 'Solidariedade' },
      { slug: 'causas-sociais', label: 'Causas Sociais' },
    ],
  },
};

export function resolveBrandSlug(host?: string | null, queryBrand?: string | null): BrandSlug {
  const cleanHost = (host || '').split(':')[0].toLowerCase().trim();
  if (cleanHost === 'ajudar.charity' || cleanHost === 'www.ajudar.charity') return 'ajudar';
  if (cleanHost === 'agora.charity' || cleanHost === 'www.agora.charity') return 'agora';
  if (queryBrand === 'ajudar' || queryBrand === 'agora') return queryBrand;
  return 'agora';
}

export function formatMinorBRL(minor: number | null | undefined): string {
  const val = Number(minor || 0) / 100;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(val);
}

export function calcProgressPercent(confirmedMinor: number, goalMinor: number | null): number {
  if (!goalMinor || goalMinor <= 0) return 100;
  return Math.min(100, Math.round((confirmedMinor / goalMinor) * 100));
}
