'use client';
import { getAvatarUrl } from '@/utils/avatar';
import { formatDateAR, cleanDisplayCity, sanitizeIsoDatesInText } from '@/utils/date';
import { AvatarImage } from '../common/AvatarImage';

import React, { useState } from 'react';
import Link from 'next/link';
import { CompletePlayerProfile } from '../../types/player';
import { ExternalHighlightPlayer } from '../video/ExternalHighlightPlayer';
import { SocialShareModal } from '../social/SocialShareModal';
import { PlayerQrCardModal } from './QrCodeBadge';
import { StoryImageGeneratorModal } from './StoryImageGeneratorModal';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateFoot } from '@/i18n/football-taxonomy';
import { applicationApi, jobApi, playerApi } from '../../lib/api';
import { JobOffer } from '../../types/job';
import {
  Shield,
  Plane,
  Calendar,
  Footprints,
  Ruler,
  Weight,
  MapPin,
  Clock,
  Award,
  MessageCircle,
  QrCode,
  Send,
  X,
  CheckCircle,
  Smartphone,
  ExternalLink,
  Star,
} from 'lucide-react';

interface DigitalCvCardProps {
  player: CompletePlayerProfile;
  shareUrl?: string;
  isOwner?: boolean;
}

export const DigitalCvCard: React.FC<DigitalCvCardProps> = ({
  player,
  shareUrl,
  isOwner = false,
}) => {
  const { locale, tx } = useLanguage();
  const currentUrl =
    shareUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/perfil/${player.id}`
      : `https://jugadorlibre.com/perfil/${player.id}`);

  const displayPrimaryPos = translatePosition(player.primary_position, locale);
  const displaySecondaryPos = player.secondary_position
    ? translatePosition(player.secondary_position, locale)
    : '';
  const displayFoot = translateFoot(player.preferred_foot, locale);

  const shareText = tx(
    `Ficha Deportiva de ${player.first_name} ${player.last_name} | ${player.primary_position} (${player.age} años) | En búsqueda de club. Trayectoria y jugadas en video aquí:`,
    `Player Profile: ${player.first_name} ${player.last_name} | ${displayPrimaryPos} (${player.age} yrs) | Free Agent seeking club. Career history & highlight reel:`
  );

  const { user, isAuthenticated } = useAuth();
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [playerStats, setPlayerStats] = useState<{
    totalViews: number;
    weeklyViews: number;
    recentScoutViews: any[];
  } | null>(null);

  React.useEffect(() => {
    if (isOwner && isAuthenticated) {
      playerApi
        .getMyStats()
        .then((res) => {
          if (res.data) setPlayerStats(res.data);
        })
        .catch((e) => console.error('Error fetching player stats:', e));
    }
  }, [isOwner, isAuthenticated]);

  const [myActiveJobs, setMyActiveJobs] = useState<JobOffer[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviting, setInviting] = useState(false);
  const [inviteFeedback, setInviteFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const openInviteModal = async () => {
    setInviteFeedback(null);
    setIsInviteModalOpen(true);
    try {
      const res = await jobApi.getMyJobs('active');
      const items = res.data || [];
      setMyActiveJobs(items);
      if (items.length > 0) {
        setSelectedJobId(items[0].id);
      }
    } catch {
      setMyActiveJobs([]);
    }
  };

  const handleSendInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobId) return;
    setInviting(true);
    setInviteFeedback(null);
    try {
      await applicationApi.invitePlayer({
        playerId: player.id,
        jobOfferId: selectedJobId,
        message: inviteMessage || undefined,
      });
      setInviteFeedback({
        ok: true,
        msg: tx(
          '¡Invitación directa enviada al jugador! Ya figura como Preseleccionado en tu convocatoria.',
          'Direct invitation sent to the player! They are now Shortlisted in your listing.'
        ),
      });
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
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Cabecera Principal de la Ficha Técnica (CA 2.4.1) */}
      <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-10 relative overflow-hidden text-[#ECEAE4]">
        {/* Insignia Estado Libre + Acciones */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            {player.is_featured && (
              <span
                data-testid="badge-cv-featured"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{tx('Destacado en 1.ª página', 'Featured on Page 1')}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.14] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
              <span>
                {player.gender === 'femenino'
                  ? tx('Jugadora libre · Fútbol Femenino', 'Free Agent · Women’s Football')
                  : tx('Futbolista libre', 'Free Agent Player')}
              </span>
            </span>

            {player.has_eu_passport && (
              <span
                data-testid="badge-eu-passport"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] text-xs font-medium"
              >
                <Shield className="w-3.5 h-3.5 text-[#A0A8A3]" />
                <span>{tx('Pasaporte UE', 'EU Passport')}</span>
              </span>
            )}

            {player.can_relocate && (
              <span
                data-testid="badge-can-relocate"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] text-xs font-medium"
              >
                <Plane className="w-3.5 h-3.5 text-[#A0A8A3]" />
                <span>{tx('Dispuesto a viajar / reubicarse', 'Willing to travel / relocate')}</span>
              </span>
            )}
          </div>

          {/* Botones de Compartir, Tarjeta QR (DT-14) e Invitación Club -> Jugador (DT-11) */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
            {isOwner && (
              <Link
                href="/destacar"
                data-testid="btn-boost-own-profile"
                className="px-3.5 py-2 rounded-none border border-[#22C55E]/50 bg-[#16211B] hover:bg-[#22C55E] text-[#22C55E] hover:text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>
                  {player.is_featured
                    ? tx('Extender 1.ª página', 'Extend Page 1')
                    : tx('Destacar en 1.ª página', 'Boost to Page 1')}
                </span>
              </Link>
            )}

            {isAuthenticated && (user?.role === 'scout' || user?.role === 'curator' || user?.role === 'admin') && !isOwner && (
              <button
                type="button"
                data-testid="btn-invite-player"
                onClick={openInviteModal}
                className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{tx('Invitar a prueba', 'Invite to trial')}</span>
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

            <button
              type="button"
              data-testid="btn-open-story-card"
              onClick={() => setIsStoryModalOpen(true)}
              className="px-3.5 py-2 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.28] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              title={tx(
                'Generar cromo deportivo para Instagram Stories o WhatsApp',
                'Generate vertical player card for Instagram Stories or WhatsApp'
              )}
            >
              <Smartphone className="w-4 h-4 text-[#A0A8A3]" />
              <span>{tx('Story Instagram', 'Instagram Story')}</span>
            </button>

            <SocialShareModal
              title={tx(
                `Ficha de ${player.first_name} ${player.last_name}`,
                `${player.first_name} ${player.last_name} — Player Profile`
              )}
              text={shareText}
              url={currentUrl}
              buttonLabel={tx('Compartir Perfil', 'Share Profile')}
            />
          </div>
        </div>

        {/* Nombre, Avatar y Posición */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <AvatarImage
            src={player.avatar_url}
            alt={`${player.first_name} ${player.last_name}`}
            imgClassName="w-20 h-20 sm:w-24 sm:h-24 rounded-none object-cover border border-white/[0.15] shrink-0"
            fallback={
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-none bg-[#0E1311] border border-white/[0.15] text-[#ECEAE4] jl-display font-display font-bold text-2xl sm:text-3xl flex items-center justify-center shrink-0 uppercase">
                {player.first_name?.[0]}{player.last_name?.[0]}
              </div>
            }
          />

          <div className="min-w-0">
            <h1 className="jl-display font-display text-3xl sm:text-5xl font-bold text-[#ECEAE4] tracking-[-0.03em] leading-[1.04]">
              {player.first_name} {player.last_name}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[#A0A8A3]">
              <span className="font-semibold text-[#ECEAE4] text-base">{displayPrimaryPos}</span>
              {player.secondary_position && (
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
                  player.current_address,
                  cleanDisplayCity(player.current_city),
                  player.current_state,
                  player.current_country,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </div>
          </div>
        </div>

        {/* Grilla de Métricas Biométricas y Físicas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/[0.09] border border-white/[0.09] mt-8">
          <div className="p-4 sm:p-5 bg-[#0E1311]">
            <div className="flex items-center gap-2 text-[#A0A8A3] text-xs font-medium mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Edad', 'Age')}</span>
            </div>
            <div className="jl-display font-display text-xl sm:text-2xl font-bold text-[#ECEAE4] tabular-nums">
              {player.age} {tx('años', 'yrs')}
            </div>
            <div className="text-xs text-[#A0A8A3] mt-0.5 tabular-nums">{formatDateAR(player.birth_date)}</div>
          </div>

          <div className="p-4 sm:p-5 bg-[#0E1311]">
            <div className="flex items-center gap-2 text-[#A0A8A3] text-xs font-medium mb-1.5">
              <Ruler className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Altura', 'Height')}</span>
            </div>
            <div className="jl-display font-display text-xl sm:text-2xl font-bold text-[#ECEAE4] tabular-nums">
              {player.height_cm} cm
            </div>
            <div className="text-xs text-[#A0A8A3] mt-0.5">{tx('Biometría', 'Biometrics')}</div>
          </div>

          <div className="p-4 sm:p-5 bg-[#0E1311]">
            <div className="flex items-center gap-2 text-[#A0A8A3] text-xs font-medium mb-1.5">
              <Weight className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Peso', 'Weight')}</span>
            </div>
            <div className="jl-display font-display text-xl sm:text-2xl font-bold text-[#ECEAE4] tabular-nums">
              {player.weight_kg} kg
            </div>
            <div className="text-xs text-[#A0A8A3] mt-0.5">{tx('Masa corporal', 'Body mass')}</div>
          </div>

          <div className="p-4 sm:p-5 bg-[#0E1311]">
            <div className="flex items-center gap-2 text-[#A0A8A3] text-xs font-medium mb-1.5">
              <Footprints className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Pie hábil', 'Preferred foot')}</span>
            </div>
            <div className="jl-display font-display text-xl sm:text-2xl font-bold text-[#ECEAE4]">
              {displayFoot}
            </div>
            <div className="text-xs text-[#A0A8A3] mt-0.5">
              {tx('Pierna dominante', 'Dominant foot')}
            </div>
          </div>
        </div>

        {player.bio_summary && (
          <div className="mt-6 p-5 rounded-none bg-[#0E1311] border border-white/[0.09] text-sm text-[#ECEAE4]/90 leading-relaxed">
            <p className="text-xs font-medium text-[#A0A8A3] mb-1.5">
              {tx('Perfil técnico', 'Scouting summary')}
            </p>
            {sanitizeIsoDatesInText(player.bio_summary, locale)}
          </div>
        )}

        {(() => {
          const links = [
            { label: 'Instagram', url: player.instagram_url || (player as any).instagramUrl },
            { label: 'TikTok', url: player.tiktok_url || (player as any).tiktokUrl },
            { label: 'YouTube', url: player.youtube_url || (player as any).youtubeUrl },
            { label: 'X', url: player.x_url || (player as any).xUrl },
            {
              label: tx('Perfil / Web externa', 'Stats / External link'),
              url: player.stats_profile_url || (player as any).statsProfileUrl,
            },
          ].filter((item): item is { label: string; url: string } =>
            Boolean(item.url && item.url.startsWith('https://'))
          );

          if (links.length === 0) return null;

          return (
            <div
              data-testid="player-social-links"
              className="mt-5 p-4 rounded-none bg-[#0E1311] border border-white/[0.09] flex flex-wrap items-center gap-2.5"
            >
              <span className="text-xs font-mono uppercase tracking-[0.1em] text-[#8A948E] mr-1">
                {tx('Enlaces:', 'Links:')}
              </span>
              {links.map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-[#121715] hover:bg-[#161D1A] border border-white/[0.14] hover:border-[#22C55E]/50 text-xs font-semibold text-[#ECEAE4] transition-colors"
                >
                  <span>{item.label}</span>
                  <ExternalLink className="w-3 h-3 text-[#22C55E]" />
                </a>
              ))}
            </div>
          );
        })()}

        {/* US-7.1 & US-7.2: Contacto Rápido vía WhatsApp y Privacidad de Datos (CA 7.1.2 & CA 7.2.1) */}
        <div className="mt-6 pt-6 border-t border-white/[0.09] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {player.can_view_contact && player.phone_whatsapp ? (
            <div className="flex flex-wrap items-center gap-3 w-full justify-between">
              <div className="text-xs sm:text-[13px] text-[#A0A8A3] tabular-nums">
                <span className="text-[#ECEAE4] font-semibold block sm:inline mr-2">
                  {tx('Contacto verificado:', 'Verified contact:')}
                </span>
                <span>{player.phone_whatsapp}</span>
              </div>
              <a
                href={`https://wa.me/${player.phone_whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                  tx(
                    `Hola ${player.first_name} ${player.last_name}, vimos tu perfil en Jugador Libre y nos gustaría coordinar una prueba deportiva.`,
                    `Hello ${player.first_name} ${player.last_name}, we reviewed your profile on Jugador Libre and would like to coordinate a trial.`
                  )
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="btn-whatsapp-direct"
                className="px-5 py-3 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors w-full sm:w-auto"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{tx('Contactar por WhatsApp', 'Contact via WhatsApp')}</span>
              </a>
            </div>
          ) : isOwner ? (
            <div className="text-xs sm:text-[13px] text-[#A0A8A3] flex flex-wrap items-center justify-between gap-2 w-full tabular-nums">
              <span>
                {tx('Teléfono configurado en tu ficha:', 'Phone listed on your profile:')}{' '}
                <strong className="text-[#ECEAE4]">
                  {player.phone_whatsapp || tx('No cargado', 'Not set')}
                </strong>
              </span>
              <span className="text-[#22C55E] font-medium">
                {tx('(Visible para clubes verificados)', '(Visible to verified clubs)')}
              </span>
            </div>
          ) : (
            <div
              data-testid="privacy-contact-warning"
              className="p-4 rounded-none bg-[#0E1311] border border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full"
            >
              <div className="text-xs sm:text-[13px] text-[#A0A8A3] font-medium">
                {tx(
                  'Inicia sesión como club o agente para contactar al jugador',
                  'Sign in as a club or agent to contact this player'
                )}
              </div>
              <a
                href="/login"
                className="px-4 py-2 rounded-none border border-white/[0.16] bg-[#121715] hover:bg-[#161D1A] hover:border-white/[0.3] text-[#ECEAE4] text-xs font-semibold whitespace-nowrap self-start sm:self-auto transition-colors"
              >
                {tx('Iniciar sesión', 'Sign in')}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Video Destacado Principal (CA 2.3.3) */}
      <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-10 text-[#ECEAE4]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <span className="text-xs font-medium text-[#A0A8A3] block mb-1">
              {tx('Compilado de jugadas', 'Highlight Reel')}
            </span>
            <h2 className="jl-display font-display text-xl sm:text-2xl font-bold text-[#ECEAE4] tracking-[-0.03em] leading-[1.08]">
              {player.featured_video
                ? player.featured_video.title
                : tx('Highlights en video', 'Video Highlights')}
            </h2>
          </div>
          {player.featured_video && (
            <span className="px-3 py-1 rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] text-xs font-medium">
              {tx('Video principal', 'Featured video')}
            </span>
          )}
        </div>

        {player.featured_video ? (
          <ExternalHighlightPlayer url={player.featured_video.clean_url} title={player.featured_video.title} />
        ) : (
          <div className="p-8 rounded-none bg-[#0E1311] border border-white/[0.09] text-center text-[#A0A8A3]">
            <p className="text-sm font-semibold text-[#ECEAE4]">
              {tx(
                'Aún no se ha vinculado un video de jugadas',
                'No highlight video linked yet'
              )}
            </p>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {isOwner
                ? tx(
                    'Agrega un enlace de YouTube o Drive desde tu panel de edición.',
                    'Add a YouTube or Google Drive link from your profile editor.'
                  )
                : tx(
                    'El futbolista aún no ha cargado highlights en video.',
                    'This player has not uploaded a video highlight reel yet.'
                  )}
            </p>
          </div>
        )}

        {/* Galería de otros videos si existen */}
        {player.videos && player.videos.length > 1 && (
          <div className="mt-6 pt-5 border-t border-white/[0.09]">
            <div className="text-xs font-medium text-[#A0A8A3] mb-3 tabular-nums">
              {tx('Otros videos vinculados', 'More linked videos')} ({player.videos.length}):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {player.videos
                .filter((v) => v.id !== player.featured_video?.id)
                .map((video) => (
                  <div key={video.id} className="p-3.5 bg-[#0E1311] rounded-none border border-white/[0.09] flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#ECEAE4] truncate pr-2">{video.title}</span>
                    <a
                      href={video.clean_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-none border border-white/[0.14] bg-[#121715] hover:bg-[#161D1A] hover:border-white/[0.28] text-[#ECEAE4] font-semibold text-xs transition-colors shrink-0"
                    >
                      {tx('Ver ↗', 'Watch ↗')}
                    </a>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Trayectoria Deportiva en Orden Cronológico Inverso (CA 2.2.1) */}
      <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-10 text-[#ECEAE4]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div>
            <span className="text-xs font-medium text-[#A0A8A3] block mb-1">
              {tx('Historial de clubes', 'Club history')}
            </span>
            <h2 className="jl-display font-display text-xl sm:text-2xl font-bold text-[#ECEAE4] tracking-[-0.03em] leading-[1.08]">
              {tx('Trayectoria deportiva', 'Career History')}
            </h2>
          </div>
          <span className="text-xs text-[#A0A8A3] tabular-nums">
            {player.experiences?.length || 0}{' '}
            {(player.experiences?.length || 0) === 1
              ? tx('club acreditado', 'registered club')
              : tx('clubes acreditados', 'registered clubs')}
          </span>
        </div>

        {player.experiences && player.experiences.length > 0 ? (
          <div className="relative border-l border-white/[0.14] ml-3 space-y-5 my-2">
            {player.experiences.map((exp) => (
              <div key={exp.id} className="relative pl-6">
                {/* Marcador del timeline */}
                <div
                  className={`absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-none ${
                    exp.is_current
                      ? 'bg-[#22C55E]'
                      : 'bg-[#161D1A] border border-white/[0.28]'
                  }`}
                />

                <div className="p-5 rounded-none bg-[#0E1311] border border-white/[0.09] space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="jl-display font-display font-bold text-[#ECEAE4] text-base">
                      {exp.club_name}
                    </h3>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-[#121715] border border-white/[0.12] text-xs text-[#ECEAE4] font-medium tabular-nums">
                      <Clock className="w-3 h-3 text-[#A0A8A3]" />
                      <span>
                        {exp.start_year} — {exp.is_current ? tx('Presente', 'Present') : exp.end_year}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs sm:text-[13px] font-medium text-[#A0A8A3]">{exp.division_category}</div>

                  {exp.achievements_notes && (
                    <p className="mt-2 text-xs text-[#ECEAE4]/85 leading-relaxed pt-2.5 border-t border-white/[0.08] flex items-start gap-2">
                      <Award className="w-3.5 h-3.5 text-[#22C55E] flex-shrink-0 mt-0.5" />
                      <span>{exp.achievements_notes}</span>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-none bg-[#0E1311] border border-white/[0.09] text-center text-[#A0A8A3] text-sm">
            {tx(
              'No se han registrado clubes ni divisiones formativas previas.',
              'No previous clubs or youth academy spells recorded yet.'
            )}
          </div>
        )}
      </div>

      {/* DT-14: Modal de Credencial Deportiva con Código QR */}
      {/* Generador de Stories de Instagram (1080x1920) */}
      <StoryImageGeneratorModal
        player={player}
        url={currentUrl}
        isOpen={isStoryModalOpen}
        onClose={() => setIsStoryModalOpen(false)}
      />
      <PlayerQrCardModal
        player={player}
        url={currentUrl}
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />

      {/* DT-11: Modal de Invitación Directa Club -> Jugador */}
      {isInviteModalOpen && (
        <div
          data-testid="invite-player-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div className="bg-[#121715] border border-white/[0.14] rounded-none max-w-md w-full p-6 space-y-4 text-[#ECEAE4]">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.09]">
              <h3 className="jl-display font-display text-lg font-bold text-[#ECEAE4]">
                {tx(
                  `Invitar a ${player.first_name} ${player.last_name} a prueba`,
                  `Invite ${player.first_name} ${player.last_name} to a trial`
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

            {myActiveJobs.length === 0 ? (
              <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs text-[#A0A8A3] space-y-3">
                <p>
                  {tx(
                    'No tienes convocatorias activas en este momento.',
                    'You have no active listings at the moment.'
                  )}
                </p>
                <a
                  href="/empleos/nueva"
                  className="px-4 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs transition-colors inline-block"
                >
                  {tx('Publicar una convocatoria', 'Post a listing')}
                </a>
              </div>
            ) : (
              <form onSubmit={handleSendInvitation} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#ECEAE4] mb-1.5">
                    {tx('Selecciona la convocatoria activa *', 'Select active listing *')}
                  </label>
                  <select
                    value={selectedJobId}
                    onChange={(e) => setSelectedJobId(e.target.value)}
                    className="form-control w-full h-10 px-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none"
                    required
                  >
                    {myActiveJobs.map((j) => (
                      <option key={j.id} value={j.id} className="bg-[#0E1311] text-[#ECEAE4]">
                        {j.title} ({translatePosition(j.positionSought, locale)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#ECEAE4] mb-1.5">
                    {tx(
                      'Mensaje de invitación del club (opcional)',
                      'Club invitation message (optional)'
                    )}
                  </label>
                  <textarea
                    rows={3}
                    maxLength={220}
                    placeholder={tx(
                      'Ej. Vimos tus videos y queremos invitarte a la prueba de este jueves a las 9:00 hs...',
                      'e.g. We watched your highlight reel and would like to invite you to Thursday morning training at 9:00 AM...'
                    )}
                    value={inviteMessage}
                    onChange={(e) => setInviteMessage(e.target.value)}
                    className="form-control w-full p-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs text-[#ECEAE4] placeholder-[#A0A8A3] focus:border-white/[0.3] focus:outline-none"
                  />
                </div>

                {inviteFeedback && (
                  <div
                    className={`p-3 rounded-none text-xs font-medium flex items-center gap-2 border ${
                      inviteFeedback.ok
                        ? 'bg-[#0E1311] border-[#22C55E]/30 text-[#ECEAE4]'
                        : 'bg-[#0E1311] border-rose-500/30 text-rose-300'
                    }`}
                  >
                    {inviteFeedback.ok && <CheckCircle className="w-4 h-4 text-[#22C55E] shrink-0" />}
                    <span>{inviteFeedback.msg}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsInviteModalOpen(false)}
                    className="px-4 py-2 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors"
                  >
                    {tx('Cerrar', 'Close')}
                  </button>
                  <button
                    type="submit"
                    disabled={inviting}
                    className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {inviting
                        ? tx('Enviando...', 'Sending...')
                        : tx('Enviar invitación oficial', 'Send official invitation')}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
