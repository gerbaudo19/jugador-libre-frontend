'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

export default function GlobalErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { tx } = useLanguage();

  useEffect(() => {
    // Error boundary registrado
  }, [error]);

  return (
    <div className="min-h-[75vh] bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-[#121715] border border-white/10 rounded-none p-8 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <span className="text-xs font-mono uppercase tracking-[0.14em] text-amber-400">
            {tx('Incidencia técnica', 'Technical issue')}
          </span>
          <AlertTriangle className="w-5 h-5 text-amber-400" />
        </div>

        <div className="space-y-3">
          <h2 className="jl-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
            {tx(
              'Ocurrió un inconveniente al cargar esta vista',
              'Something went wrong while loading this view'
            )}
          </h2>
          <p className="text-[15px] text-[#9AA39E] leading-relaxed">
            {error?.message ||
              tx(
                'No pudimos completar la solicitud en este momento. Puedes reintentar o volver al inicio.',
                'We could not complete the request right now. Please try again or return to the homepage.'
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
            href="/"
            className="flex-1 py-3 px-4 rounded-none border border-white/15 bg-[#0A0D0C] hover:border-white/35 text-[#ECEAE4] font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>{tx('Ir al inicio', 'Go home')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
