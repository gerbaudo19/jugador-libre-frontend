'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Share2,
  Sparkles,
  Shield,
  CheckCircle,
  Trophy,
  Flag,
  X,
  ClipboardList,
  Briefcase,
  ExternalLink,
  FileText,
  MessageCircle,
  Image as ImageIcon,
  ZoomIn,
} from 'lucide-react';
import {
  JobOffer,
  COMPENSATION_CONFIG,
  STATUS_CONFIG,
  OFFER_TYPE_CONFIG,
  resolveClientOfferType,
} from '../../../types/job';
import { ScoutLetterheadCard } from '../../../components/scout/ScoutLetterheadCard';
import { JobShareModal } from '../../../components/jobs/JobShareModal';
import { ApplyModal } from '../../../components/jobs/ApplyModal';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  translatePosition,
  translateFoot,
  translateCompensation,
  translateOfferType,
  translateJobStatus,
} from '@/i18n/football-taxonomy';
import { applicationApi, playerApi, adminApi } from '../../../lib/api';
import { CompletePlayerProfile } from '../../../types/player';
import { formatDateLongAR, formatDateTimeAR, sanitizeIsoDatesInText } from '@/utils/date';
import { AdSlot } from '@/components/ads/AdSlot';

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

interface JobDetailClientViewProps {
  job: JobOffer;
}

