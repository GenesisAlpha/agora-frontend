'use client';

/**
 * Shared dashboard loading skeleton (AGORA-CREATIVE-002). Shimmer blocks for
 * KPI rows and list surfaces, respecting the global design tokens.
 */
export function DashboardSkeleton({ title = 'A carregar painel...' }: { title?: string }) {
  return (
    <div className="space-y-6" role="status" aria-label={title}>
      <span className="sr-only">{title}</span>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="p-5 rounded-2xl agora-surface space-y-3">
            <div className="h-3 w-2/3 rounded agora-skeleton" />
            <div className="h-6 w-1/2 rounded agora-skeleton" />
          </div>
        ))}
      </div>
      <div className="p-6 rounded-3xl agora-surface space-y-4">
        <div className="h-4 w-1/4 rounded agora-skeleton" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 rounded-2xl agora-skeleton" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[0, 1].map((i) => (
          <div key={i} className="p-6 rounded-3xl agora-surface space-y-3">
            <div className="h-4 w-1/3 rounded agora-skeleton" />
            {[0, 1, 2].map((j) => (
              <div key={j} className="h-10 rounded-xl agora-skeleton" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
