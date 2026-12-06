'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  translatePosition,
  translateJobStatus,
  translateScoutType,
  translateStaffDepartment,
} from '@/i18n/football-taxonomy';
import { adminApi } from '../../lib/api';
import { STAFF_DEPARTMENTS } from '../../constants/staff-departments';
import {
  AlertTriangle,
  PauseCircle,
  PlayCircle,
  XCircle,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  Search,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { locale, isEn, tx } = useLanguage();
  const [data, setData] = useState<{
    stats: {
      totalUsers: number;
      totalPlayers: number;
      totalStaff: number;
      totalScouts: number;
      totalActiveJobs: number;
      pendingReports: number;
    };
    scouts: any[];
    jobs: any[];
    reports: any[];
    players: any[];
    staff: any[];
  } | null>(null);

  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filtros de Moderación en Panel Admin
  const [reportStatus, setReportStatus] = useState<string>('all');
  const [reportQuery, setReportQuery] = useState<string>('');
  const [scoutVerified, setScoutVerified] = useState<string>('all');
  const [scoutType, setScoutType] = useState<string>('all');
  const [scoutQuery, setScoutQuery] = useState<string>('');
  const [jobStatus, setJobStatus] = useState<string>('all');
  const [jobQuery, setJobQuery] = useState<string>('');
  const [playerQuery, setPlayerQuery] = useState<string>('');
  const [staffQuery, setStaffQuery] = useState<string>('');
  const [staffDepartment, setStaffDepartment] = useState<string>('all');

  const [activeTab, setActiveTab] = useState<'overview' | 'players' | 'staff' | 'reports' | 'scouts' | 'jobs'>('overview');

  const loadOverview = async () => {
    setLoadingData(true);
    setError(null);
    try {
      const res = await adminApi.getOverview({
        reportStatus,
        reportQuery: reportQuery.trim() || undefined,
        scoutVerified,
        scoutType,
        scoutQuery: scoutQuery.trim() || undefined,
        jobStatus,
        jobQuery: jobQuery.trim() || undefined,
        playerQuery: playerQuery.trim() || undefined,
        staffQuery: staffQuery.trim() || undefined,
        staffDepartment: staffDepartment !== 'all' ? staffDepartment : undefined,
      });
      if (res.data) {
        setData(res.data);
      }
    } catch (err: any) {
      setError(
        err.message ||
          tx('No se pudo cargar el panel de administración', 'Could not load the admin dashboard')
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadOverview();
    } else if (!isLoading) {
      setLoadingData(false);
    }
  }, [
    isAuthenticated,
    user,
    isLoading,
    reportStatus,
    reportQuery,
    scoutVerified,
    scoutType,
    scoutQuery,
    jobStatus,
    jobQuery,
    playerQuery,
    staffQuery,
    staffDepartment,
  ]);

  const renderScoutTypeText = (rawType?: string | null) => {
    if (!rawType) return '';
    if (!isEn) return rawType;
    if (rawType === 'independiente') return 'Coach / Independent Scout';
    if (rawType === 'club_oficial') return 'Official Football Club';
    if (rawType === 'agencia') return 'Agent / Intermediary';
    return translateScoutType(rawType, locale).label;
  };

  const renderReportStatusBadge = (status?: string | null) => {
    if (status === 'pending') return tx('Pendiente', 'Pending');
    if (status === 'resolved') return tx('Resuelto', 'Resolved');
    if (status === 'dismissed') return tx('Desestimado', 'Dismissed');
    return status || '';
  };

  if (isLoading || loadingData) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[#6D7671]">
        {tx('Cargando panel de administración...', 'Loading admin dashboard...')}
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="max-w-lg w-full p-8 bg-[#121715] text-[#ECEAE4] border border-white/[0.09] rounded-none text-center">
          <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
          <h1 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Acceso restringido a administradores', 'Administrator Access Only')}
          </h1>
          <p className="text-xs text-[#A0A8A3] mt-2 leading-relaxed">
            {tx(
              'Inicia sesión con una cuenta de rol administrador autorizada para moderar clubes, futbolistas, staff y convocatorias.',
              'Sign in with an authorized administrator account to moderate clubs, players, coaching staff, and listings.'
            )}
          </p>
        </div>
      </div>
    );
  }

  const handleToggleVerify = async (scoutId: string, currentVerified: boolean) => {
    try {
      await adminApi.toggleScoutVerification(scoutId, !currentVerified);
      setFeedback(
        tx(
          'Estado de verificación del club actualizado.',
          'Club verification status updated.'
        )
      );
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleModerateJob = async (jobId: string, status: 'active' | 'paused' | 'closed') => {
    try {
      await adminApi.moderateJobStatus(jobId, status);
      setFeedback(
        tx(
          `Convocatoria actualizada a ${translateJobStatus(status, 'es')}.`,
          `Listing updated to ${translateJobStatus(status, 'en')}.`
        )
      );
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleResolveReport = async (
    reportId: string,
    status: 'resolved' | 'dismissed',
    pauseJob: boolean
  ) => {
    try {
      await adminApi.resolveReport(reportId, status, pauseJob);
      setFeedback(tx('Reporte procesado exitosamente.', 'Report processed successfully.'));
      await loadOverview();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const reportsCount = data?.reports?.length || 0;
  const scoutsCount = data?.scouts?.length || 0;
  const jobsCount = data?.jobs?.length || 0;
  const playersCount = data?.players?.length || 0;
  const staffCount = data?.staff?.length || 0;

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="border-b border-white/[0.09] pb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
              {tx('Panel de control y moderación', 'Control Panel & Moderation')}
            </span>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx('Administración de Jugador Libre', 'Jugador Libre Backoffice')}
            </h1>
          </div>
        </div>

        {feedback && (
          <div className="p-4 rounded-none bg-[#121715] border border-[#22C55E]/40 text-[#ECEAE4] text-xs font-medium flex items-center justify-between">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)} className="text-[#A0A8A3] hover:text-[#ECEAE4] font-bold">
              ✕
            </button>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-none bg-[#121715] border border-rose-400/40 text-rose-400 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Tarjetas de Métricas Generales — Pure Typography KPIs */}
        {data && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border border-white/[0.09] bg-[#121715] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
            <div className="p-5">
              <span className="text-[11px] text-[#6D7671] font-mono uppercase tracking-wider block">
                {tx('Usuarios', 'Users')}
              </span>
              <div className="jl-display text-3xl font-bold tabular-nums text-[#ECEAE4] mt-1.5">
                {data.stats.totalUsers}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('players')}
              className="p-5 text-left hover:bg-[#161D1A] transition-colors cursor-pointer"
            >
              <span className="text-[11px] text-[#6D7671] font-mono uppercase tracking-wider block">
                {tx('Futbolistas', 'Players')}
              </span>
              <div className="jl-display text-3xl font-bold tabular-nums text-[#ECEAE4] mt-1.5">
                {data.stats.totalPlayers}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('staff')}
              className="p-5 text-left hover:bg-[#161D1A] transition-colors cursor-pointer"
            >
              <span className="text-[11px] text-[#6D7671] font-mono uppercase tracking-wider block">
                {tx('Staff / DTs', 'Staff / Coaches')}
              </span>
              <div className="jl-display text-3xl font-bold tabular-nums text-[#ECEAE4] mt-1.5">
                {data.stats.totalStaff || staffCount}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('scouts')}
              className="p-5 text-left hover:bg-[#161D1A] transition-colors cursor-pointer"
            >
              <span className="text-[11px] text-[#6D7671] font-mono uppercase tracking-wider block">
                {tx('Clubes / scouts', 'Clubs / Scouts')}
              </span>
              <div className="jl-display text-3xl font-bold tabular-nums text-[#ECEAE4] mt-1.5">
                {data.stats.totalScouts}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('jobs')}
              className="p-5 text-left hover:bg-[#161D1A] transition-colors cursor-pointer"
            >
              <span className="text-[11px] text-[#6D7671] font-mono uppercase tracking-wider block">
                {tx('Convocatorias', 'Listings')}
              </span>
              <div className="jl-display text-3xl font-bold tabular-nums text-[#22C55E] mt-1.5">
                {data.stats.totalActiveJobs}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className="p-5 text-left hover:bg-[#161D1A] transition-colors cursor-pointer"
            >
              <span className="text-[11px] text-[#6D7671] font-mono uppercase tracking-wider block">
                {tx('Reportes', 'Reports')}
              </span>
              <div
                className={`jl-display text-3xl font-bold tabular-nums mt-1.5 ${
                  data.stats.pendingReports > 0 ? 'text-amber-400' : 'text-[#ECEAE4]'
                }`}
              >
                {data.stats.pendingReports}
              </div>
            </button>
          </div>
        )}

        {/* MÓDULOS DE GESTIÓN EN TARJETAS ARQUITECTÓNICAS */}
        <div className="space-y-4">
          <div>
            <h2 className="jl-display text-lg font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx('Módulos de gestión', 'Management Modules')}
            </h2>
            <p className="text-xs text-[#A0A8A3]">
              {tx(
                'Administra futbolistas, profesionales de staff, clubes, convocatorias y reportes en sus vistas dedicadas.',
                'Manage players, coaching staff, clubs, trial listings, and abuse reports in their dedicated views.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              href="/admin/jugadores"
              className="group block p-6 bg-[#121715] border border-white/[0.09] hover:border-white/[0.25] hover:bg-[#161D1A] rounded-none transition-colors text-left"
            >
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                  {tx('01 · Talento', '01 · Talent')}
                </span>
                <span className="font-mono text-xs font-bold text-[#ECEAE4] tabular-nums">
                  {playersCount} {playersCount === 1 ? tx('jugador', 'player') : tx('jugadores', 'players')}
                </span>
              </div>
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em] group-hover:text-[#22C55E] transition-colors">
                {tx('Directorio de futbolistas', 'Player Directory')}
              </h3>
              <p className="text-xs text-[#A0A8A3] mt-2 leading-relaxed">
                {tx(
                  'Supervisa fichas deportivas, datos antropométricos, posiciones, videos y estado de búsqueda activa.',
                  'Monitor player profiles, physical attributes, positions, highlight videos, and active search status.'
                )}
              </p>
              <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-semibold text-[#ECEAE4]">
                <span>{tx('Abrir módulo', 'Open module')}</span>
                <ArrowRight className="w-4 h-4 text-[#6D7671] group-hover:text-[#22C55E] transition-colors" />
              </div>
            </Link>

            <Link
              href="/admin/profesionales"
              className="group block p-6 bg-[#121715] border border-white/[0.09] hover:border-white/[0.25] hover:bg-[#161D1A] rounded-none transition-colors text-left"
            >
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                  {tx('02 · Cuerpo técnico', '02 · Coaching Staff')}
                </span>
                <span className="font-mono text-xs font-bold text-[#ECEAE4] tabular-nums">
                  {staffCount}{' '}
                  {staffCount === 1 ? tx('profesional', 'professional') : tx('profesionales', 'professionals')}
                </span>
              </div>
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em] group-hover:text-[#22C55E] transition-colors">
                {tx('Staff y profesionales', 'Staff & Specialists')}
              </h3>
              <p className="text-xs text-[#A0A8A3] mt-2 leading-relaxed">
                {tx(
                  'Supervisa directores técnicos, preparadores físicos, analistas, kinesiólogos, utileros y abogados.',
                  'Supervise head coaches, fitness coaches, analysts, physiotherapists, kit managers, and sports lawyers.'
                )}
              </p>
              <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-semibold text-[#ECEAE4]">
                <span>{tx('Abrir módulo', 'Open module')}</span>
                <ArrowRight className="w-4 h-4 text-[#6D7671] group-hover:text-[#22C55E] transition-colors" />
              </div>
            </Link>

            <Link
              href="/admin/verificacion"
              className="group block p-6 bg-[#121715] border border-white/[0.09] hover:border-white/[0.25] hover:bg-[#161D1A] rounded-none transition-colors text-left"
            >
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                  {tx('03 · Legitimidad', '03 · Legitimacy')}
                </span>
                <span className="font-mono text-xs font-bold text-[#ECEAE4] tabular-nums">
                  {scoutsCount}{' '}
                  {scoutsCount === 1 ? tx('institución', 'organization') : tx('instituciones', 'organizations')}
                </span>
              </div>
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em] group-hover:text-[#22C55E] transition-colors">
                {tx('Verificación institucional', 'Institutional Verification')}
              </h3>
              <p className="text-xs text-[#A0A8A3] mt-2 leading-relaxed">
                {tx(
                  'Valida clubes, academias y agencias para otorgar o revocar el sello de confianza verificado.',
                  'Verify clubs, academies, and agencies to grant or revoke the official verified trust badge.'
                )}
              </p>
              <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-semibold text-[#ECEAE4]">
                <span>{tx('Abrir módulo', 'Open module')}</span>
                <ArrowRight className="w-4 h-4 text-[#6D7671] group-hover:text-[#22C55E] transition-colors" />
              </div>
            </Link>

            <Link
              href="/admin/convocatorias"
              className="group block p-6 bg-[#121715] border border-white/[0.09] hover:border-white/[0.25] hover:bg-[#161D1A] rounded-none transition-colors text-left"
            >
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                  {tx('04 · Publicaciones', '04 · Listings')}
                </span>
                <span className="font-mono text-xs font-bold text-[#ECEAE4] tabular-nums">
                  {jobsCount} {jobsCount === 1 ? tx('convocatoria', 'listing') : tx('convocatorias', 'listings')}
                </span>
              </div>
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em] group-hover:text-[#22C55E] transition-colors">
                {tx('Convocatorias', 'Trials & Vacancies')}
              </h3>
              <p className="text-xs text-[#A0A8A3] mt-2 leading-relaxed">
                {tx(
                  'Supervisa pruebas abiertas y búsquedas activas, suspende publicaciones o reactiva vacantes.',
                  'Monitor open trials and active vacancies, pause flagged postings, or reactivate listings.'
                )}
              </p>
              <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-semibold text-[#ECEAE4]">
                <span>{tx('Abrir módulo', 'Open module')}</span>
                <ArrowRight className="w-4 h-4 text-[#6D7671] group-hover:text-[#22C55E] transition-colors" />
              </div>
            </Link>

            <Link
              href="/admin/reportes"
              className="group block p-6 bg-[#121715] border border-white/[0.09] hover:border-white/[0.25] hover:bg-[#161D1A] rounded-none transition-colors text-left"
            >
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                  {tx('05 · Auditoría', '05 · Audit')}
                </span>
                <span className={`font-mono text-xs font-bold tabular-nums ${reportsCount > 0 ? 'text-amber-400' : 'text-[#ECEAE4]'}`}>
                  {reportsCount} {reportsCount === 1 ? tx('registro', 'report') : tx('registros', 'reports')}
                </span>
              </div>
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em] group-hover:text-[#22C55E] transition-colors">
                {tx('Reportes y denuncias', 'Reports & Moderation')}
              </h3>
              <p className="text-xs text-[#A0A8A3] mt-2 leading-relaxed">
                {tx(
                  'Audita y resuelve denuncias por irregularidades, cobro indebido o publicaciones sospechosas.',
                  'Audit and resolve user reports regarding irregularities, improper fees, or suspicious listings.'
                )}
              </p>
              <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-semibold text-[#ECEAE4]">
                <span>{tx('Abrir módulo', 'Open module')}</span>
                <ArrowRight className="w-4 h-4 text-[#6D7671] group-hover:text-[#22C55E] transition-colors" />
              </div>
            </Link>

            <Link
              href="/admin/publicidad"
              className="group block p-6 bg-[#121715] border border-[#22C55E]/30 hover:border-[#22C55E] hover:bg-[#161D1A] rounded-none transition-colors text-left"
            >
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#22C55E]">
                  {tx('06 · Monetización', '06 · Direct Ads')}
                </span>
                <span className="font-mono text-xs font-bold text-[#ECEAE4]">
                  Mercado Pago
                </span>
              </div>
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em] group-hover:text-[#22C55E] transition-colors">
                {tx('Publicidad Directa & Sponsors', 'Direct Ads & Sponsors')}
              </h3>
              <p className="text-xs text-[#A0A8A3] mt-2 leading-relaxed">
                {tx(
                  'Aprobá o rechazá banners pagos (728x90 / 320x100 / 300x250), revisá recaudación y creá campañas manuales.',
                  'Approve or reject paid banners, inspect revenue, and create manual sponsor campaigns.'
                )}
              </p>
              <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-semibold text-[#22C55E]">
                <span>{tx('Moderar anuncios', 'Moderate ads')}</span>
                <ArrowRight className="w-4 h-4 text-[#22C55E] transition-colors" />
              </div>
            </Link>
          </div>
        </div>

        {/* VISTA RÁPIDA / COMPATIBILIDAD CON FILTROS INTEGRADOS */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
                {tx('Vista previa inmediata', 'Live Quick Preview')}
              </h3>
              <p className="text-xs text-[#A0A8A3]">
                {tx(
                  'Revisa y filtra los registros en vivo sin salir del panel principal.',
                  'Inspect and filter live records directly from the main dashboard.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('players')}
                className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors ${
                  activeTab === 'players'
                    ? 'bg-[#22C55E] text-[#0A0D0C] font-bold'
                    : 'border border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
                }`}
              >
                {tx('Futbolistas', 'Players')} ({playersCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('staff')}
                className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors ${
                  activeTab === 'staff'
                    ? 'bg-[#22C55E] text-[#0A0D0C] font-bold'
                    : 'border border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
                }`}
              >
                {tx('Staff', 'Staff')} ({staffCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('scouts')}
                className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors ${
                  activeTab === 'scouts'
                    ? 'bg-[#22C55E] text-[#0A0D0C] font-bold'
                    : 'border border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
                }`}
              >
                {tx('Clubes', 'Clubs')} ({scoutsCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('jobs')}
                className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors ${
                  activeTab === 'jobs'
                    ? 'bg-[#22C55E] text-[#0A0D0C] font-bold'
                    : 'border border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
                }`}
              >
                {tx('Convocatorias', 'Listings')} ({jobsCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reports')}
                className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors ${
                  activeTab === 'reports'
                    ? 'bg-[#22C55E] text-[#0A0D0C] font-bold'
                    : 'border border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
                }`}
              >
                {tx('Reportes', 'Reports')} ({reportsCount})
              </button>
              {activeTab !== 'overview' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="px-2.5 py-1.5 text-xs font-mono text-[#6D7671] hover:text-[#ECEAE4] ml-1"
                >
                  {tx('Ocultar', 'Hide')}
                </button>
              )}
            </div>
          </div>

          {/* Sección Futbolistas */}
          {activeTab === 'players' && (
            <div className="bg-[#0E1311] text-[#ECEAE4] border border-white/[0.09] rounded-none p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#ECEAE4] text-sm">
                    {tx('Futbolistas registrados', 'Registered players')}
                  </span>
                  <Link href="/admin/jugadores" className="text-xs text-[#22C55E] hover:underline inline-flex items-center gap-1 font-semibold">
                    <span>{tx('Abrir página completa', 'Open full page')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6D7671]" />
                  <input
                    type="text"
                    value={playerQuery}
                    onChange={(e) => setPlayerQuery(e.target.value)}
                    placeholder={tx('Buscar futbolista...', 'Search player...')}
                    className="pl-8 pr-3 py-1.5 text-xs bg-[#121715] border border-white/[0.12] rounded-none text-[#ECEAE4] w-52 focus:outline-none focus:border-white/[0.3]"
                  />
                </div>
              </div>

              {data?.players && data.players.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.players.slice(0, 6).map((p) => {
                    const fullName =
                      `${p.first_name || ''} ${p.last_name || ''}`.trim() || tx('Sin Nombre', 'Unnamed');
                    return (
                      <div
                        key={p.id}
                        className="p-3.5 rounded-none bg-[#121715] border border-white/[0.08] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {p.avatar_url ? (
                            <img src={p.avatar_url} alt="" className="w-10 h-10 rounded-none object-cover bg-[#0E1311] border border-white/[0.12] shrink-0" />
                          ) : (
                            <div className="w-10 h-10 rounded-none bg-[#0E1311] border border-white/[0.12] flex items-center justify-center font-bold text-[#A0A8A3] text-xs shrink-0">
                              {fullName.charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-[#ECEAE4] truncate">{fullName}</h4>
                            <span className="text-[11px] text-[#A0A8A3] block truncate">
                              {p.primary_position
                                ? translatePosition(p.primary_position, locale)
                                : tx('Sin posición', 'No position')}
                            </span>
                            {p.email && <span className="text-[10px] text-[#6D7671] font-mono block truncate">{p.email}</span>}
                          </div>
                        </div>
                        <Link
                          href={`/perfil/${p.id}`}
                          target="_blank"
                          className="text-xs font-semibold text-[#ECEAE4] hover:text-[#22C55E] shrink-0 transition-colors"
                        >
                          {tx('Ver ficha', 'View profile')}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#6D7671]">
                  {tx('No hay futbolistas que coincidan con la búsqueda.', 'No players match the search query.')}
                </p>
              )}

              {data?.players && data.players.length > 6 && (
                <div className="text-center pt-2">
                  <Link href="/admin/jugadores" className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs inline-block transition-colors">
                    {tx(
                      `Ver todos los ${data.players.length} futbolistas en su página dedicada →`,
                      `View all ${data.players.length} players on the dedicated page →`
                    )}
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Sección Staff y Profesionales */}
          {activeTab === 'staff' && (
            <div className="bg-[#0E1311] text-[#ECEAE4] border border-white/[0.09] rounded-none p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#ECEAE4] text-sm">
                    {tx('Staff profesional', 'Professional staff')}
                  </span>
                  <Link href="/admin/profesionales" className="text-xs text-[#22C55E] hover:underline inline-flex items-center gap-1 font-semibold">
                    <span>{tx('Abrir página completa', 'Open full page')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6D7671]" />
                    <input
                      type="text"
                      value={staffQuery}
                      onChange={(e) => setStaffQuery(e.target.value)}
                      placeholder={tx('Buscar staff...', 'Search staff...')}
                      className="pl-8 pr-3 py-1.5 text-xs bg-[#121715] border border-white/[0.12] rounded-none text-[#ECEAE4] w-44 focus:outline-none focus:border-white/[0.3]"
                    />
                  </div>
                  <select
                    value={staffDepartment}
                    onChange={(e) => setStaffDepartment(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#121715] border border-white/[0.12] rounded-none text-[#ECEAE4] focus:outline-none focus:border-white/[0.3]"
                  >
                    <option value="all">{tx('Departamentos', 'Departments')}</option>
                    {STAFF_DEPARTMENTS.map((dept) => (
                      <option key={dept.id} value={dept.name}>
                        {translateStaffDepartment(dept, locale).shortName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {data?.staff && data.staff.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.staff.slice(0, 6).map((s) => {
                    const fullName =
                      `${s.first_name || ''} ${s.last_name || ''}`.trim() || tx('Sin Nombre', 'Unnamed');
                    return (
                      <div
                        key={s.id}
                        className="p-3.5 rounded-none bg-[#121715] border border-white/[0.08] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {s.avatar_url ? (
                            <img src={s.avatar_url} alt="" className="w-10 h-10 rounded-none object-cover bg-[#0E1311] border border-white/[0.12] shrink-0" />
                          ) : (
                            <div className="w-10 h-10 rounded-none bg-[#0E1311] border border-white/[0.12] flex items-center justify-center font-bold text-[#A0A8A3] text-xs shrink-0">
                              {fullName.charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-[#ECEAE4] truncate">{fullName}</h4>
                            <span className="text-[11px] text-[#A0A8A3] block truncate">
                              {s.primary_position
                                ? translatePosition(s.primary_position, locale)
                                : tx('Especialidad', 'Specialization')}
                            </span>
                            {s.staff_department && (
                              <span className="text-[10px] text-[#6D7671] block truncate">
                                {translateStaffDepartment(s.staff_department, locale).name}
                              </span>
                            )}
                          </div>
                        </div>
                        <Link
                          href={`/perfil/${s.id}`}
                          target="_blank"
                          className="text-xs font-semibold text-[#ECEAE4] hover:text-[#22C55E] shrink-0 transition-colors"
                        >
                          {tx('Ver ficha', 'View profile')}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#6D7671]">
                  {tx('No hay profesionales que coincidan con la búsqueda.', 'No professionals match the search query.')}
                </p>
              )}

              {data?.staff && data.staff.length > 6 && (
                <div className="text-center pt-2">
                  <Link href="/admin/profesionales" className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs inline-block transition-colors">
                    {tx(
                      `Ver todos los ${data.staff.length} profesionales en su página dedicada →`,
                      `View all ${data.staff.length} professionals on the dedicated page →`
                    )}
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Sección Clubes */}
          {activeTab === 'scouts' && (
            <div className="bg-[#0E1311] text-[#ECEAE4] border border-white/[0.09] rounded-none p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#ECEAE4] text-sm">
                    {tx('Filtros de clubes y scouts', 'Club & scout filters')}
                  </span>
                  <Link href="/admin/verificacion" className="text-xs text-[#22C55E] hover:underline inline-flex items-center gap-1 font-semibold">
                    <span>{tx('Abrir página completa', 'Open full page')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={scoutQuery}
                    onChange={(e) => setScoutQuery(e.target.value)}
                    placeholder={tx('Buscar institución o ciudad...', 'Search organization or city...')}
                    data-testid="admin-filter-scout-query"
                    className="form-control h-9 text-xs rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] w-44"
                  />
                  <select
                    value={scoutVerified}
                    onChange={(e) => setScoutVerified(e.target.value)}
                    data-testid="admin-filter-scout-verified"
                    className="form-select h-9 text-xs rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] w-auto"
                  >
                    <option value="all">{tx('Verificación: Todos', 'Verification: All')}</option>
                    <option value="verified">{tx('Solo Verificados', 'Verified Only')}</option>
                    <option value="unverified">{tx('Sin Verificar', 'Unverified')}</option>
                  </select>
                  <select
                    value={scoutType}
                    onChange={(e) => setScoutType(e.target.value)}
                    data-testid="admin-filter-scout-type"
                    className="form-select h-9 text-xs rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] w-auto"
                  >
                    <option value="all">{tx('Tipos: Todos', 'Types: All')}</option>
                    <option value="club_oficial">{tx('Club Oficial', 'Official Club')}</option>
                    <option value="academia">{tx('Academia', 'Academy')}</option>
                    <option value="agente">{tx('Agente / Scout', 'Agent / Scout')}</option>
                  </select>
                </div>
              </div>

              {data?.scouts && data.scouts.length > 0 ? (
                <div className="divide-y divide-white/[0.08] border border-white/[0.08]">
                  {data.scouts.slice(0, 5).map((scout) => (
                    <div
                      key={scout.id}
                      className="p-3.5 bg-[#121715] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/club/${scout.id}`}
                            target="_blank"
                            className="font-bold text-[#ECEAE4] hover:text-[#22C55E] text-sm transition-colors"
                          >
                            {scout.organization_name}
                          </Link>
                          {scout.is_verified ? (
                            <span className="px-2 py-0.5 rounded-none text-[10px] font-mono uppercase font-bold bg-[#0E1311] text-[#22C55E] border border-[#22C55E]/30 flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              <span>{tx('Verificado', 'Verified')}</span>
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-none text-[10px] font-mono uppercase font-bold bg-[#0E1311] border border-white/[0.09] text-[#6D7671]">
                              {tx('Sin verificar', 'Unverified')}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#A0A8A3] mt-0.5">
                          {renderScoutTypeText(scout.scout_type)} · {scout.city}, {scout.country}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          href={`/club/${scout.id}`}
                          target="_blank"
                          data-testid={`admin-view-club-${scout.id}`}
                          className="px-3 py-1.5 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] hover:text-[#22C55E] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <span>{tx('Ver perfil', 'View profile')}</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleVerify(scout.id, scout.is_verified)}
                          className={`px-3.5 py-1.5 rounded-none text-xs font-bold transition-colors ${
                            scout.is_verified
                              ? 'border border-rose-400/40 bg-[#0E1311] text-rose-400 hover:bg-rose-950/30'
                              : 'bg-[#22C55E] text-[#0A0D0C] hover:bg-[#ECEAE4]'
                          }`}
                        >
                          {scout.is_verified
                            ? tx('Revocar verificación', 'Revoke verification')
                            : tx('Verificar institución', 'Verify organization')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6D7671]">
                  {tx('No hay instituciones que coincidan con el filtro.', 'No organizations match the selected filter.')}
                </p>
              )}

              {data?.scouts && data.scouts.length > 5 && (
                <div className="text-center pt-2">
                  <Link href="/admin/verificacion" className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs inline-block transition-colors">
                    {tx(
                      `Ver todos los ${data.scouts.length} clubes en su página dedicada →`,
                      `View all ${data.scouts.length} clubs on the dedicated page →`
                    )}
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Sección Convocatorias */}
          {activeTab === 'jobs' && (
            <div className="bg-[#0E1311] text-[#ECEAE4] border border-white/[0.09] rounded-none p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#ECEAE4] text-sm">
                    {tx('Filtros de convocatorias', 'Listing filters')}
                  </span>
                  <Link href="/admin/convocatorias" className="text-xs text-[#22C55E] hover:underline inline-flex items-center gap-1 font-semibold">
                    <span>{tx('Abrir página completa', 'Open full page')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={jobQuery}
                    onChange={(e) => setJobQuery(e.target.value)}
                    placeholder={tx('Buscar convocatoria o puesto...', 'Search listing or role...')}
                    data-testid="admin-filter-job-query"
                    className="form-control h-9 text-xs rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] w-44"
                  />
                  <select
                    value={jobStatus}
                    onChange={(e) => setJobStatus(e.target.value)}
                    data-testid="admin-filter-job-status"
                    className="form-select h-9 text-xs rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] w-auto"
                  >
                    <option value="all">{tx('Todos los estados', 'All statuses')}</option>
                    <option value="active">{tx('Activas', 'Active')}</option>
                    <option value="paused">{tx('Pausadas', 'Paused')}</option>
                    <option value="closed">{tx('Cerradas', 'Closed')}</option>
                  </select>
                </div>
              </div>

              {data?.jobs && data.jobs.length > 0 ? (
                <div className="divide-y divide-white/[0.08] border border-white/[0.08]">
                  {data.jobs.slice(0, 5).map((job) => (
                    <div
                      key={job.id}
                      className="p-3.5 bg-[#121715] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#ECEAE4] text-sm">{job.title}</span>
                          <span
                            className={`px-2 py-0.5 rounded-none text-[10px] font-mono uppercase font-bold border bg-[#0E1311] ${
                              job.status === 'active'
                                ? 'text-[#22C55E] border-[#22C55E]/30'
                                : job.status === 'paused'
                                ? 'text-amber-400 border-amber-400/30'
                                : 'text-[#6D7671] border-white/[0.09]'
                            }`}
                          >
                            {translateJobStatus(job.status, locale)}
                          </span>
                        </div>
                        <p className="text-xs text-[#A0A8A3] mt-0.5">
                          {translatePosition(job.position_sought, locale)} · {job.location_city}, {job.location_country}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {job.status === 'active' ? (
                          <button
                            type="button"
                            onClick={() => handleModerateJob(job.id, 'paused')}
                            className="px-3 py-1.5 rounded-none border border-amber-400/30 bg-[#0E1311] hover:bg-[#161D1A] text-amber-400 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                            <span>{tx('Pausar', 'Pause')}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleModerateJob(job.id, 'active')}
                            className="px-3 py-1.5 rounded-none border border-[#22C55E]/30 bg-[#0E1311] hover:bg-[#161D1A] text-[#22C55E] text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>{tx('Activar', 'Activate')}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleModerateJob(job.id, 'closed')}
                          className="px-3 py-1.5 rounded-none border border-rose-400/30 bg-[#0E1311] hover:bg-[#161D1A] text-rose-400 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{tx('Cerrar', 'Close')}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6D7671]">
                  {tx('No hay convocatorias que coincidan con el filtro.', 'No listings match the selected filter.')}
                </p>
              )}

              {data?.jobs && data.jobs.length > 5 && (
                <div className="text-center pt-2">
                  <Link href="/admin/convocatorias" className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs inline-block transition-colors">
                    {tx(
                      `Ver todas las ${data.jobs.length} convocatorias en su página dedicada →`,
                      `View all ${data.jobs.length} listings on the dedicated page →`
                    )}
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Sección Reportes */}
          {activeTab === 'reports' && (
            <div className="bg-[#0E1311] text-[#ECEAE4] border border-white/[0.09] rounded-none p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#ECEAE4] text-sm">
                    {tx('Filtros de reportes', 'Report filters')}
                  </span>
                  <Link href="/admin/reportes" className="text-xs text-[#22C55E] hover:underline inline-flex items-center gap-1 font-semibold">
                    <span>{tx('Abrir página completa', 'Open full page')}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={reportQuery}
                    onChange={(e) => setReportQuery(e.target.value)}
                    placeholder={tx('Buscar motivo o ID...', 'Search reason or ID...')}
                    data-testid="admin-filter-report-query"
                    className="form-control h-9 text-xs rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] w-44"
                  />
                  <select
                    value={reportStatus}
                    onChange={(e) => setReportStatus(e.target.value)}
                    data-testid="admin-filter-report-status"
                    className="form-select h-9 text-xs rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] w-auto"
                  >
                    <option value="all">{tx('Todos los estados', 'All statuses')}</option>
                    <option value="pending">{tx('Pendientes', 'Pending')}</option>
                    <option value="resolved">{tx('Resueltos', 'Resolved')}</option>
                    <option value="dismissed">{tx('Desestimados', 'Dismissed')}</option>
                  </select>
                </div>
              </div>

              {data?.reports && data.reports.length > 0 ? (
                <div className="divide-y divide-white/[0.08] border border-white/[0.08]">
                  {data.reports.slice(0, 5).map((rep) => (
                    <div
                      key={rep.id}
                      className="p-3.5 bg-[#121715] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-none text-[10px] font-mono uppercase font-bold border bg-[#0E1311] ${
                              rep.status === 'pending'
                                ? 'text-amber-400 border-amber-400/30'
                                : 'text-[#22C55E] border-[#22C55E]/30'
                            }`}
                          >
                            {renderReportStatusBadge(rep.status)}
                          </span>
                          <span className="text-xs font-mono text-[#6D7671]">
                            {tx('Oferta ID:', 'Listing ID:')} {rep.job_offer_id}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[#ECEAE4] mt-1">{rep.reason}</p>
                      </div>
                      {rep.status === 'pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleResolveReport(rep.id, 'resolved', true)}
                            className="px-3.5 py-1.5 rounded-none bg-rose-500 text-[#ECEAE4] hover:bg-rose-400 font-bold text-xs transition-colors"
                          >
                            {tx('Pausar oferta y resolver', 'Pause listing & resolve')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResolveReport(rep.id, 'dismissed', false)}
                            className="px-3.5 py-1.5 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs transition-colors"
                          >
                            {tx('Descartar', 'Dismiss')}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6D7671]">
                  {tx('No hay reportes que coincidan con el filtro seleccionado.', 'No reports match the selected filter.')}
                </p>
              )}

              {data?.reports && data.reports.length > 5 && (
                <div className="text-center pt-2">
                  <Link href="/admin/reportes" className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs inline-block transition-colors">
                    {tx(
                      `Ver todos los ${data.reports.length} reportes en su página dedicada →`,
                      `View all ${data.reports.length} reports on the dedicated page →`
                    )}
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
