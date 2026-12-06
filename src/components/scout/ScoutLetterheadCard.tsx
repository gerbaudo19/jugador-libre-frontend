'use client';
import { getAvatarUrl } from '@/utils/avatar';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Phone, ShieldCheck, Camera, ExternalLink, Check, Building2 } from 'lucide-react';
import { ScoutProfile, SCOUT_TYPE_CONFIG } from '../../types/scout';
import { AvatarUploadModal } from '../layout/AvatarUploadModal';
import { AvatarImage } from '../common/AvatarImage';
import { useLanguage } from '@/context/LanguageContext';
import { translateScoutType } from '@/i18n/football-taxonomy';
import { sanitizeIsoDatesInText } from '@/utils/date';

interface ScoutLetterheadCardProps {
  profile: ScoutProfile;
  isOwner?: boolean;
  onProfileUpdated?: (updated: ScoutProfile) => void;
}

export function ScoutLetterheadCard({
  profile,
  isOwner = false,
  onProfileUpdated,
}: ScoutLetterheadCardProps) {
  const { locale, isEn, tx } = useLanguage();
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const config = SCOUT_TYPE_CONFIG[profile.scoutType] || SCOUT_TYPE_CONFIG.club;
  const scoutTypeLabel = isEn ? translateScoutType(profile.scoutType, locale).label : config.label;
  const initial = profile.organizationName ? profile.organizationName.charAt(0).toUpperCase() : 'C';
  const isVerified = Boolean(profile.isVerified);

  return (
    <div className="relative overflow-hidden rounded-none border border-white/[0.09] bg-[#121715] text-[#ECEAE4] p-6 sm:p-8">
      {/* Header bar: Badge & Verified Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.09] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none text-xs font-medium border border-white/[0.12] bg-[#0E1311] text-[#ECEAE4]">
            <Building2 className="w-3.5 h-3.5 text-[#A0A8A3]" />
            <span>{scoutTypeLabel}</span>
          </span>

          {isVerified && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none text-xs font-semibold bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30">
              <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>{tx('Club / Institución Verificada', 'Verified Club / Organization')}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isOwner && (
            <button
              type="button"
              onClick={() => setIsAvatarModalOpen(true)}
              className="px-3.5 py-1.5 rounded-none bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.14] hover:border-white/[0.25] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
              title={tx('Cambiar escudo o foto', 'Change crest or photo')}
            >
              <Camera className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Cambiar escudo', 'Change crest')}</span>
            </button>
          )}

          {isOwner && (
            <Link
              href="/wizard/perfil-institucional"
              className="px-3.5 py-1.5 rounded-none bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.14] hover:border-white/[0.25] text-[#ECEAE4] font-semibold text-xs transition-colors"
            >
              {tx('Editar perfil', 'Edit profile')}
            </Link>
          )}
        </div>
      </div>

      {/* Main Letterhead Body */}
      <div className="mt-6 flex flex-col md:flex-row items-start md:items-center gap-6">
        {/* Monogram Crest or Official Logo */}
        {isOwner ? (
          <button
            type="button"
            onClick={() => setIsAvatarModalOpen(true)}
            className="relative flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-none bg-[#0E1311] border border-white/[0.14] hover:border-white/[0.3] flex items-center justify-center overflow-hidden group cursor-pointer focus:outline-none transition-colors"
            title={tx(
              'Toca para cambiar foto o escudo institucional',
              'Click to change club crest or photo'
            )}
          >
            <AvatarImage
              src={profile.avatar_url}
              alt={profile.organizationName}
              variant="club"
              fallback={
                <span className="jl-display font-display text-3xl sm:text-4xl font-bold text-[#ECEAE4]">
                  {initial}
                </span>
              }
            />
            <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[#ECEAE4]">
              <Camera className="w-5 h-5 mb-1" />
              <span className="text-xs font-semibold">{tx('Cambiar', 'Change')}</span>
            </div>
            {isVerified && (
              <div
                className="absolute bottom-0 right-0 w-6 h-6 rounded-none bg-[#22C55E] text-[#0A0D0C] flex items-center justify-center"
                title={tx('Institución verificada', 'Verified organization')}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            )}
          </button>
        ) : (
          <div className="relative flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-none bg-[#0E1311] border border-white/[0.14] flex items-center justify-center overflow-hidden">
            <AvatarImage
              src={profile.avatar_url}
              alt={profile.organizationName}
              variant="club"
              fallback={
                <span className="jl-display font-display text-3xl sm:text-4xl font-bold text-[#ECEAE4]">
                  {initial}
                </span>
              }
            />
            {isVerified && (
              <div
                className="absolute bottom-0 right-0 w-6 h-6 rounded-none bg-[#22C55E] text-[#0A0D0C] flex items-center justify-center"
                title={tx('Institución verificada', 'Verified organization')}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            )}
          </div>
        )}

        {/* Name, Division & Location */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="jl-display font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-[1.06] text-[#ECEAE4] truncate">
              {profile.organizationName}
            </h1>
          </div>

          {profile.competitionCategory && (
            <p className="mt-1.5 text-sm font-medium text-[#A0A8A3]">
              {profile.competitionCategory}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-y-1.5 gap-x-5 text-xs sm:text-[13px] text-[#A0A8A3]">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span className="text-[#ECEAE4] font-medium">
                {profile.city}, {profile.country}
              </span>
            </span>

            {profile.contactPhone && (
              <span className="flex items-center gap-1.5 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#A0A8A3]" />
                <span className="text-[#ECEAE4] font-medium">{profile.contactPhone}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bio / Institutional Summary */}
      {profile.bioSummary && (
        <div className="mt-6 pt-5 border-t border-white/[0.09]">
          <h2 className="text-xs font-medium text-[#A0A8A3]">
            {tx('Resumen institucional y scouting', 'Institutional & scouting overview')}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#ECEAE4]/90 whitespace-pre-line">
            {sanitizeIsoDatesInText(profile.bioSummary, locale)}
          </p>
        </div>
      )}

      {/* Verification footer & Public Link */}
      <div className="mt-6 pt-5 border-t border-white/[0.09] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs">
          {isVerified ? (
            <>
              <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
              <span className="font-medium text-[#ECEAE4]">
                {tx(
                  'Identidad institucional y membrete oficial verificado',
                  'Verified club identity & official letterhead'
                )}
              </span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-[#A0A8A3]/60" />
              <span className="font-medium text-[#A0A8A3]">
                {tx('Perfil de captación deportiva', 'Football scouting profile')}
              </span>
            </>
          )}
        </div>

        {profile.websiteOrSocial && (
          <a
            href={profile.websiteOrSocial}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-none border border-white/[0.16] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.3] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-2 transition-colors"
          >
            <span>{tx('Ver sitio web oficial', 'Visit official website')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Modal de Carga de Foto / Escudo */}
      {isOwner && (
        <AvatarUploadModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
        />
      )}
    </div>
  );
}
