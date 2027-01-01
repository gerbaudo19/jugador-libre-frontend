'use client';
import { getAvatarUrl } from '@/utils/avatar';
import { formatDateAR, cleanDisplayCity, sanitizeIsoDatesInText } from '@/utils/date';
import { AvatarImage } from '../common/AvatarImage';

import React, { useState } from 'react';
import Link from 'next/link';
import { CompletePlayerProfile } from '../../types/player';
import { getStaffDepartmentConfig } from '../../constants/staff-departments';
import { ExternalHighlightPlayer } from '../video/ExternalHighlightPlayer';
import { SocialShareModal } from '../social/SocialShareModal';
import { PlayerQrCardModal } from './QrCodeBadge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateStaffDepartment } from '@/i18n/football-taxonomy';
import { applicationApi, jobApi } from '../../lib/api';
import { JobOffer } from '../../types/job';
import {
  Shield,
  Plane,
  Calendar,
  Briefcase,
  Wrench,
  MapPin,
  MessageCircle,
  QrCode,
  Send,
  X,
  ExternalLink,
  Layers,
  FileCheck,
  Star,
} from 'lucide-react';

interface StaffCvCardProps {
  staff: CompletePlayerProfile;
  shareUrl?: string;
  isOwner?: boolean;
}

export const StaffCvCard: React.FC<StaffCvCardProps> = ({
  staff,
  shareUrl,
  isOwner = false,
}) => {
  const { locale, isEn, tx } = useLanguage();
  const currentUrl =
    shareUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/perfil/${staff.id}`
      : `https://jugadorlibre.com/perfil/${staff.id}`);

  const deptConfig = translateStaffDepartment(
    getStaffDepartmentConfig(staff.staff_department),
    locale
  );
  const displayPrimaryPos = translatePosition(staff.primary_position, locale);
  const displaySecondaryPos = staff.secondary_position
    ? translatePosition(staff.secondary_position, locale)
    : '';

  const shareText = tx(
    `Perfil Profesional de ${staff.first_name} ${staff.last_name} | ${staff.primary_position} — ${staff.staff_department || 'Staff Deportivo'}. Conoce su trayectoria, licencias y portafolio:`,
    `Professional Staff Profile: ${staff.first_name} ${staff.last_name} | ${displayPrimaryPos} — ${deptConfig.shortName}. Career history, licenses & portfolio:`
  );

  const { user, isAuthenticated } = useAuth();
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [myActiveJobs, setMyActiveJobs] = useState<JobOffer[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviting, setInviting] = useState(false);
  const [inviteFeedback, setInviteFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const openInviteModal = async () => {
    setInviteFeedback(null);
    setIsInviteModalOpen(true);
    try {
      const res = await jobApi.getMyJobs();
      if (res.data) {
        const active = res.data.filter((j: JobOffer) => j.status === 'active');
        setMyActiveJobs(active);
        if (active.length > 0) {
          setSelectedJobId(active[0].id);
        }
      }
    } catch {
      // Ignorar error al cargar ofertas
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobId) return;
    setInviting(true);
    setInviteFeedback(null);
    try {
      await applicationApi.invitePlayer({
        jobOfferId: selectedJobId,
        playerId: staff.id,
        message: inviteMessage.trim() || undefined,
      });
      setInviteFeedback({
        ok: true,
        msg: tx(
          '¡Invitación y propuesta enviada con éxito!',
          'Invitation and proposal sent!'
        ),
      });
      setTimeout(() => {
        setIsInviteModalOpen(false);
        setInviteFeedback(null);
        setInviteMessage('');
      }, 1800);
    } catch (err: any) {
      setInviteFeedback({
        ok: false,
        msg: err.message || tx('No se pudo enviar la invitación.', 'Could not send invitation.'),
      });
    } finally {
      setInviting(false);
    }
  };

  return (
    <div
      data-testid="staff-cv-card"
      className="w-full max-w-5xl mx-auto space-y-6"
    >
      {/* CABECERA PRINCIPAL DE LA FICHA PROFESIONAL */}
      <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-10 relative overflow-hidden text-[#ECEAE4]">
        {/* Fila Superior: Badges a la izquierda y Botones de Acción al lado a la derecha */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            {staff.is_featured && (
              <span
                data-testid="badge-staff-cv-featured"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{tx('Destacado en 1.ª página', 'Featured on Page 1')}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-none text-xs font-semibold border border-white/[0.14] bg-[#0E1311] text-[#ECEAE4]">
              <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
              <span>
                {isEn
                  ? deptConfig.name
                  : staff.staff_department || 'Staff Técnico y Especialistas'}
              </span>
            </span>

            {staff.has_eu_passport && (
              <span
                data-testid="badge-eu-passport"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] text-xs font-medium"
              >
                <Shield className="w-3.5 h-3.5 text-[#A0A8A3]" />
                <span>{tx('Pasaporte UE', 'EU Passport')}</span>
              </span>
            )}

            {staff.can_relocate && (
              <span
                data-testid="badge-can-relocate"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] text-xs font-medium"
              >
                <Plane className="w-3.5 h-3.5 text-[#A0A8A3]" />
                <span>{tx('Disponibilidad de traslado', 'Willing to relocate')}</span>
              </span>
            )}
          </div>

          {/* Botones de Invitación, Tarjeta QR y Compartir Perfil uno al lado del otro */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
            {isOwner && (
              <Link
                href="/destacar"
                data-testid="btn-boost-own-staff-profile"
                className="px-3.5 py-2 rounded-none border border-[#22C55E]/50 bg-[#16211B] hover:bg-[#22C55E] text-[#22C55E] hover:text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>
                  {staff.is_featured
                    ? tx('Extender 1.ª página', 'Extend Page 1')
                    : tx('Destacar en 1.ª página', 'Boost to Page 1')}
                </span>
              </Link>
            )}

            {isAuthenticated && (user?.role === 'scout' || user?.role === 'curator' || user?.role === 'admin') && !isOwner && (
              <button
                type="button"
                data-testid="btn-invite-staff"
                onClick={openInviteModal}
                className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{tx('Invitar', 'Invite')}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="btn-open-qr-card"
              onClick={() => setIsQrModalOpen(true)}
              className="px-3.5 py-2 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.28] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <QrCode className="w-4 h-4 text-[#A0A8A3]" />
              <span>{tx('Tarjeta QR', 'QR Card')}</span>
            </button>

            <SocialShareModal
              title={tx(
                `Ficha de ${staff.first_name} ${staff.last_name}`,
                `${staff.first_name} ${staff.last_name} — Staff Profile`
              )}
              text={shareText}
              url={currentUrl}
              buttonLabel={tx('Compartir Perfil', 'Share Profile')}
            />
          </div>
        </div>

        {/* Nombre, Avatar Limpio y Posición */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <AvatarImage
            src={staff.avatar_url}
            alt={`${staff.first_name} ${staff.last_name}`}
            imgClassName="w-20 h-20 sm:w-24 sm:h-24 rounded-none object-cover border border-white/[0.15] shrink-0"
            fallback={
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-none bg-[#0E1311] border border-white/[0.15] text-[#ECEAE4] jl-display font-display font-bold text-2xl sm:text-3xl flex items-center justify-center shrink-0 uppercase">
                {staff.first_name?.[0]}{staff.last_name?.[0]}
              </div>
            }
          />

          <div className="min-w-0">
            <h1 className="jl-display font-display text-3xl sm:text-5xl font-bold text-[#ECEAE4] tracking-[-0.03em] leading-[1.04]">
              {staff.first_name} {staff.last_name}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[#A0A8A3]">
              <span className="font-semibold text-[#ECEAE4] text-base">{displayPrimaryPos}</span>
              {staff.secondary_position && (
                <>
                  <span className="text-white/[0.2]">·</span>
                  <span className="text-[#A0A8A3] text-sm">
                    {tx('Alt:', 'Secondary:')} {displaySecondaryPos}
                  </span>
                </>
              )}
              <span className="text-white/[0.2]">·</span>
              <span className="inline-flex items-center gap-1.5 text-[#A0A8A3]">
                <MapPin className="w-3.5 h-3.5 text-[#A0A8A3]" />
                {[
                  staff.current_address,
                  cleanDisplayCity(staff.current_city),
                  staff.current_state,
                  staff.current_country,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </div>
          </div>
        </div>

        {/* Grilla de Métricas / Datos del Profesional */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-white/[0.09] border border-white/[0.09] mt-8">
          <div className="p-4 sm:p-5 bg-[#0E1311]">
            <div className="flex items-center gap-2 text-[#A0A8A3] text-xs font-medium mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Edad', 'Age')}</span>
            </div>
            <div className="jl-display font-display text-xl sm:text-2xl font-bold text-[#ECEAE4] tabular-nums">
              {staff.age} {tx('años', 'yrs')}
            </div>
            <div className="text-xs text-[#A0A8A3] mt-0.5 tabular-nums">{formatDateAR(staff.birth_date)}</div>
          </div>

          <div className="p-4 sm:p-5 bg-[#0E1311]">
            <div className="flex items-center gap-2 text-[#A0A8A3] text-xs font-medium mb-1.5">
              <Briefcase className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Trayectoria', 'Career History')}</span>
            </div>
            <div className="jl-display font-display text-xl sm:text-2xl font-bold text-[#ECEAE4] tabular-nums">
              {staff.experiences?.length || 0}
            </div>
            <div className="text-xs text-[#A0A8A3] mt-0.5">
              {(staff.experiences?.length || 0) === 1
                ? tx('Club / Institución', 'Club / Organization')
                : tx('Clubes / Instituciones', 'Clubs / Organizations')}
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-[#0E1311] col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 text-[#A0A8A3] text-xs font-medium mb-1.5">
              <Layers className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Departamento', 'Department')}</span>
            </div>
            <div className="jl-display font-display text-base sm:text-lg font-bold text-[#ECEAE4] truncate">
              {deptConfig.shortName || staff.staff_department || tx('Staff Técnico', 'Coaching Staff')}
            </div>
            <div className="text-xs text-[#A0A8A3] mt-0.5">{tx('Especialidad', 'Specialty')}</div>
          </div>
        </div>
      </div>

      {/* CUERPO DEL PERFIL PROFESIONAL */}
      <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-10 space-y-8 text-[#ECEAE4]">
        {/* LICENCIAS OFICIALES Y MATRÍCULAS PROFESIONALES */}
        {staff.licenses_credentials && (
          <div className="p-5 rounded-none bg-[#0E1311] border border-white/[0.09]">
            <div className="flex items-center gap-2 mb-2">
              <FileCheck className="w-4 h-4 text-[#22C55E]" />
              <h2 className="text-xs font-semibold text-[#ECEAE4]">
                {deptConfig.licensesLabel}
              </h2>
            </div>
            <p className="text-sm text-[#ECEAE4]/90 leading-relaxed">
              {staff.licenses_credentials}
            </p>
          </div>
        )}

        {/* HERRAMIENTAS Y SOFTWARE TÉCNICO */}
        {staff.tools_software && (
          <div className="p-5 rounded-none bg-[#0E1311] border border-white/[0.09]">
            <div className="flex items-center gap-2 mb-3">
              <Wrench className="w-4 h-4 text-[#A0A8A3]" />
              <h2 className="text-xs font-semibold text-[#ECEAE4]">
                {deptConfig.toolsLabel}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {staff.tools_software
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean)
                .map((tool, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-medium bg-[#121715] px-3 py-1 rounded-none border border-white/[0.12] text-[#ECEAE4]"
                  >
                    {tool}
                  </span>
                ))}
            </div>
          </div>
        )}

        {/* ENLACES PROFESIONALES Y PORTAFOLIO DIGITAL */}
        {((staff.linkedin_url || (staff as any).linkedinUrl) ||
          (staff.website_url || (staff as any).websiteUrl) ||
          (staff.portfolio_url || (staff as any).portfolioUrl)) && (
          <div className="p-5 rounded-none bg-[#0E1311] border border-white/[0.09] space-y-3">
            <h2 className="text-xs font-medium text-[#A0A8A3]">
              {tx('Portafolio y enlaces profesionales', 'Portfolio & professional links')}
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {(staff.linkedin_url || (staff as any).linkedinUrl) && (
                <a
                  href={
                    (staff.linkedin_url || (staff as any).linkedinUrl).startsWith('http')
                      ? staff.linkedin_url || (staff as any).linkedinUrl
                      : `https://${staff.linkedin_url || (staff as any).linkedinUrl}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#121715] border border-white/[0.14] hover:border-white/[0.28] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors"
                >
                  <span>{tx('LinkedIn profesional', 'Professional LinkedIn')}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#A0A8A3]" />
                </a>
              )}

              {(staff.website_url || (staff as any).websiteUrl) && (
                <a
                  href={
                    (staff.website_url || (staff as any).websiteUrl).startsWith('http')
                      ? staff.website_url || (staff as any).websiteUrl
                      : `https://${staff.website_url || (staff as any).websiteUrl}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#121715] border border-white/[0.14] hover:border-white/[0.28] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors"
                >
                  <span>{tx('Sitio web / Portfolio', 'Website / Portfolio')}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#A0A8A3]" />
                </a>
              )}

              {(staff.portfolio_url || (staff as any).portfolioUrl) && (
                <a
                  href={
                    (staff.portfolio_url || (staff as any).portfolioUrl).startsWith('http')
                      ? staff.portfolio_url || (staff as any).portfolioUrl
                      : `https://${staff.portfolio_url || (staff as any).portfolioUrl}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#121715] border border-white/[0.14] hover:border-white/[0.28] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors"
                >
                  <span>{tx('Dossier e informes en la nube', 'Cloud Dossier & Reports')}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#A0A8A3]" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* RESUMEN PROFESIONAL Y MODELO DE TRABAJO */}
        {staff.bio_summary && (
          <div>
            <h2 className="text-xs font-medium text-[#A0A8A3] mb-2">
              {tx('Resumen profesional y metodología', 'Professional summary & methodology')}
            </h2>
            <p className="text-sm text-[#ECEAE4]/90 leading-relaxed bg-[#0E1311] p-5 rounded-none border border-white/[0.09]">
              {sanitizeIsoDatesInText(staff.bio_summary, locale)}
            </p>
          </div>
        )}

        {/* HISTORIAL Y TRAYECTORIA INSTITUCIONAL */}
        <div>
          <h2 className="text-xs font-medium text-[#A0A8A3] mb-4 flex items-center justify-between">
            <span>
              {tx(
                'Trayectoria en clubes e instituciones',
                'Club & Institutional Career History'
              )}
            </span>
            <span className="text-xs text-[#A0A8A3] tabular-nums">
              {staff.experiences?.length || 0}{' '}
              {(staff.experiences?.length || 0) === 1 ? tx('cargo', 'role') : tx('cargos', 'roles')}
            </span>
          </h2>

          {staff.experiences && staff.experiences.length > 0 ? (
            <div className="space-y-3">
              {staff.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="p-5 rounded-none bg-[#0E1311] border border-white/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[#ECEAE4]"
                >
                  <div className="w-full">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="jl-display font-display font-bold text-base text-[#ECEAE4]">
                        {exp.club_name}
                      </span>
                      <span className="text-xs text-[#ECEAE4] bg-[#121715] px-2.5 py-1 rounded-none border border-white/[0.12] font-medium tabular-nums">
                        {exp.start_year} — {exp.is_current ? tx('Presente', 'Present') : exp.end_year}
                      </span>
                    </div>
                    <div className="text-xs sm:text-[13px] text-[#A0A8A3] mt-1 font-medium">
                      {exp.division_category}
                    </div>
                    {exp.achievements_notes && (
                      <div className="text-xs text-[#ECEAE4]/85 mt-3 bg-[#121715] p-3 rounded-none border border-white/[0.08] leading-relaxed">
                        {exp.achievements_notes}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs sm:text-[13px] text-[#A0A8A3]">
              {tx(
                'No se han registrado experiencias institucionales previas.',
                'No previous club or institutional spells recorded yet.'
              )}
            </p>
          )}
        </div>

        {/* VIDEOS Y PORTAFOLIO DIGITAL */}
        {staff.videos && staff.videos.length > 0 && (
          <div>
            <h2 className="text-xs font-medium text-[#A0A8A3] mb-3 tabular-nums">
              {tx(
                'Portafolio digital, análisis y conferencias',
                'Digital portfolio, tactical analysis & talks'
              )}{' '}
              ({staff.videos.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {staff.videos.map((vid) => (
                <div key={vid.id} className="p-4 rounded-none bg-[#0E1311] border border-white/[0.09]">
                  <div className="flex items-center justify-between mb-2.5 gap-2">
                    <span className="font-semibold text-xs sm:text-[13px] text-[#ECEAE4] truncate">{vid.title}</span>
                    <span className="text-xs font-mono text-[#A0A8A3] shrink-0">
                      {vid.provider}
                    </span>
                  </div>
                  <ExternalHighlightPlayer url={vid.clean_url} title={vid.title} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACTO POR WHATSAPP */}
        {staff.phone_whatsapp && (
          <div className="pt-6 border-t border-white/[0.09] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="jl-display font-display font-bold text-base text-[#ECEAE4]">
                {tx('Contacto directo de reclutamiento', 'Direct recruitment contact')}
              </div>
              <div className="text-xs sm:text-[13px] text-[#A0A8A3] mt-0.5">
                {tx(
                  'Comunicación directa por WhatsApp para coordinar entrevistas o reuniones.',
                  'Direct WhatsApp communication to schedule interviews or sporting meetings.'
                )}
              </div>
            </div>

            {isAuthenticated ? (
              <a
                href={`https://wa.me/${staff.phone_whatsapp.replace(/\+/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{tx('Contactar por WhatsApp', 'Contact via WhatsApp')}</span>
              </a>
            ) : (
              <a
                href="/login"
                className="px-4 py-2.5 rounded-none border border-white/[0.16] bg-[#0E1311] hover:bg-[#161D1A] text-xs text-[#ECEAE4] font-semibold transition-colors"
              >
                {tx('Inicia sesión para contactar', 'Sign in to contact')}
              </a>
            )}
          </div>
        )}
      </div>

      {/* MODAL CÓDIGO QR */}
      <PlayerQrCardModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        player={staff}
        url={currentUrl}
      />

      {/* MODAL INVITACIÓN POR CLUB */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#121715] border border-white/[0.14] rounded-none max-w-md w-full p-6 text-[#ECEAE4]">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.09]">
              <h3 className="jl-display font-display text-lg font-bold text-[#ECEAE4]">
                {tx(
                  `Invitar a ${staff.first_name} ${staff.last_name}`,
                  `Invite ${staff.first_name} ${staff.last_name}`
                )}
              </h3>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                className="text-[#A0A8A3] hover:text-[#ECEAE4] p-1.5 rounded-none hover:bg-[#161D1A] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inviteFeedback && (
              <div
                className={`p-3 rounded-none mb-4 text-xs font-medium border ${
                  inviteFeedback.ok
                    ? 'bg-[#0E1311] text-[#ECEAE4] border-[#22C55E]/30'
                    : 'bg-[#0E1311] text-rose-300 border-rose-500/30'
                }`}
              >
                {inviteFeedback.msg}
              </div>
            )}

            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#ECEAE4] mb-1.5">
                  {tx('Selecciona la búsqueda laboral *', 'Select active vacancy *')}
                </label>
                {myActiveJobs.length > 0 ? (
                  <select
                    value={selectedJobId}
                    onChange={(e) => setSelectedJobId(e.target.value)}
                    required
                    className="form-control w-full h-10 px-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none"
                  >
                    {myActiveJobs.map((j) => (
                      <option key={j.id} value={j.id} className="bg-[#0E1311] text-[#ECEAE4]">
                        {j.title} ({translatePosition(j.positionSought, locale)})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-xs text-rose-300">
                    {tx(
                      'No tienes búsquedas activas. Publica una búsqueda para invitar a este profesional.',
                      'You have no active vacancies. Post a listing first to invite this professional.'
                    )}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#ECEAE4] mb-1.5">
                  {tx('Mensaje personalizado (opcional)', 'Personal message (optional)')}
                </label>
                <textarea
                  rows={3}
                  maxLength={300}
                  placeholder={tx(
                    'Nos gustaría concertar una reunión para evaluar tu incorporación a nuestro cuerpo técnico...',
                    'We would like to schedule a meeting regarding a role on our coaching staff...'
                  )}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  className="form-control w-full p-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs text-[#ECEAE4] placeholder-[#A0A8A3] focus:border-white/[0.3] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs transition-colors"
                >
                  {tx('Cancelar', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={inviting || myActiveJobs.length === 0}
                  className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {inviting
                      ? tx('Enviando...', 'Sending...')
                      : tx('Enviar invitación', 'Send invitation')}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
