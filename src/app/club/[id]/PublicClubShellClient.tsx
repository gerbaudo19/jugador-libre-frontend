'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, AlertTriangle } from 'lucide-react';
import { ScoutLetterheadCard } from '../../../components/scout/ScoutLetterheadCard';
import { ScoutProfile } from '../../../types/scout';
import { useLanguage } from '@/context/LanguageContext';

interface PublicClubShellClientProps {
  profile: ScoutProfile | null;
}

export function PublicClubShellClient({ profile }: PublicClubShellClientProps) {
  const { tx } = useLanguage();

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#121715] border border-white/[0.09] rounded-none p-8 text-[#ECEAE4] text-center">
          <div className="w-12 h-12 rounded-none bg-[#0E1311] text-amber-400 border border-white/[0.12] flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h1 className="jl-display font-display text-2xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Institución no encontrada', 'Organization not found')}
          </h1>
          <p className="text-xs sm:text-sm text-[#A0A8A3] mt-2 mb-6 leading-relaxed">
            {tx(
              'El perfil del club, agente o entidad solicitada no existe o aún no ha completado su verificación institucional.',
              'The requested club, agent, or sports entity profile does not exist or has not completed institutional verification yet.'
            )}
          </p>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.28] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tx('Volver al inicio', 'Back to home')}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] selection:bg-[#22C55E] selection:text-[#0A0D0C] py-10">
      <div className="jl-wrap max-w-5xl mx-auto px-4 sm:px-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-[#A0A8A3] hover:text-[#ECEAE4] font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tx('Volver a Jugador Libre', 'Back to Jugador Libre')}</span>
          </Link>
        </div>

        <ScoutLetterheadCard profile={profile} isOwner={false} />

        <div className="rounded-none border border-white/[0.09] bg-[#121715] p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-none bg-[#0E1311] border border-white/[0.12] flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#22C55E]" />
          </div>
          <div className="space-y-1">
            <h3 className="jl-display font-display text-sm font-bold text-[#ECEAE4]">
              {tx('Aviso de transparencia deportiva', 'Sporting transparency notice')}
            </h3>
            <p className="text-xs sm:text-[13px] text-[#A0A8A3] leading-relaxed">
              {tx(
                'En Jugador Libre todas las convocatorias y contactos emitidos por esta institución quedan respaldados bajo este membrete oficial. No se permiten cobros ni intermediaciones opacas. Los enlaces externos conducen a los portales oficiales de la entidad para verificación directa.',
                'On Jugador Libre, all trials and direct contacts issued by this organization are backed under this official letterhead. Fees for open trials and opaque middlemen are strictly prohibited. External links point directly to the entity’s official channels for verification.'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
