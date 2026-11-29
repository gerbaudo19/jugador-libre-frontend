'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { ArrowLeft, Compass, Briefcase, Users } from 'lucide-react';

export default function NotFound() {
  const { tx } = useLanguage();

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#0A0D0C] text-[#ECEAE4]">
      <div className="max-w-md w-full bg-[#121715] border border-white/10 rounded-none p-8 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#22C55E]">
            {tx('Error 404 • Página no encontrada', 'Error 404 • Page not found')}
          </span>
          <Compass className="w-5 h-5 text-[#9AA39E]" />
        </div>

        <div className="space-y-3">
          <h1 className="jl-display text-3xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
            {tx('La jugada no prosperó', 'Play went out of bounds')}
          </h1>
          <p className="text-[15px] text-[#9AA39E] leading-relaxed">
            {tx(
              'La página o convocatoria que estás buscando puede haber finalizado, cambiado de enlace o no encontrarse disponible.',
              'The page or trial listing you are looking for may have closed, moved to a different link, or is no longer available.'
            )}
          </p>
        </div>

        <div className="pt-2 flex flex-col gap-3">
          <Link
            href="/empleos"
            className="jl-btn jl-btn--pitch w-full py-3.5 px-4 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Briefcase className="w-4 h-4" />
            <span>{tx('Ver convocatorias activas', 'Browse active trials')}</span>
          </Link>

          <Link
            href="/jugadores"
            className="w-full py-3 px-4 rounded-none border border-white/15 bg-[#0A0D0C] hover:border-white/35 text-[#ECEAE4] font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Users className="w-4 h-4 text-[#22C55E]" />
            <span>{tx('Explorar futbolistas libres', 'Explore free-agent players')}</span>
          </Link>

          <div className="pt-3 border-t border-white/10 text-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 text-xs text-[#9AA39E] hover:text-[#ECEAE4] transition-colors font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tx('Volver a la portada principal', 'Back to homepage')}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
