'use client';

import React from 'react';
import Link from 'next/link';
import {
  JobOffer,
  COMPENSATION_CONFIG,
  STATUS_CONFIG,
  OFFER_TYPE_CONFIG,
  resolveClientOfferType,
} from '../../types/job';
import { sanitizeIsoDatesInText } from '@/utils/date';
import { useLanguage } from '@/context/LanguageContext';
import { AvatarImage } from '../common/AvatarImage';
import {
  translatePosition,
  translateCompensation,
  translateOfferType,
  translateJobStatus,
  translateStaffDepartment,
} from '@/i18n/football-taxonomy';
import {
  MapPin,
  Calendar,
  ArrowRight,
  Share2,
  Shield,
  Trophy,
  ClipboardList,
  Briefcase,
  Image as ImageIcon,
  Star,
} from 'lucide-react';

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

const EXTRA_COMP_EN: Record<string, string> = {
  sueldo: 'Contract / Salary',
  hospedaje: 'Housing / Club Residence',
  viaticos: 'Travel & Expenses Covered',
  amateur: 'Amateur / Sporting Only',
};

interface JobCardProps {
  job: JobOffer;
  onShare?: (job: JobOffer) => void;
  showActions?: boolean;
}

function ClubAvatarImage({ src, alt }: { src?: string | null; alt: string; initial?: string }) {
  return <AvatarImage src={src} alt={alt} variant="club" />;
}

