'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { AlertTriangle, Briefcase, RefreshCw } from 'lucide-react';

export default function JobDetailErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { tx } = useLanguage();

  return (
    <div className="min-h-[75vh] bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-[#121715] border border-white/10 rounded-none p-8 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <span className="text-xs font-mono uppercase tracking-[0.14em] text-amber-400">
            {tx('Convocatoria deportiva', 'Trial & vacancy listing')}
          </span>
          <AlertTriangle className="w-5 h-5 text-amber-400" />
        </div>

        <div className="space-y-3">
          <h2 className="jl-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
            {tx(
              'No se pudo cargar el detalle de la convocatoria',
              'Could not load trial listing details'
            )}
          </h2>
          <p className="text-[15px] text-[#9AA39E] leading-relaxed">
            {error?.message ||
              tx(
                'La oferta deportiva solicitada no pudo recuperarse. Intenta nuevamente.',
                'The requested sports listing could not be retrieved. Please try again.'
              )}
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="jl-btn jl-btn--pitch flex-1 py-3 px-4 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-xs transition-colors inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{tx('Reintentar', 'Retry')}</span>
          </button>
          <Link
            href="/empleos"
            className="flex-1 py-3 px-4 rounded-none border border-white/15 bg-[#0A0D0C] hover:border-white/35 text-[#ECEAE4] font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Briefcase className="w-4 h-4" />
            <span>{tx('Volver a empleos', 'Back to trials')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
