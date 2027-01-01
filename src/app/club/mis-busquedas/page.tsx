'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAvatarUrl } from '@/utils/avatar';
import { formatDateAR } from '@/utils/date';
import { useLanguage } from '@/context/LanguageContext';
import {
  translatePosition,
  translateFoot,
  translateCompensation,
  translateOfferType,
  translateJobStatus,
} from '@/i18n/football-taxonomy';
import { useAuth } from '../../../context/AuthContext';
import { jobApi } from '../../../lib/api';
import {
  JobOffer,
  JobOfferStatus,
  CompensationType,
  COMPENSATION_CONFIG,
  resolveClientOfferType,
} from '../../../types/job';
import { JobCard } from '../../../components/jobs/JobCard';
import { JobShareModal } from '../../../components/jobs/JobShareModal';
import { AvatarUploadModal } from '../../../components/layout/AvatarUploadModal';
import {
  Trophy,
  Plus,
  Play,
  Pause,
  XCircle,
  Share2,
  ExternalLink,
  Users,
  Camera,
  Building,
  Search,
  LayoutList,
  LayoutGrid,
  Pencil,
  CopyPlus,
  Star,
} from 'lucide-react';

function formatDate(dateStr?: string | null): string {
  return formatDateAR(dateStr, '-');
}

