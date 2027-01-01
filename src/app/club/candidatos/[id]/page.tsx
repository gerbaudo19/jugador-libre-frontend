'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  translatePosition,
  translateFoot,
  translateApplicationStatus,
} from '@/i18n/football-taxonomy';
import { jobApi, applicationApi } from '../../../../lib/api';
import { JobOffer } from '../../../../types/job';
import {
  CandidateItem,
  ApplicationStatus,
  APPLICATION_STATUS_CONFIG,
} from '../../../../types/application';
import { CandidateDrawer } from '../../../../components/jobs/CandidateDrawer';
import { TrialPrintSheetModal } from '../../../../components/jobs/TrialPrintSheetModal';
import {
  ArrowLeft,
  Users,
  Filter,
  Play,
  RotateCcw,
  Eye,
  AlertCircle,
  ExternalLink,
  FileSpreadsheet,
} from 'lucide-react';

export default function CandidatosOfertaPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { locale, tx } = useLanguage();
  const jobId = params.id as string;

  const [job, setJob] = useState<JobOffer | null>(null);
  const [candidates, setCandidates] = useState<CandidateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Modal de planilla de cancha (DT / Impresión)
  const [isSheetModalOpen, setIsSheetModalOpen] = useState(false);

  // Filtros internos (CA 6.2.3)
  const [selectedFoot, setSelectedFoot] = useState<string>('');
  const [minHeight, setMinHeight] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  // Drawer de vista rápida (CA 6.2.2)
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateItem | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [jobRes, candRes] = await Promise.all([
        jobApi.getById(jobId),
        applicationApi.getCandidates(jobId, {
          preferredFoot: selectedFoot || undefined,
          minHeight: minHeight ? parseInt(minHeight, 10) : undefined,
          status: selectedStatus || undefined,
        }),
      ]);

      if (jobRes.data) {
        setJob(jobRes.data);
      }
      if (candRes.data) {
        setCandidates(candRes.data);
      }
    } catch (err: any) {
      console.error('Error al cargar candidatos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && (user?.role === 'scout' || user?.role === 'curator')) {
      loadData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading, user, jobId, selectedFoot, minHeight, selectedStatus]);

  // CA 6.2.1: Transicionar estado en el embudo
  const handleStatusChange = async (applicationId: string, newStatus: ApplicationStatus) => {
    try {
      setIsUpdatingStatus(true);
      const res = await applicationApi.updateCandidateStatus(applicationId, newStatus);
      if (res.success) {
        setCandidates((prev) =>
          prev.map((c) => (c.id === applicationId ? { ...c, status: newStatus } : c))
        );
        if (selectedCandidate && selectedCandidate.id === applicationId) {
          setSelectedCandidate({
            ...selectedCandidate,
            status: newStatus,
          });
        }
      }
    } catch (err: any) {
      alert(err.message || tx('Error al actualizar el estado del postulante.', 'Error updating candidate status.'));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleResetFilters = () => {
    setSelectedFoot('');
    setMinHeight('');
    setSelectedStatus('');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin" />
          <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
            {tx('Cargando candidatos de la convocatoria...', 'Loading candidates for listing...')}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'scout' && user?.role !== 'curator')) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#121715] border border-white/[0.09] rounded-none p-8 text-[#ECEAE4] text-center">
          <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-4" />
          <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Acceso restringido', 'Restricted access')}
          </h2>
          <p className="text-xs text-[#A0A8A3] mt-2 mb-6 leading-relaxed">
            {tx(
              'Inicia sesión con la cuenta de reclutador administradora de esta oferta.',
              'Sign in with the recruiter account managing this listing.'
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
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/club/mis-busquedas"
            className="inline-flex items-center gap-2 text-xs text-[#A0A8A3] hover:text-[#ECEAE4] font-mono uppercase tracking-wider transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tx('Volver a mis convocatorias', 'Back to my listings')}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSheetModalOpen(true)}
              className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-2 transition-colors"
              title={tx(
                'Descargar o imprimir lista para cancha en papel o Excel',
                'Download or print pitch evaluation sheet on paper or Excel'
              )}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{tx('Descargar planilla de prueba', 'Download trial sheet')}</span>
            </button>

            {job && (
              <Link
                href={`/empleos/${job.id}`}
                target="_blank"
                className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{tx('Ver pública', 'View public')}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#6D7671]" />
              </Link>
            )}
          </div>
        </div>

        {/* Header de la Convocatoria */}
        {job && (
          <div className="rounded-none border border-white/[0.09] bg-[#121715] p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
                  {tx('Embudo de candidatos · ATS deportivo', 'Candidate Pipeline · Football ATS')}
                </span>
                <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
                  {job.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#A0A8A3] font-mono mt-1.5">
                  {tx('Puesto:', 'Role:')}{' '}
                  <strong className="text-[#ECEAE4]">{translatePosition(job.positionSought, locale)}</strong> ·{' '}
                  {tx('Edades:', 'Ages:')} {job.minAge}-{job.maxAge} {tx('años', 'yrs')} · {job.locationCity},{' '}
                  {job.locationCountry}
                </p>
              </div>

              <div className="sm:border-l sm:border-white/[0.08] sm:pl-6 shrink-0">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671] block">
                  {tx('Postulantes', 'Applicants')}
                </span>
                <span className="jl-display text-3xl sm:text-4xl font-bold text-[#ECEAE4] tabular-nums block mt-0.5">
                  {candidates.length}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Barra de Filtros Internos para Reclutadores */}
        <div className="rounded-none border border-white/[0.09] bg-[#121715] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] font-bold">
              <Filter className="w-3.5 h-3.5 text-[#6D7671]" />
              <span>{tx('Filtros específicos de postulantes', 'Applicant Filters')}</span>
            </div>

            {(selectedFoot || minHeight || selectedStatus) && (
              <button
                onClick={handleResetFilters}
                data-testid="btn-reset-candidate-filters"
                className="text-xs text-rose-400 hover:text-rose-300 font-mono inline-flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{tx('Restablecer filtros', 'Reset filters')}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                {tx('Pierna hábil', 'Preferred foot')}
              </label>
              <select
                value={selectedFoot}
                onChange={(e) => setSelectedFoot(e.target.value)}
                data-testid="select-filter-foot"
                className="form-select rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs"
              >
                <option value="">{tx('Todas las piernas', 'All feet')}</option>
                <option value="Izquierda">{tx('Solo Zurdos (Pierna Izquierda)', 'Left-footed Only')}</option>
                <option value="Derecha">{tx('Solo Diestros (Pierna Derecha)', 'Right-footed Only')}</option>
                <option value="Ambidiestro">{tx('Ambidiestros', 'Two-footed')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                {tx('Estatura mínima', 'Minimum height')}
              </label>
              <select
                value={minHeight}
                onChange={(e) => setMinHeight(e.target.value)}
                data-testid="select-filter-height"
                className="form-select rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs"
              >
                <option value="">{tx('Cualquier estatura', 'Any height')}</option>
                <option value="175">&gt; 175 cm</option>
                <option value="180">&gt; 180 cm</option>
                <option value="185">&gt; 185 cm</option>
                <option value="190">&gt; 190 cm</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                {tx('Estado en embudo', 'Pipeline stage')}
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                data-testid="select-filter-status"
                className="form-select rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs"
              >
                <option value="">{tx('Todos los estados', 'All stages')}</option>
                <option value="recibido">{tx('Recibido', 'Received')}</option>
                <option value="revision">{tx('En Revisión', 'Under Review')}</option>
                <option value="preseleccionado">{tx('Preseleccionado para prueba', 'Shortlisted for trial')}</option>
                <option value="descartado">{tx('Descartado', 'Declined')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Listado de Candidatos */}
        {candidates.length === 0 ? (
          <div className="rounded-none border border-white/[0.09] bg-[#121715] p-12 text-center space-y-3">
            <Users className="w-10 h-10 text-[#6D7671] mx-auto" />
            <h3 className="jl-display text-lg font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx(
                'No hay candidatos para los filtros seleccionados',
                'No candidates match the selected filters'
              )}
            </h3>
            <p className="text-xs sm:text-sm text-[#A0A8A3] max-w-md mx-auto">
              {tx(
                'Prueba modificando los criterios de altura, pie hábil o espera a que nuevos futbolistas se postulen a la convocatoria.',
                'Try adjusting height or preferred foot criteria, or wait for new players to apply to this listing.'
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {candidates.map((cand) => {
              const statusCfg = APPLICATION_STATUS_CONFIG[cand.status] || APPLICATION_STATUS_CONFIG.recibido;
              const statusLoc = translateApplicationStatus(cand.status, locale);
              const hasVideo = !!cand.player.featured_video;
              const statusBadgeColor =
                cand.status === 'preseleccionado'
                  ? 'border-[#22C55E]/40 text-[#22C55E]'
                  : cand.status === 'descartado'
                  ? 'border-rose-400/40 text-rose-400'
                  : cand.status === 'revision'
                  ? 'border-amber-400/40 text-amber-400'
                  : 'border-white/[0.12] text-[#A0A8A3]';

              return (
                <div
                  key={cand.id}
                  onClick={() => setSelectedCandidate(cand)}
                  data-testid={`card-candidate-${cand.id}`}
                  className="rounded-none border border-white/[0.09] bg-[#121715] p-5 hover:bg-[#161D1A] hover:border-white/[0.22] transition-colors cursor-pointer flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="jl-display font-bold text-[#ECEAE4] text-lg tracking-[-0.02em] group-hover:text-[#22C55E] transition-colors">
                          {cand.player.first_name} {cand.player.last_name}
                        </h3>
                        <p className="text-xs text-[#A0A8A3] font-mono mt-0.5 tabular-nums">
                          {translatePosition(cand.player.primary_position, locale)} · {cand.player.age}{' '}
                          {tx('años', 'yrs')}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-[11px] font-mono font-bold border bg-[#0E1311] shrink-0 ${statusBadgeColor}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dotClass}`} />
                        <span>{statusLoc.label}</span>
                      </span>
                    </div>

                    {/* Ficha métrica compacta */}
                    <div className="grid grid-cols-3 divide-x divide-white/[0.08] py-2.5 rounded-none bg-[#0E1311] border border-white/[0.08] text-center text-xs">
                      <div className="px-2">
                        <span className="text-[10px] uppercase font-mono text-[#6D7671] block">
                          {tx('Pie', 'Foot')}
                        </span>
                        <strong className="text-[#ECEAE4]">
                          {translateFoot(cand.player.preferred_foot, locale)}
                        </strong>
                      </div>
                      <div className="px-2">
                        <span className="text-[10px] uppercase font-mono text-[#6D7671] block">
                          {tx('Altura', 'Height')}
                        </span>
                        <strong className="text-[#ECEAE4] font-mono tabular-nums">{cand.player.height_cm} cm</strong>
                      </div>
                      <div className="px-2">
                        <span className="text-[10px] uppercase font-mono text-[#6D7671] block">
                          {tx('Peso', 'Weight')}
                        </span>
                        <strong className="text-[#ECEAE4] font-mono tabular-nums">{cand.player.weight_kg} kg</strong>
                      </div>
                    </div>

                    {cand.cover_message && (
                      <p className="text-xs text-[#A0A8A3] italic line-clamp-2 bg-[#0E1311] p-2.5 rounded-none border border-white/[0.08]">
                        &ldquo;{cand.cover_message}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs text-[#A0A8A3]">
                    <div className="flex items-center gap-2">
                      {hasVideo ? (
                        <span className="inline-flex items-center gap-1 text-[#22C55E] font-semibold font-mono">
                          <Play className="w-3.5 h-3.5" />
                          <span>{tx('Video disponible', 'Video available')}</span>
                        </span>
                      ) : (
                        <span className="text-[#6D7671] font-mono">{tx('Sin video', 'No video')}</span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="px-3.5 py-1.5 rounded-none border border-white/[0.12] bg-[#0E1311] group-hover:bg-[#ECEAE4] group-hover:text-[#0A0D0C] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{tx('Ver ficha y video', 'View profile & video')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Drawer con Ficha Técnica Digital y Video Embebido */}
      <CandidateDrawer
        isOpen={!!selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        candidate={selectedCandidate}
        onStatusChange={handleStatusChange}
        isUpdatingStatus={isUpdatingStatus}
      />

      {/* Modal de Planilla Imprimible de Cancha */}
      <TrialPrintSheetModal
        isOpen={isSheetModalOpen}
        onClose={() => setIsSheetModalOpen(false)}
        job={job}
        candidates={candidates}
      />
    </div>
  );
}