export function JobCard({ job, onShare, showActions = true }: JobCardProps) {
  const { locale, isEn, tx } = useLanguage();
  const compConfig = COMPENSATION_CONFIG[job.compensationType] || COMPENSATION_CONFIG.amateur;
  const statusConfig = STATUS_CONFIG[job.status] || STATUS_CONFIG.active;
  const resolvedOfferType = resolveClientOfferType(job);
  const offerTypeConfig = OFFER_TYPE_CONFIG[resolvedOfferType];
  const orgName = job.scout?.organizationName || tx('Club Oficial', 'Official Club');
  const orgInitial = orgName.charAt(0).toUpperCase();
  const avatarSrc = job.scout?.avatar_url || (job.scout as any)?.avatarUrl;

  const rawCleanPosition = job.positionSought?.toLowerCase().includes('todas las posiciones')
    ? 'Todas las posiciones'
    : job.positionSought;

  const cleanPosition = isEn
    ? EXTRA_POSITION_EN[rawCleanPosition] || translatePosition(rawCleanPosition, locale)
    : rawCleanPosition;

  const compLabel = isEn
    ? translateCompensation(job.compensationType, locale)?.label ||
      EXTRA_COMP_EN[job.compensationType] ||
      compConfig.label
    : compConfig.label;

  const isJobFeatured = Boolean(job.isFeatured && job.status === 'active');

  return (
    <div
      data-testid={isJobFeatured ? 'job-card-featured' : undefined}
      className={`jl-card-cq group relative flex flex-col justify-between overflow-hidden rounded-none border p-4 sm:p-6 hover:bg-[#161D1A] text-[#ECEAE4] transition-colors ${
        isJobFeatured
          ? 'border-[#22C55E]/55 bg-[#131B17] hover:border-[#22C55E]'
          : 'border-white/[0.09] bg-[#121715] hover:border-white/[0.22]'
      }`}
    >
      <div>
        {/* Cabecera limpia: Emisor + 1 solo badge de modalidad */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-none bg-[#0E1311] border border-white/[0.12] overflow-hidden flex items-center justify-center jl-display font-display font-bold text-[#ECEAE4] text-base flex-shrink-0">
              <ClubAvatarImage
                src={avatarSrc}
                alt={orgName}
                initial={orgInitial}
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm text-[#ECEAE4] truncate">{orgName}</span>
                {job.scout?.isVerified && (
                  <span title={tx('Club Verificado', 'Verified Club')} className="inline-flex flex-shrink-0">
                    <Shield className="w-3.5 h-3.5 text-[#22C55E]" />
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#A0A8A3] truncate mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#A0A8A3] flex-shrink-0" />
                <span className="truncate">
                  {job.locationCity}, {job.locationCountry}
                </span>
              </div>
            </div>
          </div>

          {/* Un único badge compacto a la derecha para no comprimir el nombre */}
          {job.status !== 'active' ? (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-xs font-medium border flex-shrink-0 ${
                job.status === 'paused'
                  ? 'bg-[#0E1311] text-amber-300 border-amber-500/30'
                  : 'bg-[#0E1311] text-rose-300 border-rose-500/30'
              }`}
            >
              <span>{isEn ? translateJobStatus(job.status, locale) : statusConfig.label}</span>
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-xs font-semibold border border-white/[0.14] bg-[#0E1311] text-[#ECEAE4] flex-shrink-0"
              data-testid={`badge-offer-type-${resolvedOfferType}`}
            >
              {resolvedOfferType === 'prueba' ? (
                <ClipboardList className="w-3.5 h-3.5 text-[#22C55E]" />
              ) : (
                <Briefcase className="w-3.5 h-3.5 text-[#A0A8A3]" />
              )}
              <span>{isEn ? translateOfferType(resolvedOfferType, locale, true) : offerTypeConfig.shortLabel}</span>
            </span>
          )}
        </div>

        {/* Título principal */}
        <div className="mt-4">
          <Link href={`/empleos/${job.id}`} className="group/title block">
            <h3 className="jl-display font-display text-lg font-bold tracking-[-0.03em] leading-[1.15] text-[#ECEAE4] group-hover/title:text-white line-clamp-2 transition-colors">
              {sanitizeIsoDatesInText(job.title, locale)}
            </h3>
          </Link>
        </div>

        {/* Datos clave (solo lo importante: Posición, Edad y Condición) */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {isJobFeatured && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-none text-xs font-bold bg-[#22C55E] text-[#0A0D0C]"
              data-testid="badge-featured-job"
            >
              <Star className="w-3 h-3 fill-current" />
              <span>{tx('Destacado', 'Featured')}</span>
            </span>
          )}
          {job.targetGender === 'femenino' && (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-xs font-semibold bg-[#22C55E]/15 text-[#4ADE80] border border-[#22C55E]/35"
              data-testid="badge-womens-football"
            >
              <span>{tx('Fútbol Femenino', 'Women’s Football')}</span>
            </span>
          )}
          {job.flyerImageUrl && (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-xs font-medium bg-[#0E1311] text-[#ECEAE4] border border-white/[0.14]"
              title={tx('Afiche Oficial Disponible', 'Official Flyer Available')}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#22C55E] flex-shrink-0" />
              <span>{tx('Afiche', 'Flyer')}</span>
            </span>
          )}
          {job.staffDepartment && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-xs font-medium bg-[#0E1311] text-[#ECEAE4] border border-white/[0.14]">
              <span>
                {isEn ? translateStaffDepartment(job.staffDepartment, locale).shortName : job.staffDepartment}
              </span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-xs font-medium bg-[#0E1311] text-[#ECEAE4] border border-white/[0.09]">
            <Trophy className="w-3.5 h-3.5 text-[#A0A8A3] flex-shrink-0" />
            <span>{cleanPosition}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-xs font-medium text-[#A0A8A3] bg-[#0E1311] border border-white/[0.09] tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-[#A0A8A3] flex-shrink-0" />
            <span>{tx(`${job.minAge} a ${job.maxAge} años`, `${job.minAge}–${job.maxAge} yrs`)}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-xs font-medium bg-[#0E1311] text-[#A0A8A3] border border-white/[0.09]">
            <span>{compLabel}</span>
          </span>
        </div>
      </div>

      {/* Acciones directas */}
      {showActions && (
        <div className="mt-5 pt-4 border-t border-white/[0.09] flex items-center justify-between gap-2">
          <Link
            href={`/empleos/${job.id}`}
            className="px-4 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs sm:text-[13px] transition-colors flex-1 flex items-center justify-center gap-2"
          >
            <span>
              {resolvedOfferType === 'staff'
                ? tx('Ver vacante staff', 'View staff vacancy')
                : resolvedOfferType === 'oferta_club'
                ? tx('Ver oferta', 'View club offer')
                : tx('Ver convocatoria', 'View open trial')}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          {onShare && (
            <button
              type="button"
              onClick={() => onShare(job)}
              className="p-2.5 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] text-xs font-semibold transition-colors flex items-center justify-center"
              title={tx('Compartir en Redes', 'Share on social media')}
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