export default function MisBusquedasPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { locale, isEn, tx } = useLanguage();

  const [jobs, setJobs] = useState<JobOffer[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'paused' | 'closed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Modal para compartir
  const [selectedJobForShare, setSelectedJobForShare] = useState<JobOffer | null>(null);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const res = await jobApi.getMyJobs();
      if (res.data) {
        setJobs(res.data);
      }
    } catch (err) {
      console.error('Error al cargar búsquedas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && (user?.role === 'scout' || user?.role === 'curator')) {
      loadJobs();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading, user]);

  const handleStatusChange = async (jobId: string, newStatus: JobOfferStatus) => {
    try {
      setActionLoading(jobId);
      const res = await jobApi.updateStatus(jobId, newStatus);
      if (res.success) {
        setJobs((prev) =>
          prev.map((j) => (j.id === jobId ? { ...j, status: newStatus } : j))
        );
      }
    } catch (err: any) {
      alert(
        err.message ||
          tx('Error al actualizar el estado de la convocatoria', 'Error updating listing status')
      );
    } finally {
      setActionLoading(null);
    }
  };

  const renderCompLabel = (type: CompensationType) => {
    const base = COMPENSATION_CONFIG[type];
    if (!isEn) return base ? base.label : type;
    const fromTax = translateCompensation(type, locale);
    if (fromTax) return fromTax.label;
    if (type === 'sueldo') return 'Contract / Salary';
    if (type === 'hospedaje') return 'Club Housing / Boarding';
    return base ? base.label : type;
  };

  const renderPosition = (pos?: string | null) => {
    if (!pos) return '';
    if (isEn && pos === 'Volante Central / Defensivo') return 'Central / Defensive Midfielder (CDM)';
    return translatePosition(pos, locale);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin" />
          <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
            {tx('Cargando convocatorias del club...', 'Loading club listings...')}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'scout' && user?.role !== 'curator')) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#121715] border border-white/[0.09] rounded-none p-8 text-[#ECEAE4] text-center">
          <Trophy className="w-10 h-10 text-[#6D7671] mx-auto mb-4" />
          <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Acceso exclusivo para clubes', 'Exclusive Club Access')}
          </h2>
          <p className="text-xs text-[#A0A8A3] mt-2 mb-6 leading-relaxed">
            {tx(
              'Inicia sesión con tu cuenta de Reclutador para administrar tus convocatorias activas y candidatos.',
              'Sign in with your Recruiter account to manage your active listings and candidate pipeline.'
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

  // Filtrado por pestañas y búsqueda
  const filteredJobs = jobs.filter((j) => {
    if (activeTab !== 'all' && j.status !== activeTab) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = (j.title || '').toLowerCase().includes(q);
      const matchPos = (j.positionSought || '').toLowerCase().includes(q);
      const matchPosTranslated = renderPosition(j.positionSought).toLowerCase().includes(q);
      const matchCity = (j.locationCity || '').toLowerCase().includes(q);
      if (!matchTitle && !matchPos && !matchPosTranslated && !matchCity) return false;
    }
    return true;
  });

  const countActive = jobs.filter((j) => j.status === 'active').length;
  const countPaused = jobs.filter((j) => j.status === 'paused').length;
  const countClosed = jobs.filter((j) => j.status === 'closed').length;
  const totalCandidates = jobs.reduce(
    (acc, j) => acc + (j.applicationsCount ?? (j as any).applications_count ?? 0),
    0
  );

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const paginatedJobs = filteredJobs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header bar with Club Crest/Photo */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex items-center gap-4">
            <div
              onClick={() => setIsAvatarModalOpen(true)}
              className="relative group cursor-pointer w-16 h-16 rounded-none bg-[#0E1311] border border-white/[0.15] overflow-hidden flex items-center justify-center font-bold text-[#ECEAE4] text-2xl shrink-0 transition-colors hover:border-[#22C55E]"
              title={tx('Cambiar escudo o foto del club', 'Change club crest or photo')}
            >
              {!avatarError && user?.avatar_url ? (
                <img
                  src={getAvatarUrl(user.avatar_url) || ''}
                  alt={user.organization_name || 'Club'}
                  className="w-full h-full object-cover"
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <span>{(user?.organization_name || user?.first_name || 'C').charAt(0).toUpperCase()}</span>
              )}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[#ECEAE4] text-[10px] font-semibold">
                <Camera className="w-4 h-4 mb-0.5" />
                <span>{tx('Cambiar', 'Change')}</span>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-0.5">
                {tx('Gestión deportiva · ATS', 'Sporting Management · ATS')}
              </span>
              <h1 className="jl-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#ECEAE4]">
                {tx('Panel de convocatorias del club', 'Club Listings & Trials Dashboard')}
              </h1>
              <p className="text-xs sm:text-sm text-[#A0A8A3] mt-1">
                <span className="font-semibold text-[#ECEAE4]">
                  {user?.organization_name || tx('Club Oficial', 'Official Club')}
                </span>{' '}
                ·{' '}
                {tx(
                  'Administra tus búsquedas, postulaciones y embudo de talento deportivo.',
                  'Manage your open trials, vacancies, applications, and talent pipeline.'
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsAvatarModalOpen(true)}
              className="px-3.5 py-2 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              title={tx('Actualizar foto de perfil o escudo institucional', 'Update profile photo or club crest')}
            >
              <Camera className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span className="hidden sm:inline">{tx('Escudo', 'Crest')}</span>
            </button>

            <Link
              href="/wizard/perfil-institucional"
              className="px-3.5 py-2 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              title={tx('Editar datos institucionales', 'Edit institutional profile')}
            >
              <Building className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Membrete', 'Letterhead')}</span>
            </Link>

            <Link
              href="/empleos/nueva"
              className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{tx('Nueva convocatoria', 'New listing')}</span>
            </Link>
          </div>
        </div>

        {/* Métricas Resumidas del Club — Pure Typography KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/[0.09] bg-[#121715] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
          <div className="p-5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671] block">
              {tx('Total convocatorias', 'Total listings')}
            </span>
            <span className="jl-display text-3xl font-bold tabular-nums text-[#ECEAE4] mt-1.5 block">
              {jobs.length}
            </span>
          </div>

          <div className="p-5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671] block">
              {tx('Convocatorias activas', 'Active listings')}
            </span>
            <span className="jl-display text-3xl font-bold tabular-nums text-[#22C55E] mt-1.5 block">
              {countActive}
            </span>
          </div>

          <div className="p-5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671] block">
              {tx('Total postulantes', 'Total applicants')}
            </span>
            <span className="jl-display text-3xl font-bold tabular-nums text-[#ECEAE4] mt-1.5 block">
              {totalCandidates}
            </span>
          </div>

          <div className="p-5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671] block">
              {tx('Pausadas / cerradas', 'Paused / closed')}
            </span>
            <span className="jl-display text-3xl font-bold tabular-nums text-[#A0A8A3] mt-1.5 block">
              {countPaused + countClosed}
            </span>
          </div>
        </div>

        {/* Barra de Filtros, Búsqueda y Switcher de Vista */}
        <div className="p-4 bg-[#121715] border border-white/[0.09] rounded-none flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => { setActiveTab('all'); setPage(1); }}
              className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors ${
                activeTab === 'all'
                  ? 'bg-[#ECEAE4] text-[#0A0D0C] font-bold'
                  : 'border border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
              }`}
            >
              <span>
                {tx('Todas', 'All')} ({jobs.length})
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('active'); setPage(1); }}
              className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors flex items-center gap-1.5 ${
                activeTab === 'active'
                  ? 'bg-[#22C55E] text-[#0A0D0C] font-bold'
                  : 'border border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'active' ? 'bg-[#0A0D0C]' : 'bg-[#22C55E]'}`} />
              <span>
                {tx('Activas', 'Active')} ({countActive})
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('paused'); setPage(1); }}
              className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors flex items-center gap-1.5 ${
                activeTab === 'paused'
                  ? 'bg-[#ECEAE4] text-[#0A0D0C] font-bold'
                  : 'border border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'paused' ? 'bg-[#0A0D0C]' : 'bg-amber-400'}`} />
              <span>
                {tx('Pausadas', 'Paused')} ({countPaused})
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('closed'); setPage(1); }}
              className={`px-3 py-1.5 rounded-none text-xs font-mono transition-colors flex items-center gap-1.5 ${
                activeTab === 'closed'
                  ? 'bg-[#ECEAE4] text-[#0A0D0C] font-bold'
                  : 'border border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'closed' ? 'bg-[#0A0D0C]' : 'bg-rose-400'}`} />
              <span>
                {tx('Cerradas', 'Closed')} ({countClosed})
              </span>
            </button>
          </div>

          {/* Búsqueda rápida y alternador de vista */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6D7671]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                placeholder={tx('Filtrar por puesto, título o ciudad...', 'Filter by position, title, or city...')}
                className="pl-9 pr-3 py-2 text-xs bg-[#0E1311] border border-white/[0.12] rounded-none text-[#ECEAE4] placeholder-[#6D7671] w-full sm:w-60 focus:outline-none focus:border-white/[0.3] transition-colors"
              />
            </div>

            <div className="flex items-center justify-center bg-[#0E1311] border border-white/[0.12] rounded-none shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-3 py-2 rounded-none text-xs flex items-center gap-1.5 transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#ECEAE4] text-[#0A0D0C] font-bold'
                    : 'text-[#A0A8A3] hover:text-[#ECEAE4]'
                }`}
                title={tx('Vista Tabla (Filas y Columnas)', 'Table View')}
              >
                <LayoutList className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tx('Tabla', 'Table')}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-3 py-2 rounded-none text-xs flex items-center gap-1.5 transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-[#ECEAE4] text-[#0A0D0C] font-bold'
                    : 'text-[#A0A8A3] hover:text-[#ECEAE4]'
                }`}
                title={tx('Vista Tarjetas', 'Cards View')}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tx('Tarjetas', 'Cards')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sin resultados */}
        {filteredJobs.length === 0 ? (
          <div className="rounded-none border border-white/[0.09] bg-[#121715] text-[#ECEAE4] p-12 text-center space-y-4">
            <Trophy className="w-10 h-10 text-[#6D7671] mx-auto" />
            <h3 className="jl-display text-lg font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx('No se encontraron convocatorias', 'No listings found')}
            </h3>
            <p className="text-xs sm:text-sm text-[#A0A8A3] max-w-md mx-auto">
              {searchQuery
                ? tx(
                    'No hay convocatorias que coincidan con el término de búsqueda.',
                    'No listings match your search query.'
                  )
                : tx(
                    'Publica una nueva búsqueda con filtros de edad y posición para empezar a recibir postulaciones.',
                    'Publish a new listing with age and position filters to start receiving applications.'
                  )}
            </p>
            <Link
              href="/empleos/nueva"
              className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{tx('Crear convocatoria', 'Create listing')}</span>
            </Link>
          </div>
        ) : viewMode === 'table' ? (
          /* MODO TABLA PROFESIONAL: FILAS POR COLUMNAS */
          <div className="bg-[#121715] border border-white/[0.09] rounded-none overflow-hidden">
            <div
              role="region"
              tabIndex={0}
              aria-label={tx('Tabla de mis convocatorias', 'My listings table')}
              className="jl-table-cq overflow-x-auto"
            >
              <table className="jl-responsive-table w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0E1311] border-b border-white/[0.09] text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                    <th className="py-3.5 px-4 font-semibold">{tx('Convocatoria / puesto', 'Listing / Role')}</th>
                    <th className="py-3.5 px-3 font-semibold text-center">{tx('Tipo', 'Type')}</th>
                    <th className="py-3.5 px-4 font-semibold text-center">{tx('Candidatos', 'Candidates')}</th>
                    <th className="py-3.5 px-4 font-semibold">{tx('Requisitos clave', 'Key Requirements')}</th>
                    <th className="py-3.5 px-3 font-semibold">{tx('Remuneración', 'Compensation')}</th>
                    <th className="py-3.5 px-3 font-semibold">{tx('Vencimiento', 'Deadline')}</th>
                    <th className="py-3.5 px-3 font-semibold text-center">{tx('Estado', 'Status')}</th>
                    <th className="py-3.5 px-4 font-semibold text-right">{tx('Acciones', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-xs text-[#A0A8A3]">
                  {paginatedJobs.map((job) => {
                    const clientOfferType = resolveClientOfferType(job);
                    const candidateCount =
                      job.applicationsCount ?? (job as any).applications_count ?? 0;

                    return (
                      <tr
                        key={job.id}
                        className="hover:bg-[#161D1A] transition-colors group"
                      >
                        <td data-label={tx('Convocatoria', 'Listing')} className="py-4 px-4 max-w-xs">
                          <div className="flex items-center gap-1.5">
                            {job.isFeatured && job.status === 'active' && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#22C55E] text-[#0A0D0C] text-[10px] font-bold shrink-0">
                                <Star className="w-2.5 h-2.5 fill-current" />
                                <span>{tx('Top 15', 'Top 15')}</span>
                              </span>
                            )}
                            <Link
                              href={`/empleos/${job.id}`}
                              className="font-bold text-[#ECEAE4] group-hover:text-[#22C55E] transition-colors line-clamp-1 block text-sm"
                              title={job.title}
                            >
                              {job.title}
                            </Link>
                          </div>
                          <div className="text-xs text-[#6D7671] flex items-center gap-1.5 mt-0.5">
                            <span className="font-medium text-[#A0A8A3]">
                              {renderPosition(job.positionSought)}
                            </span>
                            <span>·</span>
                            <span className="text-[11px] font-mono">
                              {job.locationCity}, {job.locationCountry}
                            </span>
                          </div>
                        </td>

                        <td data-label={tx('Tipo', 'Type')} className="py-4 px-3 text-center whitespace-nowrap">
                          <span className="inline-block px-2 py-0.5 rounded-none text-[10px] font-mono uppercase tracking-wider border border-white/[0.12] bg-[#0E1311] text-[#A0A8A3]">
                            {translateOfferType(clientOfferType, locale)}
                          </span>
                        </td>

                        <td data-label={tx('Candidatos', 'Candidates')} className="py-4 px-4 text-center whitespace-nowrap">
                          <Link
                            href={`/club/candidatos/${job.id}`}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-none text-xs font-mono tabular-nums transition-colors border ${
                              candidateCount > 0
                                ? 'bg-[#0E1311] text-[#22C55E] border-[#22C55E]/40 hover:bg-[#22C55E] hover:text-[#0A0D0C] font-bold'
                                : 'bg-[#0E1311] text-[#6D7671] border-white/[0.09] hover:border-white/[0.2] hover:text-[#ECEAE4]'
                            }`}
                            title={tx('Abrir Panel ATS de Candidatos', 'Open Candidate ATS Pipeline')}
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>{candidateCount}</span>
                          </Link>
                        </td>

                        <td data-label={tx('Requisitos', 'Requirements')} className="py-4 px-4 whitespace-nowrap">
                          <div className="text-[#ECEAE4] font-medium tabular-nums">
                            {job.minAge && job.maxAge
                              ? tx(`${job.minAge} a ${job.maxAge} años`, `${job.minAge} to ${job.maxAge} yrs`)
                              : tx('Edad abierta', 'Open age')}
                          </div>
                          {job.preferredFoot && job.preferredFoot !== 'Cualquiera' ? (
                            <div className="text-[11px] text-[#6D7671]">
                              {tx(`Pierna ${job.preferredFoot}`, `${translateFoot(job.preferredFoot, locale)} foot`)}
                            </div>
                          ) : (
                            <div className="text-[11px] text-[#6D7671]">
                              {tx('Pierna indistinta', 'Any foot')}
                            </div>
                          )}
                        </td>

                        <td data-label={tx('Remuneración', 'Compensation')} className="py-4 px-3 whitespace-nowrap">
                          <span className="font-medium text-[#ECEAE4] block">
                            {renderCompLabel(job.compensationType)}
                          </span>
                        </td>

                        <td data-label={tx('Vencimiento', 'Deadline')} className="py-4 px-3 whitespace-nowrap font-mono tabular-nums text-[#6D7671]">
                          {formatDate(job.deadline)}
                        </td>

                        <td data-label={tx('Estado', 'Status')} className="py-4 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-none text-[11px] font-mono font-bold border bg-[#0E1311] ${
                              job.status === 'active'
                                ? 'text-[#22C55E] border-[#22C55E]/30'
                                : job.status === 'paused'
                                ? 'text-amber-400 border-amber-400/30'
                                : 'text-[#6D7671] border-white/[0.09]'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                job.status === 'active'
                                  ? 'bg-[#22C55E]'
                                  : job.status === 'paused'
                                  ? 'bg-amber-400'
                                  : 'bg-[#6D7671]'
                              }`}
                            />
                            <span>{translateJobStatus(job.status, locale)}</span>
                          </span>
                        </td>

                        <td data-label={tx('Acciones', 'Actions')} className="py-4 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {job.status === 'active' && (
                              <Link
                                href={`/destacar?jobId=${job.id}`}
                                data-testid={`btn-boost-job-${job.id}`}
                                className={`p-1.5 rounded-none border transition-colors ${
                                  job.isFeatured
                                    ? 'text-[#0A0D0C] bg-[#22C55E] border-[#22C55E] hover:bg-[#1EA952]'
                                    : 'text-[#22C55E] bg-[#0E1311] hover:bg-[#16211B] border-[#22C55E]/40'
                                }`}
                                title={
                                  job.isFeatured
                                    ? tx('Destacada en 1.ª página (Extender)', 'Featured on Page 1 (Extend)')
                                    : tx('Destacar en 1.ª página (Top 15)', 'Boost to Page 1 (Top 15)')
                                }
                              >
                                <Star className="w-3.5 h-3.5 fill-current" />
                              </Link>
                            )}

                            {job.status === 'active' && (
                              <button
                                onClick={() => handleStatusChange(job.id, 'paused')}
                                disabled={actionLoading === job.id}
                                className="p-1.5 rounded-none text-[#A0A8A3] hover:text-amber-400 bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                                title={tx('Pausar temporalmente', 'Pause temporarily')}
                              >
                                <Pause className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {job.status === 'paused' && (
                              <button
                                onClick={() => handleStatusChange(job.id, 'active')}
                                disabled={actionLoading === job.id}
                                className="p-1.5 rounded-none text-[#22C55E] bg-[#0E1311] hover:bg-[#161D1A] border border-[#22C55E]/30 transition-colors"
                                title={tx('Reactivar búsqueda', 'Reactivate listing')}
                              >
                                <Play className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {job.status !== 'closed' && (
                              <button
                                onClick={() => handleStatusChange(job.id, 'closed')}
                                disabled={actionLoading === job.id}
                                className="p-1.5 rounded-none text-[#A0A8A3] hover:text-rose-400 bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                                title={tx('Cerrar definitivamente', 'Close permanently')}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <Link
                              href={`/empleos/nueva?edit=${job.id}`}
                              data-testid={`btn-edit-job-${job.id}`}
                              className="p-1.5 rounded-none text-[#A0A8A3] hover:text-[#22C55E] bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                              title={tx('Editar publicación', 'Edit listing')}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Link>

                            <Link
                              href={`/empleos/nueva?duplicate=${job.id}`}
                              data-testid={`btn-duplicate-job-${job.id}`}
                              className="p-1.5 rounded-none text-[#A0A8A3] hover:text-[#ECEAE4] bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                              title={tx('Duplicar búsqueda', 'Duplicate listing')}
                            >
                              <CopyPlus className="w-3.5 h-3.5" />
                            </Link>

                            <button
                              onClick={() => setSelectedJobForShare(job)}
                              className="p-1.5 rounded-none text-[#A0A8A3] hover:text-[#ECEAE4] bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                              title={tx('Compartir en Redes Sociales', 'Share on Social Media')}
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>

                            <Link
                              href={`/empleos/${job.id}`}
                              className="p-1.5 rounded-none text-[#A0A8A3] hover:text-[#ECEAE4] bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                              title={tx('Ver página pública de la convocatoria', 'View public listing page')}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* MODO TARJETAS */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedJobs.map((job) => {
              const enhancedJob: JobOffer = {
                ...job,
                scout: {
                  id: job.scout?.id || user.id,
                  organizationName:
                    job.scout?.organizationName ||
                    user.organization_name ||
                    tx('Mi Club / Entidad', 'My Club / Organization'),
                  scoutType: job.scout?.scoutType || 'club',
                  city: job.scout?.city || job.locationCity,
                  country: job.scout?.country || job.locationCountry,
                  isVerified: job.scout?.isVerified ?? true,
                  avatar_url: job.scout?.avatar_url || user.avatar_url || null,
                  competitionCategory: job.scout?.competitionCategory || null,
                },
              };

              const candidateCount =
                job.applicationsCount ?? (job as any).applications_count ?? 0;

              return (
                <div key={job.id} className="flex flex-col justify-between">
                  <JobCard
                    job={enhancedJob}
                    onShare={(j) => setSelectedJobForShare(j)}
                    showActions={false}
                  />

                  <div className="mt-2 p-2.5 rounded-none bg-[#121715] border border-white/[0.09] text-[#ECEAE4] flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {job.status === 'active' && (
                        <Link
                          href={`/destacar?jobId=${job.id}`}
                          className={`px-2.5 py-1 rounded-none border text-xs font-bold flex items-center gap-1 transition-colors ${
                            job.isFeatured
                              ? 'border-[#22C55E] bg-[#22C55E] text-[#0A0D0C] hover:bg-[#1EA952]'
                              : 'border-[#22C55E]/45 bg-[#16211B] text-[#22C55E] hover:bg-[#22C55E] hover:text-[#0A0D0C]'
                          }`}
                        >
                          <Star className="w-3 h-3 fill-current" />
                          <span>{job.isFeatured ? tx('Top 15', 'Top 15') : tx('Destacar', 'Boost')}</span>
                        </Link>
                      )}

                      {job.status === 'active' && (
                        <button
                          onClick={() => handleStatusChange(job.id, 'paused')}
                          disabled={actionLoading === job.id}
                          className="px-2.5 py-1 rounded-none border border-white/[0.12] bg-[#0E1311] text-[#ECEAE4] text-xs font-semibold hover:bg-[#161D1A] flex items-center gap-1 transition-colors"
                          title={tx('Pausar temporalmente', 'Pause temporarily')}
                        >
                          <Pause className="w-3 h-3" />
                          <span>{tx('Pausar', 'Pause')}</span>
                        </button>
                      )}

                      {job.status === 'paused' && (
                        <button
                          onClick={() => handleStatusChange(job.id, 'active')}
                          disabled={actionLoading === job.id}
                          className="px-2.5 py-1 rounded-none border border-[#22C55E]/40 bg-[#0E1311] text-[#22C55E] text-xs font-semibold hover:bg-[#161D1A] flex items-center gap-1 transition-colors"
                          title={tx('Reactivar búsqueda', 'Reactivate listing')}
                        >
                          <Play className="w-3 h-3" />
                          <span>{tx('Reactivar', 'Reactivate')}</span>
                        </button>
                      )}

                      {job.status !== 'closed' && (
                        <button
                          onClick={() => handleStatusChange(job.id, 'closed')}
                          disabled={actionLoading === job.id}
                          className="px-2.5 py-1 rounded-none border border-rose-400/30 bg-[#0E1311] text-rose-400 text-xs font-semibold hover:bg-[#161D1A] flex items-center gap-1 transition-colors"
                          title={tx('Cerrar definitivamente', 'Close permanently')}
                        >
                          <XCircle className="w-3 h-3" />
                          <span>{tx('Cerrar', 'Close')}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/club/candidatos/${job.id}`}
                        className="px-3 py-1.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center gap-1.5 tabular-nums"
                        title={tx('Ver postulantes y embudo de candidatos', 'View applicants & candidate pipeline')}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{candidateCount}</span>
                      </Link>

                      <Link
                        href={`/empleos/nueva?edit=${job.id}`}
                        className="p-1.5 rounded-none text-[#A0A8A3] hover:text-[#22C55E] bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                        title={tx('Editar publicación', 'Edit listing')}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Link>

                      <Link
                        href={`/empleos/nueva?duplicate=${job.id}`}
                        className="p-1.5 rounded-none text-[#A0A8A3] hover:text-[#ECEAE4] bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                        title={tx('Duplicar búsqueda', 'Duplicate listing')}
                      >
                        <CopyPlus className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        onClick={() => setSelectedJobForShare(job)}
                        className="p-1.5 rounded-none text-[#A0A8A3] hover:text-[#ECEAE4] bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                        title={tx('Compartir en Redes Sociales', 'Share on Social Media')}
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>

                      <Link
                        href={`/empleos/${job.id}`}
                        className="p-1.5 rounded-none text-[#A0A8A3] hover:text-[#ECEAE4] bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.09] transition-colors"
                        title={tx('Ver página pública', 'View public page')}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Controles de Paginación */}
        {filteredJobs.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#121715] border border-white/[0.09] rounded-none px-5 py-3.5">
            <span className="text-xs font-mono text-[#6D7671] tabular-nums">
              {tx('Página', 'Page')} <strong className="text-[#ECEAE4]">{page}</strong> {tx('de', 'of')}{' '}
              <strong className="text-[#ECEAE4]">{totalPages}</strong> ({filteredJobs.length}{' '}
              {filteredJobs.length === 1 ? tx('convocatoria', 'listing') : tx('convocatorias', 'listings')})
            </span>
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3.5 py-1.5 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
              >
                {tx('Anterior', 'Previous')}
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => {
                    setPage(pNum);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-8 h-8 rounded-none text-xs font-mono font-bold transition-colors cursor-pointer tabular-nums ${
                    pNum === page
                      ? 'bg-[#22C55E] text-[#0A0D0C]'
                      : 'bg-[#0E1311] text-[#A0A8A3] border border-white/[0.09] hover:border-white/[0.25]'
                  }`}
                >
                  {pNum}
                </button>
              ))}
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3.5 py-1.5 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
              >
                {tx('Siguiente', 'Next')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal de difusión viral */}
      {selectedJobForShare && (
        <JobShareModal
          isOpen={!!selectedJobForShare}
          onClose={() => setSelectedJobForShare(null)}
          job={selectedJobForShare}
        />
      )}

      {/* Modal de Carga de Foto / Escudo del Club */}
      <AvatarUploadModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
      />
    </div>
  );
}
