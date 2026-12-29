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
  categories: { slug: string; label: string; description: string }[];
}

export const BRAND_CONFIG: Record<BrandSlug, BrandMeta> = {
  agora: {
    slug: 'agora',
    name: 'Agora.Charity',
    shortName: 'AGORA',
    domain: 'agora.charity',
    eyebrow: 'PLATAFORMA INSTITUCIONAL & CROWDFUNDING COMUNITÁRIO',
    heroTitle: 'Grandes coisas começam em comunidade.',
    heroSubtitle: 'Mobilize pessoas. Crie projetos. Transforme objetivos coletivos em realidade.',
    ctaPrimary: 'Criar campanha',
    ctaSecondary: 'Explorar projetos',
    mode: 'dark',
    categories: [
      { slug: 'comunidades', label: 'Comunidades', description: 'Centros comunitários, hortas e espaços coletivos com governança transparente.' },
      { slug: 'igrejas', label: 'Igrejas', description: 'Iniciativas permanentes, ação social e comunidades de fé.' },
      { slug: 'familias', label: 'Famílias & Solidariedade', description: 'Reconstrução, apoio mútuo e campanhas de vizinhança com dignidade.' },
      { slug: 'protecao-animal', label: 'Proteção Animal', description: 'Abrigos, resgates, alimentação e adoção responsável.' },
      { slug: 'educacao', label: 'Educação', description: 'Bibliotecas, bolsas, oficinas digitais e equipamentos escolares.' },
      { slug: 'associacoes', label: 'Associações', description: 'Bibliotecas, cozinhas solidárias e projetos de bairro.' },
      { slug: 'crowdfunding', label: 'Crowdfunding', description: 'Projetos criativos, tecnologia aberta e inovação comunitária.' },
      { slug: 'projetos', label: 'Projetos', description: 'Iniciativas culturais, desportivas e institucionais.' },
      { slug: 'desporto-ambiente', label: 'Desporto & Ambiente', description: 'Equipas de bairro, quadras comunitárias e reflorestamento.' },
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
    ctaPrimary: 'Pedir apoio com IA',
    ctaSecondary: 'Explorar causas',
    mode: 'light',
    categories: [
      { slug: 'saude', label: 'Saúde', description: 'Tratamentos, exames, cirurgias e apoio clínico.' },
      { slug: 'protecao-animal', label: 'Proteção Animal', description: 'Resgates, atendimento veterinário e abrigos.' },
      { slug: 'emergencias', label: 'Emergências', description: 'Resposta rápida a crises e situações urgentes.' },
      { slug: 'familias', label: 'Famílias', description: 'Mobilização solidária e círculos familiares privados.' },
      { slug: 'solidariedade', label: 'Solidariedade', description: 'Apoio direto entre vizinhos e redes locais.' },
      { slug: 'causas-sociais', label: 'Causas Sociais', description: 'Projetos de inclusão, alimentação e dignidade.' },
    ],
  },
};

export function resolveBrandSlug(host?: string | null, queryBrand?: string | null): BrandSlug {
  if (queryBrand === 'ajudar' || queryBrand === 'agora') return queryBrand;
  const cleanHost = (host || '').split(':')[0].toLowerCase().trim();
  if (cleanHost === 'ajudar.charity' || cleanHost === 'www.ajudar.charity') return 'ajudar';
  if (cleanHost === 'agora.charity' || cleanHost === 'www.agora.charity') return 'agora';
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

export function getCampaignVisualGradient(category: string, brandSlug: BrandSlug): string {
  if (brandSlug === 'ajudar') {
    const map: Record<string, string> = {
      'protecao-animal': 'linear-gradient(135deg, #0F4C5C 0%, #10B981 100%)',
      saude: 'linear-gradient(135deg, #0B3C49 0%, #0EA5A4 100%)',
      familias: 'linear-gradient(135deg, #134E4A 0%, #059669 100%)',
    };
    return map[category] || 'linear-gradient(135deg, #0F4C5C 0%, #14746F 100%)';
  }
  const map: Record<string, string> = {
    igrejas: 'linear-gradient(135deg, #0A1529 0%, #1B2D4F 55%, #3B2E1A 100%)',
    crowdfunding: 'linear-gradient(135deg, #071226 0%, #142B52 55%, #1E3A6D 100%)',
    associacoes: 'linear-gradient(135deg, #0C182D 0%, #172B47 60%, #2D2618 100%)',
    educacao: 'linear-gradient(135deg, #091326 0%, #1A2A4A 60%, #2B3B5E 100%)',
    comunidades: 'linear-gradient(135deg, #0A1529 0%, #14304F 55%, #1F3A2A 100%)',
    familias: 'linear-gradient(135deg, #0D1526 0%, #241F35 55%, #3A2E1F 100%)',
    'protecao-animal': 'linear-gradient(135deg, #0B1A24 0%, #16324A 60%, #1F4A44 100%)',
    'desporto-ambiente': 'linear-gradient(135deg, #08131C 0%, #11314A 55%, #14463A 100%)',
    projetos: 'linear-gradient(135deg, #0A0F1C 0%, #111D30 60%, #1D2E4D 100%)',
  };
  return map[category] || 'linear-gradient(135deg, #0A0F1C 0%, #111D30 60%, #1D2E4D 100%)';
}
