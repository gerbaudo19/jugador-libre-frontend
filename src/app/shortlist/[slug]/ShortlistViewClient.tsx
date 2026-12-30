'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HydratedShortlistPayload } from '../../../lib/api';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateFoot } from '@/i18n/football-taxonomy';
import { AvatarImage } from '../../../components/common/AvatarImage';
import { cleanDisplayCity, formatDateAR } from '@/utils/date';
import {
  Printer,
  Copy,
  Shield,
  Video,
  ExternalLink,
  MapPin,
  Plane,
  Check,
} from 'lucide-react';

export function ShortlistViewClient({ data }: { data: HydratedShortlistPayload }) {
  const { locale, tx } = useLanguage();
  const [copied, setCopied] = useState(false);
  const { shortlist, players } = data;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] print:bg-white print:text-black py-8 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Cabecera Institucional */}
        <header className="bg-[#121715] print:bg-white border border-white/[0.1] print:border-gray-300 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#22C55E] print:text-emerald-700 font-bold">
              <span>Jugador Libre · {tx('Informe Oficial de Scouting', 'Official Scouting Dossier')}</span>
            </div>
            <h1 className="jl-display text-2xl sm:text-4xl font-bold text-[#ECEAE4] print:text-black tracking-[-0.03em]">
              {shortlist.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A0A8A3] print:text-gray-600">
              {shortlist.clubName && (
                <span>
                  {tx('Preparado por:', 'Prepared by:')}{' '}
                  <strong className="text-[#ECEAE4] print:text-black">{shortlist.clubName}</strong>
                </span>
              )}
              <span>
                {tx('Fecha:', 'Date:')} {formatDateAR(shortlist.createdAt)}
              </span>
              <span>
                {players.length} {players.length === 1 ? tx('perfil', 'profile') : tx('perfiles', 'profiles')}
              </span>
            </div>

            {shortlist.notes && (
              <p className="mt-3 p-3 bg-[#0E1311] print:bg-gray-100 border border-white/[0.08] print:border-gray-300 text-xs sm:text-sm text-[#ECEAE4] print:text-gray-800 leading-relaxed">
                {shortlist.notes}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              data-testid="btn-shortlist-copy"
              className="px-4 py-2.5 bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.14] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? tx('Enlace copiado', 'Link copied') : tx('Copiar enlace', 'Copy link')}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              data-testid="btn-shortlist-print"
              className="px-4 py-2.5 bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{tx('Descargar PDF / Imprimir', 'Export PDF / Print')}</span>
            </button>
          </div>
        </header>

        {/* Tabla Comparativa Rápida para Comisión Directiva */}
        {players.length > 0 && (
          <div
            role="region"
            tabIndex={0}
            aria-label={tx('Tabla comparativa de candidatos', 'Candidate comparison table')}
            className="jl-table-cq bg-[#121715] print:bg-white border border-white/[0.09] print:border-gray-300 overflow-x-auto"
          >
            <table className="jl-responsive-table w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] print:border-gray-300 bg-[#0E1311] print:bg-gray-100 text-[10px] font-mono uppercase text-[#A0A8A3] print:text-gray-700">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">{tx('Futbolista / Profesional', 'Player / Staff')}</th>
                  <th className="py-3 px-4">{tx('Puesto', 'Position')}</th>
                  <th className="py-3 px-4">{tx('Edad', 'Age')}</th>
                  <th className="py-3 px-4">{tx('Físico / Pie', 'Biometrics / Foot')}</th>
                  <th className="py-3 px-4">{tx('Ubicación', 'Location')}</th>
                  <th className="py-3 px-4">{tx('Pasaporte / Viaja', 'Passport / Travel')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] print:divide-gray-200">
                {players.map((p, idx) => (
                  <tr key={p.id}>
                    <td data-label="#" className="py-3 px-4 font-mono text-[#A0A8A3] print:text-gray-600">
                      {idx + 1}
                    </td>
                    <td
                      data-label={tx('Perfil', 'Profile')}
                      className="py-3 px-4 font-bold text-[#ECEAE4] print:text-black"
                    >
                      {p.first_name} {p.last_name}
                    </td>
                    <td
                      data-label={tx('Puesto', 'Position')}
                      className="py-3 px-4 text-[#ECEAE4] print:text-gray-800"
                    >
                      {translatePosition(p.primary_position, locale)}
                    </td>
                    <td data-label={tx('Edad', 'Age')} className="py-3 px-4 tabular-nums">
                      {p.age}
                    </td>
                    <td
                      data-label={tx('Físico / Pie', 'Biometrics')}
                      className="py-3 px-4 tabular-nums"
                    >
                      {p.staff_department
                        ? p.licenses_credentials || 'Staff'
                        : `${p.height_cm} cm · ${p.weight_kg} kg · ${translateFoot(p.preferred_foot, locale)}`}
                    </td>
                    <td data-label={tx('Ubicación', 'Location')} className="py-3 px-4">
                      {[cleanDisplayCity(p.current_city), p.current_country].filter(Boolean).join(', ')}
                    </td>
                    <td data-label={tx('Elegibilidad', 'Eligibility')} className="py-3 px-4">
                      {[
                        p.has_eu_passport ? tx('Pasaporte UE', 'EU Passport') : '',
                        p.can_relocate ? tx('Viaja', 'Relocates') : '',
                      ]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Fichas Individuales Detalladas */}
        <section className="space-y-4">
          {players.map((p, idx) => (
            <article
              key={p.id}
              className="bg-[#121715] print:bg-white border border-white/[0.09] print:border-gray-300 p-6 space-y-4 break-inside-avoid"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-[#0E1311] print:bg-gray-100 border border-white/[0.14] print:border-gray-300 overflow-hidden flex items-center justify-center font-bold text-lg shrink-0">
                    <AvatarImage
                      src={p.avatar_url}
                      alt={`${p.first_name} ${p.last_name}`}
                      fallback={<span>{(p.first_name?.[0] || 'J').toUpperCase()}</span>}
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-[#22C55E] print:text-emerald-700 font-bold">
                        #{idx + 1}
                      </span>
                      <h2 className="jl-display text-xl font-bold text-[#ECEAE4] print:text-black">
                        {p.first_name} {p.last_name}
                      </h2>
                      {p.has_eu_passport && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0E1311] print:bg-gray-100 border border-white/[0.14] print:border-gray-300 text-[11px]">
                          <Shield className="w-3 h-3" /> {tx('UE', 'EU')}
                        </span>
                      )}
                      {p.can_relocate && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0E1311] print:bg-gray-100 border border-white/[0.14] print:border-gray-300 text-[11px]">
                          <Plane className="w-3 h-3" /> {tx('Viaja', 'Relocates')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#A0A8A3] print:text-gray-700 mt-0.5">
                      <strong className="text-[#ECEAE4] print:text-black">
                        {translatePosition(p.primary_position, locale)}
                      </strong>{' '}
                      · {p.age} {tx('años', 'yrs')}
                      {!p.staff_department &&
                        ` · ${p.height_cm} cm · ${p.weight_kg} kg · ${translateFoot(p.preferred_foot, locale)}`}
                    </p>
                    <p className="text-xs text-[#A0A8A3] print:text-gray-600 inline-flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {[cleanDisplayCity(p.current_city), p.current_state, p.current_country]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/perfil/${p.id}`}
                  target="_blank"
                  className="px-4 py-2 bg-[#0E1311] print:hidden hover:bg-[#22C55E] border border-white/[0.14] hover:border-[#22C55E] text-[#ECEAE4] hover:text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto transition-colors"
                >
                  <span>{tx('Abrir ficha completa', 'Open full profile')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {p.bio_summary && (
                <p className="text-xs sm:text-sm text-[#A0A8A3] print:text-gray-800 leading-relaxed">
                  {p.bio_summary}
                </p>
              )}

              {p.experiences && p.experiences.length > 0 && (
                <div className="text-xs text-[#ECEAE4] print:text-gray-800">
                  <strong className="text-[#A0A8A3] print:text-gray-600">
                    {tx('Trayectoria:', 'Career history:')}{' '}
                  </strong>
                  {p.experiences
                    .slice(0, 4)
                    .map(
                      (exp) =>
                        `${exp.club_name} (${exp.division_category}, ${exp.start_year}–${
                          exp.is_current ? tx('Actual', 'Present') : exp.end_year || ''
                        })`
                    )
                    .join(' · ')}
                </div>
              )}

              {p.videos && p.videos.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.06] print:border-gray-200">
                  <span className="text-xs text-[#A0A8A3] print:text-gray-600 inline-flex items-center gap-1">
                    <Video className="w-3.5 h-3.5 text-[#22C55E] print:text-emerald-700" />
                    {tx('Videos:', 'Videos:')}
                  </span>
                  {p.videos.slice(0, 3).map((vid) => (
                    <a
                      key={vid.id}
                      href={vid.clean_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#22C55E] print:text-emerald-700 hover:underline break-all"
                    >
                      {vid.title || vid.clean_url}
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </section>

        <footer className="pt-6 border-t border-white/[0.08] print:border-gray-300 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A0A8A3] print:text-gray-600">
          <span>
            {tx(
              'Generado en Jugador Libre (https://jugadorlibre.com) — Plataforma gratuita de scouting.',
              'Generated on Jugador Libre (https://jugadorlibre.com) — Free football scouting platform.'
            )}
          </span>
          <Link href="/para-clubes" className="text-[#22C55E] hover:underline print:hidden">
            {tx('Registrar mi Club o Agencia gratis →', 'Register Club or Agency Free →')}
          </Link>
        </footer>
      </div>
    </div>
  );
}
