'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translateApplicationStatus } from '@/i18n/football-taxonomy';
import { applicationApi, playerApi } from '../../lib/api';
import { formatDateTimeAR } from '@/utils/date';
import {
  PlayerApplicationItem,
  APPLICATION_STATUS_CONFIG,
} from '../../types/application';
import {
  FileText,
  MapPin,
  ExternalLink,
  AlertCircle,
  Building,
  ShieldCheck,
} from 'lucide-react';

export default function MisSolicitudesPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { locale, tx } = useLanguage();

  const [applications, setApplications] = useState<PlayerApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{
    totalViews: number;
    weeklyViews: number;
    recentScoutViews: Array<{
      viewed_at: string;
      scout_id: string;
      club_name: string;
      scout_name: string;
      is_verified: boolean;
    }>;
  } | null>(null);

  useEffect(() => {
    if (isAuthenticated && (user?.role === 'player' || user?.role === 'staff')) {
      playerApi
        .getMyStats()
        .then((res) => {
          if (res.data) setStats(res.data);
        })
        .catch((e) => console.error('Error stats:', e));

      applicationApi
        .getMyApplications()
        .then((res) => {
          if (res.data) {
            setApplications(res.data);
          }
        })
        .catch((err) => {
          console.error('Error al cargar mis solicitudes:', err);
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading, user]);

  if (authLoading || loading) {
    return (
      <div className="w-full min-h-[60vh] bg-[#0A0D0C] flex flex-col items-center justify-center text-center p-8 text-[#A0A8A3]">
        <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin mb-3" />
        <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
          {tx('Cargando tus solicitudes...', 'Loading your applications...')}
        </p>
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'player' && user?.role !== 'staff')) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#121715] border border-white/[0.09] rounded-none p-8 text-center text-[#ECEAE4]">
          <AlertCircle className="w-10 h-10 text-[#6D7671] mx-auto mb-4" />
          <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Acceso para futbolistas y staff deportivo', 'Players & Coaching Staff Access')}
          </h2>
          <p className="text-xs text-[#A0A8A3] mt-2 mb-6 leading-relaxed">
            {tx(
              'Inicia sesión con tu cuenta de jugador o staff para ver el seguimiento en vivo de tus postulaciones.',
              'Sign in with your player or coaching staff account to track your applications in real time.'
            )}
          </p>
          <Link
            href="/login"
            className="w-full py-3 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center justify-center"
          >
            {tx('Iniciar sesión', 'Sign in')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0D0C] py-10 px-4 sm:px-6 lg:px-8 text-[#ECEAE4]">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="rounded-none border border-white/[0.09] bg-[#121715] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
                {tx('Seguimiento en tiempo real', 'Real-Time Tracking')}
              </span>
              <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
                {tx('Mis solicitudes', 'My Applications')}
              </h1>
              <p className="text-xs sm:text-sm text-[#A0A8A3] mt-1">
                {tx(
                  'Monitorea qué clubes y visores han recibido tu ficha técnica o te han preseleccionado para pruebas.',
                  'Track which clubs and scouts have received your profile or shortlisted you for trials.'
                )}
              </p>
            </div>

            <div className="sm:border-l sm:border-white/[0.08] sm:pl-6 shrink-0">
              <span className="text-[11px] font-mono text-[#6D7671] uppercase tracking-wider block">
                {tx('Postulaciones', 'Applications')}
              </span>
              <span className="jl-display text-3xl sm:text-4xl font-bold text-[#ECEAE4] tabular-nums block mt-0.5">
                {applications.length}
              </span>
            </div>
          </div>
        </div>

        {/* Métrica Privada: Quién vio mi perfil — Pure Typographic KPIs */}
        {stats && (
          <div className="rounded-none border border-white/[0.09] bg-[#121715] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
                    {tx('Visitas a tu ficha deportiva', 'Profile Views')}
                  </h2>
                  <span className="px-2 py-0.5 rounded-none text-[10px] font-mono font-bold bg-[#0E1311] text-[#A0A8A3] border border-white/[0.09] uppercase">
                    {tx('Privado', 'Private')}
                  </span>
                </div>
                <p className="text-xs text-[#A0A8A3] mt-1">
                  {tx(
                    'Actividad registrada de clubes y reclutadores sobre tu expediente público.',
                    'Recorded activity from clubs and scouts viewing your public profile.'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-2 divide-x divide-white/[0.08] border border-white/[0.08] bg-[#0E1311] shrink-0">
                <div className="px-4 py-2.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#6D7671] block">
                    {tx('Últimos 7 días', 'Last 7 days')}
                  </span>
                  <span className="jl-display text-2xl font-bold tabular-nums text-[#22C55E] block mt-0.5">
                    {stats.weeklyViews}
                  </span>
                </div>
                <div className="px-4 py-2.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#6D7671] block">
                    {tx('Total histórico', 'All-time views')}
                  </span>
                  <span className="jl-display text-2xl font-bold tabular-nums text-[#ECEAE4] block mt-0.5">
                    {stats.totalViews}
                  </span>
                </div>
              </div>
            </div>

            {stats.recentScoutViews && stats.recentScoutViews.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/[0.08]">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671] block mb-2.5">
                  {tx('Clubes y reclutadores que abrieron tu ficha', 'Clubs & scouts who opened your profile')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {stats.recentScoutViews.map((sv, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-[#0E1311] border border-white/[0.09] text-xs text-[#ECEAE4]"
                    >
                      <Building className="w-3.5 h-3.5 text-[#6D7671]" />
                      <span className="font-semibold">{sv.club_name || sv.scout_name}</span>
                      {sv.is_verified && (
                        <span className="text-[#22C55E]" title={tx('Club Verificado', 'Verified Club')}>
                          <ShieldCheck className="w-3.5 h-3.5 inline" />
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Listado de Solicitudes */}
        {applications.length === 0 ? (
          <div className="rounded-none border border-white/[0.09] bg-[#121715] p-12 text-center space-y-4">
            <FileText className="w-10 h-10 text-[#6D7671] mx-auto" />
            <h3 className="jl-display text-lg font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx(
                'Aún no te has postulado a ninguna convocatoria',
                'You have not applied to any listings yet'
              )}
            </h3>
            <p className="text-xs sm:text-sm text-[#A0A8A3] max-w-md mx-auto">
              {tx(
                'Explora las búsquedas abiertas para tu posición y postúlate en un clic con tu ficha técnica.',
                'Browse open trials and vacancies for your position and apply in one click with your digital profile.'
              )}
            </p>
            <Link
              href="/empleos"
              className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors inline-flex items-center gap-2"
            >
              {tx('Explorar convocatorias activas', 'Browse active listings')}
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.08] border border-white/[0.09] bg-[#121715]">
            {applications.map((app) => {
              const statusCfg = APPLICATION_STATUS_CONFIG[app.status] || APPLICATION_STATUS_CONFIG.recibido;
              const statusLoc = translateApplicationStatus(app.status, locale);
              const formattedDate = formatDateTimeAR(app.created_at, '', locale);
              const statusColor =
                app.status === 'preseleccionado'
                  ? 'border-[#22C55E]/40 text-[#22C55E]'
                  : app.status === 'descartado'
                  ? 'border-rose-400/40 text-rose-400'
                  : app.status === 'revision'
                  ? 'border-amber-400/40 text-amber-400'
                  : 'border-white/[0.12] text-[#A0A8A3]';

              return (
                <div
                  key={app.id}
                  data-testid={`card-application-${app.id}`}
                  className="p-5 sm:p-6 hover:bg-[#161D1A] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-none text-[11px] font-mono font-bold border bg-[#0E1311] ${statusColor}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dotClass}`} />
                        <span>{statusLoc.label}</span>
                      </span>

                      <span className="text-xs text-[#6D7671] font-mono">
                        {tx(`Enviada el ${formattedDate}`, `Submitted on ${formattedDate}`)}
                      </span>
                    </div>

                    <div>
                      <h3 className="jl-display font-bold text-[#ECEAE4] text-lg sm:text-xl tracking-[-0.02em]">
                        {app.job.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#A0A8A3] font-mono mt-1">
                        <span className="flex items-center gap-1.5 font-semibold text-[#ECEAE4]">
                          <Building className="w-3.5 h-3.5 text-[#6D7671]" />
                          <span>
                            {app.job.club_name || app.job.organization_name || tx('Club Oficial', 'Official Club')}
                          </span>
                        </span>

                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#6D7671]" />
                          <span>
                            {(app.job as any).locationCity || (app.job as any).location_city},{' '}
                            {(app.job as any).locationCountry || (app.job as any).location_country}
                          </span>
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-[#A0A8A3]">
                      {statusLoc.description}
                    </p>

                    {app.cover_message && (
                      <p className="text-xs text-[#A0A8A3] italic bg-[#0E1311] p-2.5 rounded-none border border-white/[0.08] max-w-xl">
                        {tx('Tu nota:', 'Your note:')} &ldquo;{app.cover_message}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-white/[0.08] shrink-0">
                    <Link
                      href={`/empleos/${app.job_offer_id}`}
                      className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#ECEAE4] hover:text-[#0A0D0C] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{tx('Ver convocatoria', 'View listing')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
