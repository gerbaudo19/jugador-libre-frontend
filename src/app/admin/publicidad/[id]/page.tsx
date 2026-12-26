'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { adsApi, AdTargetSection, DirectAdCampaignItem } from '@/lib/api';
import {
  ArrowLeft,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  XCircle,
  Copy,
  Mail,
  UserCheck,
  CreditCard,
  Clock,
  ExternalLink,
  BarChart3,
} from 'lucide-react';

const SECTION_LABELS: Record<AdTargetSection, string> = {
  all: '4 Secciones (Global)',
  empleos: 'Convocatorias',
  jugadores: 'Jugadores',
  profesionales: 'Cuerpo Técnico',
  articulos: 'Editorial',
};

const PAYMENT_STATUS_META: Record<
  DirectAdCampaignItem['paymentStatus'],
  { label: string; className: string }
> = {
  approved: {
    label: 'Pagado MP',
    className: 'bg-[#16211B] border-[#22C55E]/40 text-[#22C55E]',
  },
  manual: {
    label: 'Manual / Cortesía',
    className: 'bg-sky-950/50 border-sky-500/40 text-sky-300',
  },
  pending: {
    label: 'Pendiente de pago',
    className: 'bg-amber-950/50 border-amber-500/40 text-amber-300',
  },
  rejected: {
    label: 'Pago rechazado',
    className: 'bg-rose-950/50 border-rose-500/40 text-rose-300',
  },
  refunded: {
    label: 'Reembolsado',
    className: 'bg-rose-950/50 border-rose-500/40 text-rose-300',
  },
};

const CAMPAIGN_STATUS_LABELS: Record<DirectAdCampaignItem['status'], string> = {
  pending_payment: 'Pendiente de pago',
  awaiting_creative: 'Esperando diseño',
  pending_approval: 'Por aprobar',
  active: 'Activa',
  paused: 'Pausada',
  rejected: 'Rechazada',
  expired: 'Expirada',
};

