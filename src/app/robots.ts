import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/explorar', '/campanhas/', '/organizacoes/', '/comunidades/'],
        disallow: ['/painel/', '/contribuir/', '/entrar'],
      },
    ],
  };
}
