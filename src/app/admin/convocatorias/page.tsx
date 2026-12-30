'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateJobStatus } from '@/i18n/football-taxonomy';
import { adminApi, jobApi } from '../../../lib/api';
import {
  Briefcase,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Search,
  Filter,
  RefreshCw,
  PlayCircle,
  PauseCircle,
  XCircle,
  Building,
  MapPin,
  Globe,
  Sparkles,
  Trash2,
} from 'lucide-react';

export default function AdminConvocatoriasPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { locale, tx } = useLanguage();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [jobStatus, setJobStatus] = useState<string>('all');
  const [jobQuery, setJobQuery] = useState<string>('');
  const [coverage, setCoverage] = useState<{
    totalActive: number;
    totalExpiredActive: number;
    byCountry: Array<{ country: string; count: number }>;
    byBranch: { masculino: number; femenino: number; staff: number };
    sourcesCount: number;
  } | null>(null);
  const [harvestRegion, setHarvestRegion] = useState<'all' | 'latam' | 'europe' | 'north_america' | 'brazil'>('all');
  const [runningHarvest, setRunningHarvest] = useState(false);
  const [runningMaintenance, setRunningMaintenance] = useState(false);

  const loadJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, covRes] = await Promise.all([
        adminApi.getOverview({
          jobStatus,
          jobQuery: jobQuery.trim() || undefined,
        }),
        jobApi.getGlobalCoverage().catch(() => null),
      ]);
      if (res.data) {
        setJobs(res.data.jobs || []);
      }
      if (covRes?.data) {
        setCoverage(covRes.data);
      }
    } catch (err: any) {
      setError(err.message || tx('Error al cargar convocatorias', 'Error loading listings'));
    } finally {
      setLoading(false);
    }
  };

  const handleRunMaintenance = async () => {
    setRunningMaintenance(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await jobApi.runMaintenance(true);
      if (res.data) {
        setFeedback(
          tx(
            `Mantenimiento completado: ${res.data.closedExpired} vencidas y ${res.data.closedBrokenLinks} enlaces caídos cerrados.`,
            `Maintenance completed: ${res.data.closedExpired} expired and ${res.data.closedBrokenLinks} broken links closed.`
          )
        );
        await loadJobs();
      }
    } catch (err: any) {
      setError(err?.message || tx('Error al ejecutar limpieza.', 'Error running cleanup.'));
    } finally {
      setRunningMaintenance(false);
    }
  };

  const handleRunHarvest = async () => {
    setRunningHarvest(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await jobApi.runHarvest({ region: harvestRegion });
      if (res.data) {
        setFeedback(
          tx(
            `Recolección (${harvestRegion}): ${res.data.createdCount} nuevas convocatorias publicadas (${res.data.skippedDuplicate} duplicados omitidos, ${res.data.skippedInvalidUrl} enlaces inválidos).`,
            `Harvest (${harvestRegion}): ${res.data.createdCount} new trials published (${res.data.skippedDuplicate} duplicates skipped, ${res.data.skippedInvalidUrl} invalid URLs).`
          )
        );
        await loadJobs();
      }
    } catch (err: any) {
      setError(err?.message || tx('Error al ejecutar recolección global.', 'Error running global harvest.'));
    } finally {
      setRunningHarvest(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadJobs();
    } else if (!isLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, user, isLoading, jobStatus, jobQuery]);

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[#6D7671]">
        <RefreshCw className="w-4 h-4 animate-spin mr-2 text-[#22C55E]" />
        {tx('Cargando convocatorias en moderación...', 'Loading listings for moderation...')}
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
          <p className="text-xs text-[#A0A8A3] mt-2">
            {tx(
              'Inicia sesión con una cuenta de rol administrador autorizada para moderar la plataforma.',
              'Sign in with an authorized administrator account to moderate the platform.'
            )}
          </p>
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs mt-5 inline-flex items-center gap-1.5 transition-colors"
          >
            {tx('Ir al inicio de sesión', 'Go to sign in')}
          </Link>
        </div>
      </div>
    );
  }

  const handleModerateJob = async (jobId: string, status: 'active' | 'paused' | 'closed') => {
    try {
      await adminApi.moderateJobStatus(jobId, status);
      setFeedback(
        tx(
          `Convocatoria actualizada a estado "${translateJobStatus(status, 'es').toUpperCase()}".`,
          `Listing updated to status "${translateJobStatus(status, 'en').toUpperCase()}".`
        )
      );
      await loadJobs();
    } catch (err: any) {
      setError(
        err.message || tx('Error al actualizar estado de la convocatoria.', 'Error updating listing status.')
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Barra de Navegación Superior */}
        <div className="border-b border-white/[0.09] pb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#6D7671] hover:text-[#ECEAE4] transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tx('Panel principal de administración', 'Main admin dashboard')}</span>
            </Link>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx('Convocatorias en moderación', 'Listings & Trials Moderation')}
            </h1>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {tx(
                'Supervisa ofertas masivas, activa publicaciones aprobadas, pausa o cierra pruebas.',
                'Supervise open trials and vacancies, activate approved postings, or pause/close listings.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={loadJobs}
            className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#A0A8A3]" />
            <span>{tx('Actualizar', 'Refresh')}</span>
          </button>
        </div>

        {feedback && (
          <div className="p-4 rounded-none bg-[#121715] border border-[#22C55E]/40 text-[#ECEAE4] text-xs font-medium flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
              <span>{feedback}</span>
            </div>
            <button type="button" onClick={() => setFeedback(null)} className="text-[#A0A8A3] hover:text-[#ECEAE4] font-bold">
              ✕
            </button>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-none bg-[#121715] border border-rose-400/40 text-rose-400 text-xs font-medium flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)} className="text-rose-400 font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Cobertura Global y Recolección Multi-País */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#22C55E] font-bold">
                <Globe className="w-4 h-4" />
                <span>{tx('Cobertura Global y Mantenimiento Automático', 'Global Coverage & Automated Maintenance')}</span>
              </div>
              <p className="text-xs text-[#A0A8A3] mt-1">
                {coverage
                  ? tx(
                      `${coverage.totalActive} activas vigentes (${coverage.byBranch.masculino} Masc · ${coverage.byBranch.femenino} Fem · ${coverage.byBranch.staff} Staff) · ${coverage.totalExpiredActive} vencidas por cerrar`,
                      `${coverage.totalActive} active listings (${coverage.byBranch.masculino} Men · ${coverage.byBranch.femenino} Women · ${coverage.byBranch.staff} Staff) · ${coverage.totalExpiredActive} expired pending cleanup`
                    )
                  : tx('Cargando cobertura por país...', 'Loading coverage by country...')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={harvestRegion}
                onChange={(e) => setHarvestRegion(e.target.value as any)}
                data-testid="admin-harvest-region"
                className="form-select h-9 text-xs rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] w-auto"
              >
                <option value="all">{tx('Todas las regiones', 'All regions')}</option>
                <option value="latam">{tx('LATAM Hispana', 'Hispanic LATAM')}</option>
                <option value="europe">{tx('España & Europa', 'Spain & Europe')}</option>
                <option value="north_america">{tx('México & EE.UU.', 'Mexico & USA')}</option>
                <option value="brazil">{tx('Brasil (Peneiras)', 'Brazil')}</option>
              </select>

              <button
                type="button"
                onClick={handleRunHarvest}
                disabled={runningHarvest}
                data-testid="btn-admin-harvest"
                className="h-9 px-3.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{runningHarvest ? tx('Recolectando...', 'Harvesting...') : tx('Recolectar fuentes', 'Harvest sources')}</span>
              </button>

              <button
                type="button"
                onClick={handleRunMaintenance}
                disabled={runningMaintenance}
                data-testid="btn-admin-maintenance"
                className="h-9 px-3.5 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5 text-amber-400" />
                <span>{runningMaintenance ? tx('Limpiando...', 'Cleaning...') : tx('Limpiar vencidas y links rotos', 'Clean expired & broken links')}</span>
              </button>
            </div>
          </div>

          {coverage && coverage.byCountry.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/[0.06]">
              {coverage.byCountry.map((item) => (
                <span
                  key={item.country}
                  className="px-2.5 py-1 bg-[#0E1311] border border-white/[0.09] text-[11px] font-mono text-[#ECEAE4]"
                >
                  {item.country}: <strong className="text-[#22C55E]">{item.count}</strong>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Filtros */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#6D7671]" />
              <span className="text-[11px] font-mono text-[#A0A8A3] uppercase tracking-wider font-bold tabular-nums">
                {tx(
                  `Filtros de convocatorias (${jobs.length} encontradas)`,
                  `Listing filters (${jobs.length} found)`
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6D7671] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={jobQuery}
                  onChange={(e) => setJobQuery(e.target.value)}
                  placeholder={tx(
                    'Buscar puesto, club, título o ciudad...',
                    'Search role, club, title, or city...'
                  )}
                  data-testid="admin-filter-job-query"
                  className="form-control h-9 pl-8 text-xs rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] w-full sm:w-60"
                />
              </div>
              <select
                value={jobStatus}
                onChange={(e) => setJobStatus(e.target.value)}
                data-testid="admin-filter-job-status"
                className="form-select h-9 text-xs rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] w-full sm:w-auto"
              >
                <option value="all">{tx('Todos los estados', 'All statuses')}</option>
                <option value="active">{tx('Activas (Públicas)', 'Active (Public)')}</option>
                <option value="paused">{tx('Pausadas (En revisión)', 'Paused (Under review)')}</option>
                <option value="closed">{tx('Cerradas', 'Closed')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Listado de Convocatorias */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none">
          {jobs && jobs.length > 0 ? (
            <div className="divide-y divide-white/[0.08]">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="p-5 hover:bg-[#161D1A] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="font-bold text-[#ECEAE4] text-sm flex items-center gap-2.5 flex-wrap">
                      <Link
                        href={`/empleos/${job.id}`}
                        target="_blank"
                        className="hover:text-[#22C55E] transition-colors"
                      >
                        {job.title}
                      </Link>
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

                    <div className="text-xs text-[#A0A8A3] flex flex-wrap items-center gap-2">
                      {job.scout?.organization_name && (
                        <>
                          <span className="flex items-center gap-1 text-[#ECEAE4] font-medium">
                            <Building className="w-3.5 h-3.5 text-[#6D7671]" />
                            {job.scout.organization_name}
                          </span>
                          <span className="text-[#6D7671]">·</span>
                        </>
                      )}
                      <span className="font-mono text-[#A0A8A3] bg-[#0E1311] border border-white/[0.09] px-2 py-0.5 rounded-none">
                        {translatePosition(job.position_sought, locale)}
                      </span>
                      <span className="text-[#6D7671]">·</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#6D7671]" />
                        {job.location_city}, {job.location_country}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {job.status !== 'active' && (
                      <button
                        type="button"
                        onClick={() => handleModerateJob(job.id, 'active')}
                        className="px-3 py-1.5 rounded-none border border-[#22C55E]/30 bg-[#0E1311] hover:bg-[#161D1A] text-[#22C55E] text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>{tx('Activar', 'Activate')}</span>
                      </button>
                    )}
                    {job.status !== 'paused' && (
                      <button
                        type="button"
                        onClick={() => handleModerateJob(job.id, 'paused')}
                        className="px-3 py-1.5 rounded-none border border-amber-400/30 bg-[#0E1311] hover:bg-[#161D1A] text-amber-400 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>{tx('Pausar', 'Pause')}</span>
                      </button>
                    )}
                    {job.status !== 'closed' && (
                      <button
                        type="button"
                        onClick={() => handleModerateJob(job.id, 'closed')}
                        className="px-3 py-1.5 rounded-none border border-rose-400/30 bg-[#0E1311] hover:bg-[#161D1A] text-rose-400 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{tx('Cerrar', 'Close')}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-4">
              <Briefcase className="w-10 h-10 text-[#6D7671] mx-auto mb-3" />
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
                {tx('No se encontraron convocatorias', 'No listings found')}
              </h3>
              <p className="text-xs text-[#A0A8A3] max-w-sm mx-auto mt-1">
                {tx(
                  'Prueba modificando la búsqueda o seleccionando otro estado en el filtro.',
                  'Try adjusting your search query or selecting another status filter.'
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