export default function AdminPublicidadDetallePage() {
  const params = useParams<{ id: string }>();
  const campaignId = params?.id;
  const { user, isAuthenticated, isLoading } = useAuth();

  const [campaign, setCampaign] = useState<DirectAdCampaignItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [moderationNote, setModerationNote] = useState('');

  const loadCampaign = async () => {
    if (!campaignId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await adsApi.adminGetById(campaignId);
      if (res.data) {
        setCampaign(res.data);
      }
    } catch (err: any) {
      setError(err?.message || 'No se pudo cargar el detalle de la campaña');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin' && campaignId) {
      loadCampaign();
    } else if (!isLoading) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.role, isLoading, campaignId]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDesktopMailClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    emailOrMailto: string,
    subject = 'Contacto desde Jugador Libre'
  ) => {
    const isMobile =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    if (isMobile) return;
    e.preventDefault();
    const rawEmail = emailOrMailto.replace(/^mailto:/i, '').split('?')[0].trim();
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      rawEmail
    )}&su=${encodeURIComponent(subject)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const handleModerate = async (action: 'approve' | 'reject' | 'pause' | 'resume') => {
    if (!campaign) return;
    setError(null);
    setFeedback(null);
    try {
      const res = await adsApi.adminModerate(
        campaign.id,
        action,
        moderationNote.trim() || undefined
      );
      if (res.data) {
        setCampaign((prev) => (prev ? { ...prev, ...res.data } : res.data || null));
      } else {
        await loadCampaign();
      }
      setFeedback(`Acción "${action}" aplicada correctamente.`);
    } catch (err: any) {
      setError(err?.message || 'Error al moderar la campaña');
    }
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] text-[#A0A8A3] flex items-center justify-center font-mono text-xs">
        Cargando detalle de campaña...
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center p-6">
        <div className="p-8 border border-white/[0.1] bg-[#121715] text-center space-y-4">
          <h1 className="text-xl font-bold">Acceso restringido</h1>
          <Link
            href="/login"
            className="inline-block px-5 py-2.5 bg-[#22C55E] text-[#0A0D0C] font-bold text-xs"
          >
            Iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <Link
            href="/admin/publicidad"
            className="inline-flex items-center gap-1.5 text-xs text-[#A0A8A3] hover:text-[#22C55E]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Volver al listado de publicidad
          </Link>
          <div className="p-6 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-sm">
            {error || 'No se encontró la campaña solicitada.'}
          </div>
        </div>
      </div>
    );
  }

  const paymentMeta = PAYMENT_STATUS_META[campaign.paymentStatus] || PAYMENT_STATUS_META.pending;
  const statusLabel = CAMPAIGN_STATUS_LABELS[campaign.status] || campaign.status;

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <Link
              href="/admin/publicidad"
              className="inline-flex items-center gap-1.5 text-xs text-[#A0A8A3] hover:text-[#22C55E] mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Volver al listado de publicidad
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="jl-display text-2xl sm:text-3xl font-bold">
                {campaign.advertiserName}
              </h1>
              <span className="font-mono text-xs font-bold text-[#22C55E] px-2 py-0.5 bg-[#121715] border border-[#22C55E]/30">
                {campaign.accessCode}
              </span>
            </div>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {campaign.placementTier === 'banner_premium'
                ? 'Pack A · Cartelera Arriba + Pie'
                : `Pack B · ${SECTION_LABELS[campaign.targetSection || 'all']}`}{' '}
              · {campaign.durationDays} días
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1 border font-mono text-xs uppercase font-bold ${paymentMeta.className}`}
            >
              {paymentMeta.label}
            </span>
            <span className="px-3 py-1 bg-[#121715] border border-white/[0.14] font-mono text-xs uppercase text-[#ECEAE4]">
              {statusLabel}
            </span>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs">
            {error}
          </div>
        )}
        {feedback && (
          <div className="p-3 bg-[#161D1A] border border-[#22C55E]/40 text-[#22C55E] text-xs">
            {feedback}
          </div>
        )}

        {/* Comprador + Pago */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#121715] border border-white/[0.1] p-5 space-y-3">
            <div className="text-[11px] font-mono uppercase text-[#6D7671] flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#22C55E]" /> Datos del Comprador / Anunciante
            </div>
            <div className="text-base font-bold text-[#ECEAE4]">{campaign.advertiserName}</div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <a
                href={`mailto:${campaign.advertiserEmail}`}
                onClick={(e) =>
                  handleDesktopMailClick(
                    e,
                    campaign.advertiserEmail,
                    `Publicidad en Jugador Libre (${campaign.accessCode})`
                  )
                }
                className="inline-flex items-center gap-1.5 text-[#22C55E] hover:underline break-all"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                {campaign.advertiserEmail}
              </a>
              <button
                type="button"
                onClick={() => handleCopy(campaign.advertiserEmail, 'email')}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.12] text-[10px] font-mono text-[#A0A8A3] hover:text-[#ECEAE4] cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                {copiedKey === 'email' ? 'Copiado' : 'Copiar email'}
              </button>
            </div>

            {campaign.buyerUser ? (
              <div className="pt-2 border-t border-white/[0.06] text-xs space-y-1">
                <div className="text-[10px] font-mono uppercase text-[#6D7671]">
                  Cuenta vinculada en Jugador Libre
                </div>
                <div className="text-[#ECEAE4] font-medium">
                  {[campaign.buyerUser.firstName, campaign.buyerUser.lastName]
                    .filter(Boolean)
                    .join(' ') || campaign.buyerUser.email}
                </div>
                <div className="text-[#A0A8A3] font-mono text-[11px]">
                  {campaign.buyerUser.email} · rol: {campaign.buyerUser.role}
                </div>
              </div>
            ) : (
              <div className="pt-2 border-t border-white/[0.06] text-[11px] text-[#6D7671]">
                Sin usuario vinculado (compra directa o alta manual).
              </div>
            )}
          </div>

          <div className="bg-[#121715] border border-white/[0.1] p-5 space-y-3">
            <div className="text-[11px] font-mono uppercase text-[#6D7671] flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-[#22C55E]" /> Detalles de Pago y Vigencia
            </div>
            <div className="text-2xl font-bold text-[#22C55E] tabular-nums">
              ${campaign.amountArs.toLocaleString('es-AR')} ARS
            </div>
            <div className="space-y-1.5 text-xs text-[#A0A8A3]">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#6D7671]" />
                <span>Creada: {new Date(campaign.createdAt).toLocaleString('es-AR')}</span>
              </div>
              {campaign.paidAt ? (
                <div className="text-[#22C55E] font-medium">
                  Pagada: {new Date(campaign.paidAt).toLocaleString('es-AR')}
                </div>
              ) : (
                <div className="text-amber-300">
                  {campaign.paymentStatus === 'manual'
                    ? 'Alta manual sin cobro online'
                    : 'Aún no abonada en Mercado Pago'}
                </div>
              )}
              {campaign.mpPaymentId && (
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#ECEAE4]">
                  <span>ID Pago MP: #{campaign.mpPaymentId}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(campaign.mpPaymentId!, 'mp')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.12] text-[10px] text-[#A0A8A3] hover:text-[#ECEAE4] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedKey === 'mp' ? 'Copiado' : 'Copiar ID'}
                  </button>
                </div>
              )}
              {campaign.startsAt && (
                <div>Inicio: {new Date(campaign.startsAt).toLocaleString('es-AR')}</div>
              )}
              {campaign.expiresAt && (
                <div>Vencimiento: {new Date(campaign.expiresAt).toLocaleString('es-AR')}</div>
              )}
            </div>
          </div>
        </div>

        {/* Métricas */}
        <div className="bg-[#121715] border border-white/[0.1] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#A0A8A3]">
            <BarChart3 className="w-4 h-4 text-[#22C55E]" /> Rendimiento de la campaña
          </div>
          <div className="flex items-center gap-6 text-sm font-mono tabular-nums">
            <div>
              <span className="text-[#6D7671] text-xs mr-2">Impresiones:</span>
              <span className="font-bold text-[#ECEAE4]">{campaign.impressionsCount}</span>
            </div>
            <div>
              <span className="text-[#6D7671] text-xs mr-2">Clics:</span>
              <span className="font-bold text-[#22C55E]">{campaign.clicksCount}</span>
            </div>
          </div>
        </div>

        {/* Creatividad */}
        <div className="bg-[#121715] border border-white/[0.1] p-5 space-y-4">
          <div className="text-[11px] font-mono uppercase text-[#6D7671]">
            Anuncio y Creatividad Cargada
          </div>
          {campaign.adTitle ? (
            <div className="space-y-3">
              <div>
                <div className="text-lg font-bold text-[#ECEAE4]">{campaign.adTitle}</div>
                <p className="text-sm text-[#A0A8A3] mt-1">{campaign.adDescription}</p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                {campaign.adCtaLabel && (
                  <span className="px-2.5 py-1 bg-[#0A0D0C] border border-white/[0.12] font-mono">
                    CTA: {campaign.adCtaLabel}
                  </span>
                )}
                {campaign.adTargetUrl && (
                  <a
                    href={campaign.adTargetUrl}
                    target={campaign.adTargetUrl.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noreferrer"
                    onClick={(e) => {
                      if (campaign.adTargetUrl?.startsWith('mailto:')) {
                        handleDesktopMailClick(
                          e,
                          campaign.adTargetUrl,
                          `Contacto desde Jugador Libre — ${campaign.adTitle || campaign.advertiserName}`
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-[#22C55E] underline break-all"
                  >
                    {campaign.adTargetUrl}
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {campaign.adImageDesktopUrl && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-[#6D7671]">
                      Imagen Desktop
                    </span>
                    <img
                      src={campaign.adImageDesktopUrl}
                      alt="Creatividad Desktop"
                      className="max-h-64 w-auto border border-white/[0.12] bg-[#0A0D0C]"
                    />
                  </div>
                )}
                {campaign.adImageMobileUrl && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-[#6D7671]">
                      Imagen Mobile
                    </span>
                    <img
                      src={campaign.adImageMobileUrl}
                      alt="Creatividad Mobile"
                      className="max-h-64 w-auto border border-white/[0.12] bg-[#0A0D0C]"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6 bg-[#0A0D0C] border border-white/[0.06] text-xs font-mono text-[#6D7671]">
              El anunciante todavía no cargó el título ni las imágenes del anuncio.
            </div>
          )}
        </div>

        {/* Moderación */}
        <div className="bg-[#121715] border border-white/[0.1] p-5 space-y-3">
          <div className="text-[11px] font-mono uppercase text-[#6D7671]">
            Moderación del Administrador
          </div>
          <input
            type="text"
            value={moderationNote}
            onChange={(e) => setModerationNote(e.target.value)}
            placeholder="Nota opcional de moderación (se guarda si rechazás o pausás)..."
            className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4] w-full"
          />
          <div className="flex flex-wrap gap-2.5">
            {(campaign.status === 'pending_approval' || campaign.status === 'rejected') && (
              <button
                type="button"
                onClick={() => handleModerate('approve')}
                className="px-4 py-2 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Aprobar y publicar
              </button>
            )}
            {campaign.status === 'pending_approval' && (
              <button
                type="button"
                onClick={() => handleModerate('reject')}
                className="px-4 py-2 bg-rose-950/60 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" /> Rechazar
              </button>
            )}
            {campaign.status === 'active' && (
              <button
                type="button"
                onClick={() => handleModerate('pause')}
                className="px-4 py-2 bg-[#161D1A] border border-white/[0.14] text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PauseCircle className="w-3.5 h-3.5" /> Pausar campaña
              </button>
            )}
            {campaign.status === 'paused' && (
              <button
                type="button"
                onClick={() => handleModerate('resume')}
                className="px-4 py-2 bg-[#161D1A] border border-[#22C55E]/40 text-[#22C55E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5" /> Reactivar campaña
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
