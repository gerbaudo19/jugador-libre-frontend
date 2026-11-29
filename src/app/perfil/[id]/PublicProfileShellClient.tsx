'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { DigitalCvCard } from '../../../components/cv/DigitalCvCard';
import { StaffCvCard } from '../../../components/cv/StaffCvCard';
import { CompletePlayerProfile } from '../../../types/player';
import { useLanguage } from '@/context/LanguageContext';

interface PublicProfileShellClientProps {
  profile: CompletePlayerProfile | null;
  isStaff: boolean;
}

export function PublicProfileShellClient({ profile, isStaff }: PublicProfileShellClientProps) {
  const { tx } = useLanguage();

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#121715] border border-white/[0.09] rounded-none p-8 text-center">
          <div className="w-12 h-12 rounded-none bg-[#0E1311] border border-white/[0.12] text-amber-400 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h1 className="jl-display font-display text-2xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Perfil no encontrado', 'Profile not found')}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#A0A8A3] leading-relaxed">
            {tx(
              'El enlace no corresponde a un perfil registrado o el usuario ha configurado su cuenta como privada.',
              'This link does not match a registered profile or the user has set their account to private.'
            )}
          </p>
          <Link
            href="/"
            className="mt-6 px-5 py-2.5 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.28] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-2 transition-colors"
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
        <div className="pb-4 border-b border-white/[0.08]">
          <Link
            href={isStaff ? '/profesionales' : '/jugadores'}
            className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-[#A0A8A3] hover:text-[#ECEAE4] font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {isStaff
                ? tx('Volver al directorio de cuerpo técnico', 'Back to coaching staff directory')
                : tx('Volver al directorio deportivo', 'Back to player directory')}
            </span>
          </Link>
        </div>

        {isStaff ? <StaffCvCard staff={profile} /> : <DigitalCvCard player={profile} />}
      </div>
    </div>
  );
}
