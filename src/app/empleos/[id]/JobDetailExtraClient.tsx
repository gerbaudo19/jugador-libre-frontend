'use client';

import React from 'react';
import Link from 'next/link';
import { JobOffer } from '../../../types/job';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition } from '@/i18n/football-taxonomy';

const EXTRA_POSITION_EN: Record<string, string> = {
  'Defensor Central': 'Center-Back (CB)',
  'Volante Central': 'Central Midfielder (CM)',
  'Director Técnico (DT)': 'Head Coach / Manager',
  'Ayudante de Campo': 'Assistant Coach',
  'Analista de Video / Táctico': 'Video & Tactical Analyst',
  'Médico / Nutricionista Deportivo': 'Sports Physician / Nutritionist',
  'Coordinador de Inferiores / Captador': 'Youth Coordinator / Talent Scout',
  'Utilero / Logística Deportiva': 'Kit & Operations Manager',
};

function extractClubNameClient(title?: string, fallbackOrg?: string, isEn = false): string {
  if (title) {
    const match = title.match(/[–-]\s*([A-Za-zÁ-ÿ0-9.\s/]+?)(?:\s*\([^)]*\))?$/);
    if (match && match[1]) {
      const clean = match[1].trim();
      if (clean.length > 2 && !clean.toLowerCase().includes('jugador libre')) {
        return clean;
      }
    }
  }
  if (fallbackOrg && !fallbackOrg.toLowerCase().includes('jugador libre')) {
    return fallbackOrg.trim();
  }
  return isEn ? 'Official Federated Club' : 'Club Oficial AFA / Torneo Regional';
}

export function JobDetailNotFoundClient() {
  const { tx } = useLanguage();

  return (
    <div className="min-h-[75svh] bg-[#0A0D0C] flex items-center justify-center p-6 text-[#ECEAE4]">
      <div className="max-w-md w-full bg-[#121715] border border-white/10 p-8 sm:p-10 space-y-5">
        <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4]">
          {tx('Convocatoria no disponible.', 'Listing unavailable.')}
        </h1>
        <p className="text-sm sm:text-[15px] text-[#A0A8A3] leading-relaxed">
          {tx(
            'La búsqueda ya finalizó, fue retirada por la institución o el enlace es incorrecto.',
            'This trial or job offer has closed, was removed by the club, or the link is invalid.'
          )}
        </p>
        <div className="pt-2">
          <Link href="/empleos" className="jl-btn jl-btn--pitch w-full">
            {tx('Volver a convocatorias', 'Back to trials & offers')}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function JobDetailRelatedClient({ relatedJobs }: { relatedJobs: JobOffer[] }) {
  const { locale, isEn, tx } = useLanguage();

  if (!relatedJobs || relatedJobs.length === 0) return null;

  return (
    <aside className="bg-[#0A0D0C] pb-20">
      <div className="jl-wrap">
        <div className="bg-[#121715] border border-white/[0.09] p-6 sm:p-8 space-y-6 text-[#ECEAE4]">
          <h3 className="jl-display text-xl sm:text-2xl font-bold text-[#ECEAE4]">
            {tx('Otras convocatorias vigentes', 'Other active trials & club offers')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedJobs.map((rel) => {
              const relClub = extractClubNameClient(rel.title, rel.scout?.organizationName, isEn);
              const posLabel = isEn
                ? EXTRA_POSITION_EN[rel.positionSought] || translatePosition(rel.positionSought, locale)
                : rel.positionSought;

              return (
                <Link
                  key={rel.id}
                  href={`/empleos/${rel.id}`}
                  className="block p-5 border border-white/[0.08] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/25 transition-colors group"
                >
                  <p className="text-[13px] text-[#22C55E] font-medium mb-1">{posLabel}</p>
                  <p className="text-base font-semibold text-[#ECEAE4] line-clamp-1">{relClub}</p>
                  <p className="text-[13px] text-[#A0A8A3] mt-1.5">
                    {rel.locationCity}, {rel.locationCountry}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
