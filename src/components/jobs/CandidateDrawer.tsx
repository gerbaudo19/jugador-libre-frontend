'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import {
  translatePosition,
  translateFoot,
  translateApplicationStatus,
} from '@/i18n/football-taxonomy';
import { CompletePlayerProfile } from '../../types/player';
import { ApplicationStatus, APPLICATION_STATUS_CONFIG } from '../../types/application';
import {
  X,
  ExternalLink,
  Play,
  Briefcase,
  MessageCircle,
} from 'lucide-react';
import { ExternalHighlightPlayer } from '../video/ExternalHighlightPlayer';
import { formatDateTimeAR, cleanDisplayCity } from '@/utils/date';
import { AvatarImage } from '../common/AvatarImage';

interface CandidateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: {
    id: string;
    cover_message?: string | null;
    status: ApplicationStatus;
    created_at: string;
    player: CompletePlayerProfile;
  } | null;
  onStatusChange: (applicationId: string, newStatus: ApplicationStatus) => Promise<void>;
  isUpdatingStatus: boolean;
}

export function CandidateDrawer({
  isOpen,
  onClose,
  candidate,
  onStatusChange,
  isUpdatingStatus,
}: CandidateDrawerProps) {
  const { locale, tx } = useLanguage();

  if (!isOpen || !candidate) return null;

  const player = candidate.player;
  const statusConfig = APPLICATION_STATUS_CONFIG[candidate.status] || APPLICATION_STATUS_CONFIG.recibido;
  const statusLoc = translateApplicationStatus(candidate.status, locale);
  const statuses: ApplicationStatus[] = ['recibido', 'revision', 'preseleccionado', 'descartado'];

  const statusColor =
    candidate.status === 'preseleccionado'
      ? 'border-[#22C55E]/40 text-[#22C55E]'
      : candidate.status === 'descartado'
      ? 'border-rose-400/40 text-rose-400'
      : candidate.status === 'revision'
      ? 'border-amber-400/40 text-amber-400'
      : 'border-white/[0.12] text-[#A0A8A3]';

  const whatsappMessage = tx(
    `Hola ${player.first_name} ${player.last_name}, vimos tu postulación en Jugador Libre y nos gustaría coordinar una prueba deportiva.`,
    `Hi ${player.first_name} ${player.last_name}, we reviewed your application on Jugador Libre and would like to coordinate a trial.`
  );

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/80 backdrop-blur-sm flex justify-end animate-in fade-in duration-150"
      data-testid="candidate-drawer-backdrop"
    >
      <div
        className="w-full max-w-2xl bg-[#121715] text-[#ECEAE4] h-[100dvh] flex flex-col border-l border-white/[0.12] rounded-none animate-in slide-in-from-right duration-200"
        data-testid="candidate-drawer-content"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/[0.09] bg-[#0E1311] flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-none bg-[#121715] border border-white/[0.12] overflow-hidden flex-shrink-0 flex items-center justify-center font-bold text-[#ECEAE4] text-xl">
              <AvatarImage
                src={player.avatar_url}
                alt={`${player.first_name} ${player.last_name}`}
                fallback={<span>{(player.first_name?.[0] || 'J').toUpperCase()}</span>}
              />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-none text-[11px] font-mono font-bold border bg-[#121715] ${statusColor}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dotClass}`} />
                  <span>{statusLoc.label}</span>
                </span>
                <span className="text-xs text-[#6D7671] font-mono">
                  {tx('Postulado el', 'Applied on')} {formatDateTimeAR(candidate.created_at, '', locale)}
                </span>
              </div>
              <h2 className="jl-display text-2xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
                {player.first_name} {player.last_name}
              </h2>
              <p className="text-xs text-[#A0A8A3] font-mono mt-0.5 tabular-nums">
                {translatePosition(player.primary_position, locale)} · {player.age} {tx('años', 'yrs')} ·{' '}
                {[cleanDisplayCity(player.current_city), player.current_country].filter(Boolean).join(', ')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-none text-[#6D7671] hover:text-[#ECEAE4] hover:bg-[#161D1A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Embudo de Selección Rápida */}
        <div className="px-6 py-3.5 bg-[#0A0D0C] border-b border-white/[0.09] flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671] font-bold">
            {tx('Estado en embudo:', 'Pipeline stage:')}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {statuses.map((st) => {
              const isSelected = candidate.status === st;
              const locSt = translateApplicationStatus(st, locale);
              return (
                <button
                  key={st}
                  onClick={() => onStatusChange(candidate.id, st)}
                  disabled={isUpdatingStatus || isSelected}
                  data-testid={`btn-status-${st}`}
                  className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors ${
                    isSelected
                      ? 'bg-[#22C55E] text-[#0A0D0C] font-bold'
                      : 'border border-white/[0.12] bg-[#121715] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
                  }`}
                >
                  {locSt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Mensaje de Postulación */}
          {candidate.cover_message && (
            <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.09] text-xs sm:text-sm">
              <span className="font-bold block text-[11px] font-mono uppercase tracking-wider text-[#6D7671] mb-1">
                {tx('Mensaje del jugador', 'Applicant message')}
              </span>
              <p className="italic leading-relaxed text-[#ECEAE4]">&ldquo;{candidate.cover_message}&rdquo;</p>
            </div>
          )}

          {/* Video de jugadas embebido listo para reproducir */}
          {player.featured_video ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] flex items-center gap-1.5 font-bold">
                  <Play className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>{tx('Video destacado de jugadas', 'Featured highlight video')}</span>
                </span>
                <span className="text-xs text-[#6D7671] font-mono truncate max-w-[200px]">
                  {player.featured_video.title}
                </span>
              </div>
              <div className="rounded-none overflow-hidden border border-white/[0.12] bg-black">
                <ExternalHighlightPlayer
                  url={player.featured_video.clean_url}
                  title={player.featured_video.title}
                />
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-none bg-[#0E1311] border border-dashed border-white/[0.09] text-center text-xs text-[#6D7671] font-mono">
              {tx(
                'El jugador no ha vinculado un video destacado aún.',
                'The applicant has not linked a featured highlight video yet.'
              )}
            </div>
          )}

          {/* Ficha Técnica Digital - Parámetros Físicos */}
          <div className="space-y-2.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] font-bold block">
              {tx('Parámetros físicos y biométricos', 'Physical & Biometric Attributes')}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] border border-white/[0.09] bg-[#0E1311] text-xs">
              <div className="p-3.5">
                <span className="text-[#6D7671] block font-mono text-[10px] uppercase">{tx('Edad', 'Age')}</span>
                <strong className="text-[#ECEAE4] text-sm tabular-nums">
                  {player.age} {tx('años', 'yrs')}
                </strong>
              </div>
              <div className="p-3.5">
                <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                  {tx('Pierna hábil', 'Preferred foot')}
                </span>
                <strong className="text-[#ECEAE4] text-sm">
                  {translateFoot(player.preferred_foot, locale)}
                </strong>
              </div>
              <div className="p-3.5">
                <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                  {tx('Estatura', 'Height')}
                </span>
                <strong className="text-[#ECEAE4] text-sm font-mono tabular-nums">{player.height_cm} cm</strong>
              </div>
              <div className="p-3.5">
                <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                  {tx('Peso', 'Weight')}
                </span>
                <strong className="text-[#ECEAE4] text-sm font-mono tabular-nums">{player.weight_kg} kg</strong>
              </div>
            </div>
          </div>

          {/* Posiciones y Pasaporte */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.09] space-y-1">
              <span className="text-[#6D7671] font-mono text-[10px] uppercase block">
                {tx('Posición primaria', 'Primary position')}
              </span>
              <p className="font-bold text-[#ECEAE4] text-sm">
                {translatePosition(player.primary_position, locale)}
              </p>
              {player.secondary_position && (
                <p className="text-[#A0A8A3] font-mono text-xs">
                  {tx('Secundaria:', 'Secondary:')} {translatePosition(player.secondary_position, locale)}
                </p>
              )}
            </div>

            <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.09] space-y-1">
              <span className="text-[#6D7671] font-mono text-[10px] uppercase block">
                {tx('Nacionalidad y residencia', 'Nationality & residence')}
              </span>
              <p className="font-bold text-[#ECEAE4] text-sm">
                {player.nationality} ({player.current_city}, {player.current_country})
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] font-mono text-[#A0A8A3]">
                {player.has_eu_passport && (
                  <span className="text-[#22C55E]">{tx('· Pasaporte comunitario', '· EU passport')}</span>
                )}
                {player.can_relocate && (
                  <span>{tx('· Dispuesto a traslado', '· Open to relocation')}</span>
                )}
              </div>
            </div>
          </div>

          {/* Resumen Biográfico */}
          {player.bio_summary && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] font-bold block">
                {tx('Perfil y características', 'Profile & playing style')}
              </span>
              <p className="text-xs sm:text-sm text-[#A0A8A3] leading-relaxed bg-[#0E1311] p-4 rounded-none border border-white/[0.09]">
                {player.bio_summary}
              </p>
            </div>
          )}

          {/* Trayectoria / Clubes Anteriores */}
          {player.experiences && player.experiences.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] font-bold flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#6D7671]" />
                <span>{tx('Trayectoria y clubes anteriores', 'Career history & previous clubs')}</span>
              </span>
              <div className="divide-y divide-white/[0.08] border border-white/[0.09] bg-[#0E1311]">
                {player.experiences.map((exp) => (
                  <div key={exp.id} className="p-3.5 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="text-[#ECEAE4] text-sm">{exp.club_name}</strong>
                      <span className="font-mono text-[#22C55E] tabular-nums">
                        {exp.start_year} — {exp.is_current ? tx('Presente', 'Present') : exp.end_year || ''}
                      </span>
                    </div>
                    <p className="text-[#A0A8A3] font-mono">{exp.division_category}</p>
                    {exp.achievements_notes && (
                      <p className="text-[#6D7671] italic mt-1">{exp.achievements_notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ver Ficha Pública Completa y Contacto WhatsApp */}
          <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            {player.phone_whatsapp ? (
              <a
                href={`https://wa.me/${player.phone_whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                  whatsappMessage
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="btn-whatsapp-candidate"
                className="px-4 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{tx('Contactar por WhatsApp', 'Contact via WhatsApp')}</span>
              </a>
            ) : (
              <span className="text-xs text-[#6D7671] font-mono">
                {tx('Sin teléfono registrado', 'No phone registered')}
              </span>
            )}

            <Link
              href={`/perfil/${player.id}`}
              target="_blank"
              className="px-4 py-2.5 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{tx('Ver ficha pública completa', 'View full public profile')}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#6D7671]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