export function JobDetailClientView({ job }: JobDetailClientViewProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { locale, isEn, tx } = useLanguage();

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [isReporting, setIsReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  const [playerProfile, setPlayerProfile] = useState<CompletePlayerProfile | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [appliedRawDate, setAppliedRawDate] = useState<string | Date | null>(null);
  const [checkingApp, setCheckingApp] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [appliedJustNow, setAppliedJustNow] = useState(false);

  const clientOfferType = resolveClientOfferType(job);
  const isStaffOpportunity = clientOfferType === 'staff';
  const isStaffUser = user?.role === 'staff' || !!playerProfile?.staff_department;
  const isPlayerUser = user?.role === 'player' && !playerProfile?.staff_department;

  useEffect(() => {
    if (isAuthenticated && (user?.role === 'player' || user?.role === 'staff')) {
      setCheckingApp(true);
      Promise.all([
        applicationApi.checkStatus(job.id),
        playerApi.getMyProfile(),
      ])
        .then(([checkRes, profRes]) => {
          if (checkRes.data?.hasApplied) {
            setHasApplied(true);
            if (checkRes.data.application?.created_at) {
              setAppliedRawDate(checkRes.data.application.created_at);
            }
          }
          if (profRes.data) {
            setPlayerProfile(profRes.data);
          }
        })
        .catch((err) => {
          console.error('Error al chequear estado de postulación:', err);
        })
        .finally(() => {
          setCheckingApp(false);
        });
    }
  }, [isAuthenticated, user, job.id]);

  const handleConfirmApply = async (coverMessage?: string) => {
    setIsApplying(true);
    try {
      const res = await applicationApi.apply({
        jobOfferId: job.id,
        coverMessage,
      });
      if (res.success) {
        setHasApplied(true);
        setAppliedRawDate(new Date());
        setAppliedJustNow(true);
      }
    } finally {
      setIsApplying(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportReason.trim().length < 5) return;
    setIsReporting(true);
    try {
      const res = await adminApi.reportJobOffer(job.id, reportReason.trim());
      if (res.success) {
        setReportSuccess(
          res.message ||
            tx(
              'Reporte enviado al equipo de moderación.',
              'Report submitted to the moderation team.'
            )
        );
        setReportReason('');
      }
    } catch (err: any) {
      alert(err.message || tx('No se pudo enviar el reporte.', 'Could not submit the report.'));
    } finally {
      setIsReporting(false);
    }
  };

  const compConfig = COMPENSATION_CONFIG[job.compensationType] || COMPENSATION_CONFIG.amateur;
  const statusConfig = STATUS_CONFIG[job.status] || STATUS_CONFIG.active;
  const resolvedOfferType = resolveClientOfferType(job);
  const offerTypeConfig = OFFER_TYPE_CONFIG[resolvedOfferType];
  const isActive = job.status === 'active';

  const appliedDate = appliedRawDate ? formatDateTimeAR(appliedRawDate, '', locale) : null;
  const playerProfileUrl = playerProfile?.id
    ? `https://jugadorlibre.com/perfil/${playerProfile.id}`
    : null;
  const whatsappDirectHref = job.contactWhatsapp
    ? `https://wa.me/${job.contactWhatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
        playerProfileUrl
          ? tx(
              `Hola, vi la convocatoria "${job.title}" en Jugador Libre y les comparto mi Ficha Técnica oficial con video y QR: ${playerProfileUrl}`,
              `Hello, I saw "${job.title}" on Jugador Libre and would like to share my official Player Profile (with video & QR): ${playerProfileUrl}`
            )
          : tx(
              `Hola, vi la convocatoria para "${job.title}" en Jugador Libre y me interesa enviar mi Ficha Técnica.`,
              `Hello, I saw the "${job.title}" listing on Jugador Libre and would like to share my Player Profile.`
            )
      )}`
    : null;
  const emailDirectHref = job.contactEmail
    ? `mailto:${job.contactEmail}?subject=${encodeURIComponent(
        tx(
          `Convocatoria: ${job.title} - Ficha Jugador Libre`,
          `Application: ${job.title} - Jugador Libre Profile`
        )
      )}&body=${encodeURIComponent(
        playerProfileUrl
          ? tx(
              `Hola,\n\nMe postulo a "${job.title}". Pueden ver mi Ficha Técnica completa (con biometría, trayectoria, código QR y video) en el siguiente enlace:\n${playerProfileUrl}\n\nSaludos.`,
              `Hello,\n\nI am applying for "${job.title}". You can review my full Digital Profile (biometrics, career history, QR code, and highlight reel) here:\n${playerProfileUrl}\n\nBest regards.`
            )
          : tx(
              `Hola,\n\nVi la publicación "${job.title}" en Jugador Libre y me gustaría postularme.`,
              `Hello,\n\nI saw "${job.title}" on Jugador Libre and would like to apply.`
            )
      )}`
    : null;
  const displayPosition = isEn
    ? EXTRA_POSITION_EN[job.positionSought] || translatePosition(job.positionSought, locale)
    : job.positionSought;
  const displayFoot = translateFoot(job.preferredFoot, locale);
  const displayComp = isEn
    ? translateCompensation(job.compensationType, locale)?.label ||
      EXTRA_COMP_EN[job.compensationType] ||
      compConfig.label
    : compConfig.label;

  // Fuga de Tráfico Cero: No extraer ni exponer enlaces salientes

  const renderDescriptionWithLinks = (text: string) => {
    const safeText = sanitizeIsoDatesInText(text, locale);
    const urlRegex = /(https?:\/\/[^\s\n)]+)/gi;
    const parts = safeText.split(urlRegex);
    return parts.map((part, idx) => {
      if (/^https?:\/\//i.test(part)) {
        const cleanUrl = part.replace(/[.,;]+$/, '');
        return (
          <a
            key={idx}
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#ECEAE4] hover:text-[#22C55E] underline underline-offset-4 font-semibold break-all transition-colors"
          >
            {cleanUrl}
          </a>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] selection:bg-[#22C55E] selection:text-[#0A0D0C] py-10">
      <div className="jl-wrap max-w-5xl mx-auto px-4 sm:px-8 space-y-8">
        {/* Top Navigation & Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
          <Link
            href="/empleos"
            className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-[#A0A8A3] hover:text-[#ECEAE4] font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tx('Volver a convocatorias', 'Back to trials & offers')}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Botón visible de Compartir (CA 4.3.2) */}
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="h-9 px-3.5 rounded-none border border-white/[0.14] bg-[#121715] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Compartir', 'Share')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setReportSuccess(null);
                setIsReportModalOpen(true);
              }}
              className="h-9 px-3.5 rounded-none border border-white/[0.12] bg-[#121715] hover:border-rose-500/40 hover:text-rose-300 text-[#A0A8A3] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              title={tx('Reportar convocatoria sospechosa', 'Report suspicious listing')}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{tx('Reportar', 'Report')}</span>
            </button>

            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-none text-xs font-medium border border-white/[0.12] bg-[#121715] text-[#ECEAE4]">
              <span
                className={`w-2 h-2 rounded-full ${
                  job.status === 'active'
                    ? 'bg-[#22C55E]'
                    : job.status === 'paused'
                    ? 'bg-amber-400'
                    : 'bg-rose-500'
                }`}
              />
              <span>{isEn ? translateJobStatus(job.status, locale) : statusConfig.label}</span>
            </span>
          </div>
        </div>

        {/* Membrete Institucional del Club Creador (CA 3.1.2 & CA 4.1.2) */}
        {job.scout && (
          <div className="space-y-2.5">
            <span className="text-xs font-medium text-[#A0A8A3] flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>{tx('Club o institución emisora', 'Issuing club or organization')}</span>
            </span>
            <ScoutLetterheadCard
              profile={{
                id: job.scout.id,
                userId: job.scoutId,
                organizationName: job.scout.organizationName,
                scoutType: job.scout.scoutType as any,
                competitionCategory: job.scout.competitionCategory,
                city: job.scout.city,
                country: job.scout.country,
                websiteOrSocial: job.scout.websiteOrSocial || '',
                contactPhone: job.scout.contactPhone,
                isVerified: job.scout.isVerified,
                avatar_url: job.scout.avatar_url || null,
              }}
              isOwner={false}
            />
          </div>
        )}

        <AdSlot format="horizontal" className="mb-6" />

        {/* Main Job Detail Card */}
        <div className="rounded-none border border-white/[0.09] bg-[#121715] text-[#ECEAE4] p-6 sm:p-10 space-y-8">
          <div>
            <h1 className="jl-display font-display text-2xl sm:text-4xl font-bold text-[#ECEAE4] tracking-[-0.03em] leading-[1.06]">
              {sanitizeIsoDatesInText(job.title, locale)}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-semibold border border-white/[0.14] bg-[#0E1311] text-[#ECEAE4]">
                {resolvedOfferType === 'prueba' ? (
                  <ClipboardList className="w-3.5 h-3.5 text-[#22C55E]" />
                ) : (
                  <Briefcase className="w-3.5 h-3.5 text-[#A0A8A3]" />
                )}
                <span>{isEn ? translateOfferType(resolvedOfferType, locale) : offerTypeConfig.label}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-medium bg-[#0E1311] text-[#ECEAE4] border border-white/[0.09]">
                <Trophy className="w-3.5 h-3.5 text-[#A0A8A3]" />
                <span>
                  {tx('Posición:', 'Position:')} {displayPosition}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-medium text-[#ECEAE4] bg-[#0E1311] border border-white/[0.09] tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-[#A0A8A3]" />
                <span>
                  {tx(
                    `Edad: ${job.minAge} a ${job.maxAge} años`,
                    `Age: ${job.minAge}–${job.maxAge} yrs`
                  )}
                </span>
              </span>

              <span className="inline-flex items-center px-3 py-1.5 rounded-none text-xs font-medium text-[#ECEAE4] bg-[#0E1311] border border-white/[0.09]">
                <span>
                  {tx('Pierna:', 'Preferred foot:')} {displayFoot}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-medium bg-[#0E1311] text-[#A0A8A3] border border-white/[0.09]">
                <span>{displayComp}</span>
              </span>
            </div>
          </div>

          {/* Location & Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-white/[0.09] text-xs sm:text-[13px] text-[#A0A8A3]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#A0A8A3] flex-shrink-0 mt-0.5" />
              <div>
                <span>
                  {tx('Lugar de la prueba:', 'Location:')}{' '}
                  <strong className="text-[#ECEAE4] font-semibold">
                    {job.locationCity}{job.locationState ? `, ${job.locationState}` : ''} ({job.locationCountry})
                  </strong>
                </span>
                {job.locationAddress && (
                  <div className="text-xs text-[#A0A8A3] mt-1">
                    {tx('Sede / Dirección:', 'Venue / Address:')}{' '}
                    <strong className="text-[#ECEAE4] font-medium">
                      {sanitizeIsoDatesInText(job.locationAddress, locale)}
                    </strong>
                  </div>
                )}
              </div>
            </div>

            {job.deadline && (
              <div className="flex items-center gap-2.5 tabular-nums">
                <Calendar className="w-4 h-4 text-[#A0A8A3]" />
                <span>
                  {tx('Fecha límite:', 'Deadline:')}{' '}
                  <strong className="text-[#ECEAE4] font-semibold">
                    {formatDateLongAR(job.deadline, '', locale)}
                  </strong>
                </span>
              </div>
            )}
          </div>

          {/* Fotografía Oficial de la Convocatoria (Publicada por el Club) */}
          {job.flyerImageUrl && (
            <div className="pt-6 border-t border-white/[0.09] space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 text-[#A0A8A3]" />
                  <span className="text-xs sm:text-sm font-semibold text-[#ECEAE4]">
                    {tx(
                      'Fotografía / Comunicado oficial del club',
                      'Official club flyer / announcement'
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-none text-xs font-semibold bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/30">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>{tx('Publicación verificada', 'Verified listing')}</span>
                  </span>
                </div>
                <a
                  href={job.flyerImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#ECEAE4] hover:text-[#22C55E] font-medium underline underline-offset-4 flex items-center gap-1.5 transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{tx('Ver en tamaño completo', 'View full size')}</span>
                </a>
              </div>
              <div className="relative overflow-hidden rounded-none border border-white/[0.12] bg-[#0E1311] p-4 flex justify-center items-center">
                <img
                  src={job.flyerImageUrl}
                  alt={job.title}
                  className="w-full max-h-[550px] object-contain rounded-none cursor-pointer"
                  onClick={() => window.open(job.flyerImageUrl!, '_blank')}
                  title={tx('Clic para ampliar imagen oficial', 'Click to enlarge official image')}
                />
              </div>
            </div>
          )}

          {/* Description Body */}
          <div className="pt-6 border-t border-white/[0.09] space-y-4">
            <h2 className="text-xs font-medium text-[#A0A8A3]">
              {tx(
                'Descripción y requisitos de la convocatoria',
                'Description & requirements'
              )}
            </h2>
            <div className="text-sm sm:text-base leading-relaxed text-[#ECEAE4]/90 whitespace-pre-line">
              {renderDescriptionWithLinks(job.description)}
            </div>

            {/* Enlace Directo al Sitio Oficial del Club */}
            {job.applicationUrl && (
              <div className="mt-5 p-5 rounded-none bg-[#0E1311] border border-white/[0.12] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <span className="text-xs font-medium text-[#A0A8A3] flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 text-[#A0A8A3]" />
                    <span>
                      {tx(
                        'Sitio web oficial de la institución:',
                        'Official organization website:'
                      )}
                    </span>
                  </span>
                  <a
                    href={job.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm text-[#ECEAE4] hover:text-[#22C55E] underline underline-offset-4 font-medium break-all block transition-colors"
                  >
                    {job.applicationUrl}
                  </a>
                </div>
                <a
                  href={job.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-none bg-[#121715] hover:bg-[#161D1A] border border-white/[0.16] hover:border-white/[0.3] text-[#ECEAE4] font-semibold text-xs shrink-0 inline-flex items-center gap-2 transition-colors"
                >
                  <span>{tx('Abrir web oficial', 'Visit official website')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* Call to Action Box: Honestidad Total (Prueba Presencial / Contacto Directo vs Postulación Directa ATS) */}
          {(resolvedOfferType === 'prueba' || (job.applicationType && job.applicationType !== 'in_app')) ? (
            <div className="pt-6 border-t border-white/[0.09] space-y-4">
              <div className="rounded-none border border-white/[0.14] bg-[#0E1311] text-[#ECEAE4] p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-none bg-[#121715] border border-white/[0.14] text-[#22C55E] flex items-center justify-center shrink-0">
                    {isStaffOpportunity ? <Briefcase className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                  </span>
                  <div>
                    <h3 className="jl-display font-display font-bold text-[#ECEAE4] text-base sm:text-lg">
                      {isStaffOpportunity
                        ? tx(
                            'Modalidad: postulación directa ante la coordinación del club',
                            'Format: Direct application to club coordination'
                          )
                        : tx(
                            'Modalidad: convocatoria presencial en predio oficial',
                            'Format: In-person open trial at official club grounds'
                          )}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#A0A8A3] mt-1">
                      {isStaffOpportunity
                        ? tx(
                            'Esta búsqueda profesional es gestionada directamente por la coordinación deportiva de la institución a través de los canales oficiales debajo.',
                            'This staff vacancy is managed directly by the club’s sporting coordination through the official channels below.'
                          )
                        : tx(
                            'Esta prueba es organizada directamente por el club en su predio. Debes presentarte en la sede para ser evaluado en cancha.',
                            'This trial is hosted directly by the club at its training ground. Players must attend in person for on-pitch evaluation.'
                          )}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-[#ECEAE4] bg-[#121715] p-5 rounded-none border border-white/[0.09]">
                  <div>
                    <span className="font-semibold text-[#ECEAE4] block mb-1.5">
                      {isStaffOpportunity
                        ? tx('Perfil y documentación sugerida:', 'Recommended credentials:')
                        : tx('Requisitos para presentarse:', 'Attendance requirements:')}
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-[#A0A8A3] text-xs">
                      {isStaffOpportunity ? (
                        <>
                          <li>
                            {tx(
                              'Ficha Profesional de Jugador Libre o currículum deportivo actualizado.',
                              'Jugador Libre Staff Profile or up-to-date sporting CV.'
                            )}
                          </li>
                          <li>
                            {tx(
                              'Formación docente/deportiva, licencias o experiencia en categorías formativas.',
                              'Teaching/coaching qualifications, licenses, or youth academy experience.'
                            )}
                          </li>
                          <li>
                            {tx(
                              'Compromiso horario y vocación de trabajo en equipo.',
                              'Schedule commitment and passion for long-term youth development.'
                            )}
                          </li>
                        </>
                      ) : (
                        <>
                          <li>{tx('DNI físico original vigente.', 'Valid original government ID / passport.')}</li>
                          <li>
                            {tx(
                              'Certificado médico de aptitud física (con ECG al día).',
                              'Up-to-date medical fitness certificate (including ECG).'
                            )}
                          </li>
                          <li>
                            {tx(
                              'Ropa deportiva neutra (sin distintivos de otros clubes).',
                              'Neutral training kit (no crests from other clubs).'
                            )}
                          </li>
                        </>
                      )}
                    </ul>
                  </div>
                  <div>
                    <span className="font-semibold text-[#ECEAE4] block mb-1.5">
                      {isStaffOpportunity
                        ? tx('Sede de la institución:', 'Club venue:')
                        : tx('Sede de entrenamiento / visoría:', 'Training / trial venue:')}
                    </span>
                    <p className="text-[#ECEAE4] font-medium text-xs">
                      {job.locationAddress || `${job.locationCity}, ${job.locationCountry}`}
                    </p>
                    <span className="text-xs text-[#A0A8A3] mt-1.5 block tabular-nums">
                      {isStaffOpportunity
                        ? tx(
                            `Rango orientativo: ${job.minAge} a ${job.maxAge} años`,
                            `Indicative age range: ${job.minAge}–${job.maxAge} yrs`
                          )
                        : tx(
                            `Rango de edad: ${job.minAge} a ${job.maxAge} años · Pierna: ${job.preferredFoot}`,
                            `Age range: ${job.minAge}–${job.maxAge} yrs · Preferred foot: ${displayFoot}`
                          )}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                  <div className="text-xs text-[#A0A8A3] max-w-md leading-relaxed">
                    {tx(
                      'Preséntate con tu ficha técnica oficial de Jugador Libre (con código QR y video) para entregar a los captadores.',
                      'Bring your official Jugador Libre player profile (with QR code and highlight reel) to share with scouts on site.'
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                    {/* Botón Principal: Redirección a la Publicación o Formulario Oficial Real */}
                    {job.applicationUrl && (
                      <a
                        href={job.applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-3 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 w-full sm:w-auto"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>
                          {job.applicationType === 'google_form'
                            ? tx(
                                'Abrir formulario oficial de inscripción',
                                'Open official registration form'
                              )
                            : tx(
                                'Ver convocatoria en sitio oficial del club',
                                'View trial on official club website'
                              )}
                        </span>
                      </a>
                    )}

                    {whatsappDirectHref && (
                      <a
                        href={whatsappDirectHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="btn-direct-whatsapp"
                        className="px-4 py-3 rounded-none bg-[#121715] hover:bg-[#161D1A] border border-white/[0.16] hover:border-white/[0.3] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-2 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 text-[#22C55E]" />
                        <span>
                          {playerProfileUrl
                            ? tx('Enviar mi ficha por WhatsApp', 'Send my profile via WhatsApp')
                            : tx('WhatsApp oficial del club', 'Official club WhatsApp')}
                        </span>
                      </a>
                    )}

                    {emailDirectHref && (
                      <a
                        href={emailDirectHref}
                        data-testid="btn-direct-email"
                        className="px-4 py-3 rounded-none bg-[#121715] hover:bg-[#161D1A] border border-white/[0.16] hover:border-white/[0.3] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-2 transition-colors"
                      >
                        <span>
                          {playerProfileUrl
                            ? tx('Enviar mi ficha por Email', 'Send my profile via Email')
                            : tx('Email del club', 'Club email')}
                        </span>
                      </a>
                    )}

                    {isAuthenticated && playerProfile ? (
                      <Link
                        href={`/perfil/${playerProfile.id}`}
                        target="_blank"
                        className="px-4 py-3 rounded-none bg-[#121715] hover:bg-[#161D1A] border border-white/[0.16] hover:border-white/[0.3] text-[#ECEAE4] font-semibold text-xs inline-flex items-center justify-center gap-2 w-full sm:w-auto transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                        <span>{tx('Ver mi ficha técnica con QR', 'View my QR player profile')}</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                      </Link>
                    ) : (
                      <Link
                        href={`/registro?redirect=/empleos/${job.id}`}
                        className="px-4 py-3 rounded-none bg-[#121715] hover:bg-[#161D1A] border border-white/[0.16] hover:border-white/[0.3] text-[#ECEAE4] font-semibold text-xs inline-flex items-center justify-center gap-2 w-full sm:w-auto transition-colors"
                      >
                        <Sparkles className="w-4 h-4 text-[#22C55E]" />
                        <span>
                          {tx('Crear ficha técnica para llevar', 'Create player profile for trial')}
                        </span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Oferta Directa de Club o Reclutador Registrado en Jugador Libre (in_app) */
            <>
            <div className="pt-6 border-t border-white/[0.09] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-[#A0A8A3]">
                {appliedJustNow ? (
                  <span className="text-[#ECEAE4] font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#22C55E]" />
                    <span>
                      {tx(
                        '¡Tu postulación fue enviada con éxito! Ya puedes seguir su estado en "Mis Solicitudes".',
                        'Your application was submitted! Track its status anytime in "My Applications".'
                      )}
                    </span>
                  </span>
                ) : hasApplied ? (
                  <span className="text-[#ECEAE4] font-medium flex items-center gap-2 bg-[#0E1311] px-3.5 py-2 rounded-none border border-[#22C55E]/30">
                    <CheckCircle className="w-4 h-4 text-[#22C55E]" />
                    <span>
                      {tx(
                        `Postulación registrada ${appliedDate ? `el ${appliedDate}` : ''}`,
                        `Application submitted ${appliedDate ? `on ${appliedDate}` : ''}`
                      )}
                    </span>
                  </span>
                ) : isActive ? (
                  <span className="inline-flex items-center gap-2 text-[#ECEAE4] font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                    <span>
                      {tx(
                        'Búsqueda directa (el reclutador recibe tu postulación en su panel)',
                        'Direct club recruitment (the scout receives your profile in their dashboard)'
                      )}
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-rose-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span>
                      {tx(
                        'Esta búsqueda ya no recibe postulaciones',
                        'This listing is no longer accepting applications'
                      )}
                    </span>
                  </span>
                )}
              </div>

              <div className="w-full sm:w-auto">
                {!isActive ? (
                  <div className="px-6 py-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-[#A0A8A3] text-xs font-medium text-center">
                    {tx('Convocatoria finalizada', 'Listing closed')}
                  </div>
                ) : hasApplied ? (
                  <button
                    type="button"
                    disabled
                    data-testid="btn-applied-disabled"
                    className="px-5 py-3 rounded-none bg-[#0E1311] border border-white/[0.14] text-[#ECEAE4] opacity-80 cursor-not-allowed inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold w-full sm:w-auto"
                  >
                    <CheckCircle className="w-4 h-4 text-[#22C55E]" />
                    <span>
                      {tx('Ya te has postulado a esta búsqueda', 'Already applied to this listing')}
                    </span>
                  </button>
                ) : !isAuthenticated ? (
                  <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                    <Link
                      href={`/registro?redirect=/empleos/${job.id}`}
                      className="px-6 py-3.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 w-full sm:w-auto"
                    >
                      <span>{tx('Registrarme y postularme', 'Sign up & 1-Click Apply')}</span>
                    </Link>
                    <Link
                      href={`/login?redirect=/empleos/${job.id}`}
                      className="text-xs text-[#A0A8A3] hover:text-[#ECEAE4] underline underline-offset-4 font-medium px-2 py-1 transition-colors"
                    >
                      {tx('Ya tengo cuenta', 'I already have an account')}
                    </Link>
                  </div>
                ) : user?.role === 'scout' || user?.role === 'curator' ? (
                  <span className="text-xs text-[#A0A8A3]">
                    {tx(
                      'Cuenta de reclutador (no aplicable para postulación)',
                      'Scout account (ineligible to apply)'
                    )}
                  </span>
                ) : isStaffOpportunity && isPlayerUser ? (
                  <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.14] text-[#ECEAE4] text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 max-w-lg">
                    <div>
                      <span className="font-semibold block text-sm text-[#ECEAE4] mb-0.5">
                        {tx(
                          'Búsqueda exclusiva para staff técnico',
                          'Coaching & technical staff vacancy only'
                        )}
                      </span>
                      <p className="text-[#A0A8A3]">
                        {tx(
                          'Tu cuenta actual es de futbolista. Si formas parte de un cuerpo técnico o departamento deportivo, completa tu ficha de staff para postularte.',
                          'Your current account is set up as a player. If you belong to coaching or performance staff, complete your staff profile to apply.'
                        )}
                      </p>
                    </div>
                    <Link
                      href="/wizard/staff"
                      className="shrink-0 px-3.5 py-2 bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] rounded-none font-bold text-xs transition-colors"
                    >
                      {tx('Crear ficha staff', 'Create staff profile')}
                    </Link>
                  </div>
                ) : !isStaffOpportunity && isStaffUser ? (
                  <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.14] text-[#ECEAE4] text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 max-w-lg">
                    <div>
                      <span className="font-semibold block text-sm text-[#ECEAE4] mb-0.5">
                        {tx(
                          'Convocatoria exclusiva para futbolistas',
                          'Player-only squad opportunity'
                        )}
                      </span>
                      <p className="text-[#A0A8A3]">
                        {tx(
                          'Esta prueba deportiva es exclusiva para jugadores de campo y arqueros. Explora las vacantes de staff y cuerpo técnico.',
                          'This sporting opportunity is exclusively for outfield players and goalkeepers. Browse open coaching & technical staff vacancies.'
                        )}
                      </p>
                    </div>
                    <Link
                      href="/empleos?tipo=staff"
                      className="shrink-0 px-3.5 py-2 bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] rounded-none font-bold text-xs transition-colors"
                    >
                      {tx('Ver vacantes staff', 'View staff vacancies')}
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsApplyModalOpen(true)}
                    disabled={checkingApp}
                    data-testid="btn-open-apply-modal"
                    className="px-6 py-3.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 w-full sm:w-auto"
                  >
                    <span>
                      {isStaffOpportunity
                        ? tx('Postularme con mi perfil de staff', '1-Click Apply with my staff profile')
                        : tx('Postularme con mi ficha técnica', '1-Click Apply with my player profile')}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {isActive && (whatsappDirectHref || emailDirectHref || job.applicationUrl) && (
              <div className="mt-4 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                  {tx('Canales directos habilitados por el club:', 'Direct club channels:')}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {whatsappDirectHref && (
                    <a
                      href={whatsappDirectHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="btn-hybrid-whatsapp"
                      className="px-3.5 py-2 rounded-none bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.14] hover:border-[#22C55E]/50 text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#22C55E]" />
                      <span>
                        {playerProfileUrl
                          ? tx('Enviar mi ficha por WhatsApp', 'Send my profile via WhatsApp')
                          : tx('WhatsApp del club', 'Club WhatsApp')}
                      </span>
                    </a>
                  )}
                  {emailDirectHref && (
                    <a
                      href={emailDirectHref}
                      data-testid="btn-hybrid-email"
                      className="px-3.5 py-2 rounded-none bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.14] hover:border-white/[0.3] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>
                        {playerProfileUrl
                          ? tx('Enviar mi ficha por Email', 'Send my profile via Email')
                          : tx('Email del club', 'Club email')}
                      </span>
                    </a>
                  )}
                  {job.applicationUrl && (
                    <a
                      href={job.applicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="btn-hybrid-url"
                      className="px-3.5 py-2 rounded-none bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.14] hover:border-white/[0.3] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#A0A8A3]" />
                      <span>{tx('Sitio / formulario oficial', 'Official form / website')}</span>
                    </a>
                  )}
                </div>
              </div>
            )}
            </>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-6">
        <AdSlot format="in-article" />
      </div>

      {/* Modal de difusión viral */}
      <JobShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        job={job}
      />

      {/* CA 6.1.1 & CA 6.1.2: Modal de Postulación 1-Click */}
      <ApplyModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        jobTitle={job.title}
        clubName={job.scout?.organizationName}
        playerProfile={playerProfile}
        onConfirmApply={handleConfirmApply}
        isApplying={isApplying}
      />

      {/* DT-13: Modal de Reporte de Búsqueda Sospechosa */}
      {isReportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setIsReportModalOpen(false)}
        >
          <div
            className="bg-[#121715] border border-white/[0.14] text-[#ECEAE4] rounded-none max-w-md w-full p-6 space-y-4 max-h-[92dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.09] pb-3.5">
              <div className="flex items-center gap-2">
                <Flag className="w-4 h-4 text-rose-400" />
                <h3 className="jl-display font-display text-base font-bold text-[#ECEAE4]">
                  {tx('Reportar convocatoria', 'Report listing')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsReportModalOpen(false)}
                className="p-1.5 rounded-none text-[#A0A8A3] hover:text-[#ECEAE4] hover:bg-[#161D1A] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {reportSuccess ? (
              <div className="p-4 rounded-none bg-[#0E1311] border border-[#22C55E]/30 text-[#ECEAE4] text-xs font-medium space-y-3">
                <p>{reportSuccess}</p>
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="w-full py-2.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs transition-colors"
                >
                  {tx('Cerrar', 'Close')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4">
                <p className="text-xs text-[#A0A8A3] leading-relaxed">
                  {tx(
                    'Si detectas cobros indebidos por pruebas, suplantación de identidad de un club o información fraudulenta, infórmalo para revisión inmediata de los moderadores.',
                    'If you spot unauthorized trial fees, club impersonation, or fraudulent information, report it for immediate review by our moderation team.'
                  )}
                </p>
                <div>
                  <label className="block text-xs font-medium text-[#ECEAE4] mb-1.5">
                    {tx('Motivo de la denuncia *', 'Reason for report *')}
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={5}
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder={tx(
                      'Describe por qué consideras sospechosa esta búsqueda...',
                      'Describe why you believe this listing is suspicious...'
                    )}
                    className="form-control w-full rounded-none bg-[#0E1311] border border-white/[0.12] text-xs text-[#ECEAE4] placeholder-[#A0A8A3] focus:border-white/[0.3] focus:outline-none p-3"
                  />
                </div>
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(false)}
                    className="px-4 py-2 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors"
                  >
                    {tx('Cancelar', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isReporting || reportReason.trim().length < 5}
                    className="px-4 py-2 rounded-none bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors disabled:opacity-50"
                  >
                    {isReporting
                      ? tx('Enviando...', 'Submitting...')
                      : tx('Enviar reporte', 'Submit report')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
