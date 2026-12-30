'use client';

import React, { useMemo } from 'react';
import { useLanguage } from '@/context/LanguageContext';

export interface ResponsivePaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  itemLabelSingular: string;
  itemLabelPlural: string;
  onPageChange: (nextPage: number) => void;
}

export function buildPaginationWindow(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) {
    pages.push('ellipsis');
  }
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) {
    pages.push('ellipsis');
  }
  pages.push(total);
  return pages;
}

export function ResponsivePagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  itemLabelSingular,
  itemLabelPlural,
  onPageChange,
}: ResponsivePaginationProps) {
  const { tx } = useLanguage();
  const safeTotalPages = Math.max(1, totalPages);
  const windowItems = useMemo(
    () => buildPaginationWindow(page, safeTotalPages),
    [page, safeTotalPages]
  );

  const goTo = (next: number) => {
    const clamped = Math.max(1, Math.min(safeTotalPages, next));
    if (clamped === page) return;
    onPageChange(clamped);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label={tx('Paginación de resultados', 'Results pagination')}
      data-testid="responsive-pagination"
      className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#121715] border border-white/[0.09] rounded-none px-4 sm:px-5 py-3.5 sm:py-4 text-[#ECEAE4]"
    >
      <span className="text-xs text-[#A0A8A3] tabular-nums text-center sm:text-left">
        {tx('Página', 'Page')} <strong className="text-[#ECEAE4]">{page}</strong> {tx('de', 'of')}{' '}
        <strong className="text-[#ECEAE4]">{safeTotalPages}</strong> ({totalItems}{' '}
        {totalItems === 1 ? itemLabelSingular : itemLabelPlural} · {pageSize}{' '}
        {tx('por página', 'per page')})
      </span>

      {/* Vista móvil compacta (< 640px): 1 sola fila ergonómica de 40px+ */}
      <div className="grid grid-cols-3 sm:hidden items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => goTo(page - 1)}
          className="min-h-[40px] px-3 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
        >
          {tx('← Anterior', '← Prev')}
        </button>

        <span className="min-h-[40px] px-2 flex items-center justify-center bg-[#0E1311] border border-white/[0.09] text-xs font-mono font-semibold text-[#ECEAE4] tabular-nums">
          {page} / {safeTotalPages}
        </span>

        <button
          type="button"
          disabled={page >= safeTotalPages}
          onClick={() => goTo(page + 1)}
          className="min-h-[40px] px-3 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
        >
          {tx('Siguiente →', 'Next →')}
        </button>
      </div>

      {/* Vista tablet y escritorio (>= 640px): ventana truncada con elipsis */}
      <div className="hidden sm:flex items-center gap-1.5 flex-wrap justify-end">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => goTo(page - 1)}
          className="h-9 px-3.5 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
        >
          {tx('Anterior', 'Previous')}
        </button>

        {windowItems.map((item, idx) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="w-7 h-9 inline-flex items-center justify-center text-xs text-[#6D7671] select-none"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === page ? 'page' : undefined}
              onClick={() => goTo(item)}
              className={`w-9 h-9 rounded-none text-xs tabular-nums font-semibold transition-colors cursor-pointer ${
                item === page
                  ? 'bg-[#22C55E] text-[#0A0D0C] font-bold'
                  : 'bg-[#0E1311] text-[#A0A8A3] border border-white/[0.12] hover:border-white/[0.25] hover:text-[#ECEAE4]'
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={page >= safeTotalPages}
          onClick={() => goTo(page + 1)}
          className="h-9 px-3.5 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
        >
          {tx('Siguiente', 'Next')}
        </button>
      </div>
    </nav>
  );
}
