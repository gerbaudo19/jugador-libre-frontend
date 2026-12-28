'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition } from '@/i18n/football-taxonomy';
import { jobApi, playerApi } from '../../lib/api';
import { JobOffer, JobOfferType, STAFF_POSITIONS } from '../../types/job';
import { DEPARTAMENTOS_STAFF } from '../../constants/staff-departments';
import { JobCard } from '../../components/jobs/JobCard';
import { JobShareModal } from '../../components/jobs/JobShareModal';
import { GeoLocationFilter } from '../../components/common/GeoLocationFilter';
import { JobAlertModal } from '../../components/jobs/JobAlertModal';
import { AdSlot } from '@/components/ads/AdSlot';
import {
  Search,
  Filter,
  Plus,
  Trophy,
  RotateCcw,
  Sparkles,
  Calendar,
  ClipboardList,
  Briefcase,
  Layers,
  Users,
  Star,
} from 'lucide-react';

const STANDARD_POSITIONS = [
  'Arquero',
  'Defensor Central',
  'Lateral Derecho',
  'Lateral Izquierdo',
  'Volante Central',
  'Volante Mixto',
  'Enganche / Mediapunta',
  'Extremo Derecho',
  'Extremo Izquierdo',
  'Delantero Centro',
  'Segundo Delantero',
];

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

function renderJobPosition(pos: string, isEn: boolean): string {
  if (!isEn) return pos;
  return EXTRA_POSITION_EN[pos] || translatePosition(pos, 'en');
}

export function EmpleosExploradorClient({
  initialJobs = [],
  totalJobsCount = 0,
}: {
  initialJobs?: JobOffer[];
  totalJobsCount?: number;
}) {
  const { user, isAuthenticated } = useAuth();
  const { isEn, tx } = useLanguage();
  const searchParams = useSearchParams();
  const [jobs, setJobs] = useState<JobOffer[]>(initialJobs);
  const [totalJobs, setTotalJobs] = useState<number>(totalJobsCount);
  const [loading, setLoading] = useState(initialJobs.length === 0);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [playerAge, setPlayerAge] = useState<number | null>(null);
  const [playerGender, setPlayerGender] = useState<'masculino' | 'femenino' | null>(null);
  const [page, setPage] = useState(1);

  const PAGE_SIZE = 15;

  // DT-24 + Bolsa de Staff: Filtro para separar Pruebas, Ofertas de Clubes y Staff Técnico
  const [offerTypeFilter, setOfferTypeFilter] = useState<'' | JobOfferType>('');
  const [targetGenderFilter, setTargetGenderFilter] = useState<'' | 'masculino' | 'femenino'>('');
  const [staffDepartmentFilter, setStaffDepartmentFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('');
  const [compensationFilter, setCompensationFilter] = useState('');
  const [onlyMyAgeFilter, setOnlyMyAgeFilter] = useState(false);
  const [scoutTypeFilter, setScoutTypeFilter] = useState('');
  const [onlyVerifiedFilter, setOnlyVerifiedFilter] = useState(false);
  const [closingSoonFilter, setClosingSoonFilter] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'closing_soon'>('recent');
  const [selectedJobForShare, setSelectedJobForShare] = useState<JobOffer | null>(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [geoCountry, setGeoCountry] = useState('');
  const [geoState, setGeoState] = useState('');
  const [geoCity, setGeoCity] = useState('');
  const [regionFilter, setRegionFilter] = useState<'' | 'latam' | 'europe' | 'north_america'>('');
  const [birthYearFilter, setBirthYearFilter] = useState('');
  const [filtersRestored, setFiltersRestored] = useState(false);

  // Restaurar filtros previos al volver desde una convocatoria y soportar parámetros desde URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedRaw = sessionStorage.getItem('jl_empleos_filters_v1');
        if (savedRaw) {
          const saved = JSON.parse(savedRaw);
          if (saved.offerTypeFilter) setOfferTypeFilter(saved.offerTypeFilter);
          if (saved.targetGenderFilter) setTargetGenderFilter(saved.targetGenderFilter);
          if (saved.searchQuery) setSearchQuery(saved.searchQuery);
          if (saved.positionFilter) setPositionFilter(saved.positionFilter);
          if (saved.compensationFilter) setCompensationFilter(saved.compensationFilter);
          if (typeof saved.onlyMyAgeFilter === 'boolean') setOnlyMyAgeFilter(saved.onlyMyAgeFilter);
          if (saved.scoutTypeFilter) setScoutTypeFilter(saved.scoutTypeFilter);
          if (typeof saved.onlyVerifiedFilter === 'boolean') setOnlyVerifiedFilter(saved.onlyVerifiedFilter);
          if (typeof saved.closingSoonFilter === 'boolean') setClosingSoonFilter(saved.closingSoonFilter);
          if (saved.sortBy) setSortBy(saved.sortBy);
          if (saved.geoCountry) setGeoCountry(saved.geoCountry);
          if (saved.geoState) setGeoState(saved.geoState);
          if (saved.geoCity) setGeoCity(saved.geoCity);
          if (saved.regionFilter) setRegionFilter(saved.regionFilter);
          if (saved.birthYearFilter) setBirthYearFilter(saved.birthYearFilter);
          if (typeof saved.page === 'number' && saved.page > 0) setPage(saved.page);
        }
      } catch (e) {
        // Ignorar errores de sessionStorage
      }

      const params = new URLSearchParams(window.location.search);
      const countryParam = params.get('country');
      if (countryParam) {
        setGeoCountry(countryParam);
        setSearchQuery(countryParam);
      } else {
        const qParam = params.get('q');
        if (qParam) {
          setSearchQuery(qParam);
        }
      }
      const regParam = params.get('region');
      if (regParam === 'latam' || regParam === 'europe' || regParam === 'north_america') {
        setRegionFilter(regParam);
      }
      const birthParam = params.get('birthYear');
      if (birthParam && /^\d{4}$/.test(birthParam)) {
        setBirthYearFilter(birthParam);
      }
      const posParam = params.get('position');
      if (posParam) {
        setPositionFilter(posParam);
      }
      const t = params.get('offerType') || params.get('type');
      if (t === 'prueba' || t === 'oferta_club' || t === 'staff') {
        setOfferTypeFilter(t);
      }
      const gParam = params.get('targetGender') || params.get('rama');
      if (gParam === 'masculino' || gParam === 'femenino') {
        setTargetGenderFilter(gParam);
      }
      setFiltersRestored(true);
    }
  }, []);

  // Sincronizar modalidad al navegar desde desplegables del navbar (?offerType=prueba|oferta_club|staff)
  useEffect(() => {
    const t = searchParams.get('offerType') || searchParams.get('type');
    if (t === 'prueba' || t === 'oferta_club' || t === 'staff') {
      setOfferTypeFilter(t);
      setPositionFilter('');
      setPage(1);
    }
  }, [searchParams]);

  // Guardar estado de filtros y página para mantenerlos al entrar a una convocatoria y volver atrás
  useEffect(() => {
    if (!filtersRestored || typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(
        'jl_empleos_filters_v1',
        JSON.stringify({
          offerTypeFilter,
          targetGenderFilter,
          searchQuery,
          positionFilter,
          compensationFilter,
          onlyMyAgeFilter,
          scoutTypeFilter,
          onlyVerifiedFilter,
          closingSoonFilter,
          sortBy,
          geoCountry,
          geoState,
          geoCity,
          regionFilter,
          birthYearFilter,
          page,
        })
      );
    } catch (e) {
      // Ignorar errores de sessionStorage
    }
  }, [
    filtersRestored,
    offerTypeFilter,
    targetGenderFilter,
    searchQuery,
    positionFilter,
    compensationFilter,
    onlyMyAgeFilter,
    scoutTypeFilter,
    onlyVerifiedFilter,
    closingSoonFilter,
    sortBy,
    geoCountry,
    geoState,
    geoCity,
    regionFilter,
    birthYearFilter,
    page,
  ]);

  useEffect(() => {
    async function loadPlayerAge() {
      if (isAuthenticated && user?.role === 'player') {
        try {
          const res = await playerApi.getMyProfile();
          if (res.data) {
            if (res.data.age) {
              setPlayerAge(res.data.age);
            }
            const resolvedGender = res.data.gender === 'femenino' ? 'femenino' : 'masculino';
            setPlayerGender(resolvedGender);
            setTargetGenderFilter((prev) => prev || resolvedGender);
          } else if (typeof window !== 'undefined') {
            const initialGender = window.sessionStorage.getItem('jl_initial_gender');
            if (initialGender === 'femenino' || initialGender === 'masculino') {
              setPlayerGender(initialGender);
              setTargetGenderFilter((prev) => prev || initialGender);
            }
          }
        } catch (err) {
          console.error('Error al obtener perfil para filtro de edad:', err);
        }
      } else {
        setPlayerGender(null);
      }
    }
    loadPlayerAge();
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!filtersRestored) return;
    let isCancelled = false;
    async function loadFeed() {
      try {
        setLoading(true);
        const res = await jobApi.listActive({
          q: searchQuery.trim() || undefined,
          offerType: offerTypeFilter || undefined,
          staffDepartment: staffDepartmentFilter || undefined,
          targetGender:
            offerTypeFilter === 'staff'
              ? undefined
              : isAuthenticated && user?.role === 'player'
              ? playerGender || undefined
              : !isAuthenticated
              ? targetGenderFilter || undefined
              : undefined,
          position: positionFilter || undefined,
          compensationType: compensationFilter || undefined,
          country: geoCountry || undefined,
          state: geoState || undefined,
          city: geoCity || undefined,
          region: regionFilter || undefined,
          playerAge: onlyMyAgeFilter && playerAge ? playerAge : undefined,
          birthYear: !onlyMyAgeFilter && birthYearFilter ? Number(birthYearFilter) : undefined,
          scoutType: scoutTypeFilter || undefined,
          onlyVerified: onlyVerifiedFilter ? true : undefined,
          closingSoon: closingSoonFilter ? true : undefined,
          sortBy,
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE,
        });
        if (!isCancelled && res.data) {
          setJobs(res.data);
          setTotalJobs(typeof res.total === 'number' ? res.total : res.data.length);
        }
      } catch (err) {
        console.error('Error al cargar convocatorias:', err);
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    const timer = setTimeout(() => {
      loadFeed();
    }, 250);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [
    filtersRestored,
    searchQuery,
    offerTypeFilter,
    positionFilter,
    compensationFilter,
    onlyMyAgeFilter,
    playerAge,
    playerGender,
    targetGenderFilter,
    isAuthenticated,
    user?.role,
    scoutTypeFilter,
    onlyVerifiedFilter,
    closingSoonFilter,
    sortBy,
    geoCountry,
    geoState,
    geoCity,
    regionFilter,
    birthYearFilter,
    page,
  ]);

  const handleResetFilters = () => {
    setOfferTypeFilter('');
    setTargetGenderFilter('');
    setSearchQuery('');
    setPositionFilter('');
    setCompensationFilter('');
    setOnlyMyAgeFilter(false);
    setScoutTypeFilter('');
    setOnlyVerifiedFilter(false);
    setClosingSoonFilter(false);
    setSortBy('recent');
    setGeoCountry('');
    setGeoState('');
    setGeoCity('');
    setRegionFilter('');
    setBirthYearFilter('');
    setPage(1);
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem('jl_empleos_filters_v1');
      } catch (e) {}
    }
  };

  const hasActiveFilters = !!(
    offerTypeFilter ||
    targetGenderFilter ||
    searchQuery.trim() ||
    positionFilter ||
    compensationFilter ||
    onlyMyAgeFilter ||
    scoutTypeFilter ||
    onlyVerifiedFilter ||
    closingSoonFilter ||
    sortBy !== 'recent' ||
    !!geoCountry ||
    !!geoState ||
    !!geoCity ||
    !!regionFilter ||
    !!birthYearFilter
  );

  const totalPages = Math.max(1, Math.ceil(totalJobs / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] selection:bg-[#22C55E] selection:text-[#0A0D0C]">
      {/* Masthead Editorial */}
      <header className="border-b border-white/[0.08] bg-[#0A0D0C]">
        <div className="jl-wrap max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-medium text-[#A0A8A3] block mb-2.5">
                {tx(
                  'Captación verificada · Pruebas abiertas y ofertas institucionales',
                  'Verified Scouting · Open Trials & Club Offers'
                )}
              </span>
              <h1 className="jl-display font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
                {tx(
                  'Convocatorias, pruebas y bolsa de empleo',
                  'Open Trials, Club Offers & Football Jobs'
                )}
              </h1>
              <p className="text-sm sm:text-base text-[#A0A8A3] mt-3 max-w-2xl leading-relaxed">
                {tx(
                  'Pruebas abiertas en predios oficiales, ofertas directas de clubes para futbolistas y vacantes para cuerpo técnico y staff profesional.',
                  'Open trials at official club grounds, direct squad offers for players, and vacancies for coaching and technical staff.'
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/destacar"
                data-testid="cta-boost-empleos"
                className="px-4 py-3 rounded-none border border-[#22C55E]/40 bg-[#121715] hover:bg-[#16211B] hover:border-[#22C55E] text-[#ECEAE4] font-semibold text-xs sm:text-[13px] transition-colors inline-flex items-center gap-2 shrink-0"
              >
                <Star className="w-3.5 h-3.5 text-[#22C55E] fill-[#22C55E]" />
                <span>{tx('Destacar en 1.ª página', 'Boost to Page 1')}</span>
              </Link>

              {user?.role === 'scout' && (
                <Link
                  href="/empleos/nueva"
                  className="px-5 py-3 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs sm:text-[13px] transition-colors inline-flex items-center gap-2 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>{tx('Publicar búsqueda', 'Post opportunity')}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="jl-wrap max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Selector Principal Segmentado + Rama Futbolística a la derecha (solo visitantes sin sesión) */}
        <div className="flex flex-col lg:flex-row lg:items-stretch lg:justify-between bg-[#121715] border border-white/[0.09] rounded-none">
          <div
            className="flex items-center overflow-x-auto scrollbar-none divide-x divide-white/[0.08] flex-1 min-w-0"
            role="tablist"
            aria-label={tx('Filtrar por tipo de publicación', 'Filter by listing type')}
          >
          <button
            type="button"
            onClick={() => {
              setOfferTypeFilter('');
              setPositionFilter('');
              setPage(1);
            }}
            data-testid="tab-offer-type-all"
            className={`px-4 py-3 rounded-none text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-2 border-b-2 ${
              offerTypeFilter === ''
                ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                : 'text-[#A0A8A3] hover:text-[#ECEAE4] hover:bg-[#161D1A]/60 border-transparent'
            }`}
          >
            <Layers className="w-4 h-4 text-[#A0A8A3]" />
            <span>{tx('Todas las publicaciones', 'All listings')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOfferTypeFilter('prueba');
              setPositionFilter('');
              setPage(1);
            }}
            data-testid="tab-offer-type-prueba"
            className={`px-4 py-3 rounded-none text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-2 border-b-2 ${
              offerTypeFilter === 'prueba'
                ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                : 'text-[#A0A8A3] hover:text-[#ECEAE4] hover:bg-[#161D1A]/60 border-transparent'
            }`}
          >
            <ClipboardList className="w-4 h-4 text-[#A0A8A3]" />
            <span>{tx('Convocatorias y pruebas', 'Open trials')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOfferTypeFilter('oferta_club');
              setPositionFilter('');
              setPage(1);
            }}
            data-testid="tab-offer-type-oferta-club"
            className={`px-4 py-3 rounded-none text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-2 border-b-2 ${
              offerTypeFilter === 'oferta_club'
                ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                : 'text-[#A0A8A3] hover:text-[#ECEAE4] hover:bg-[#161D1A]/60 border-transparent'
            }`}
          >
            <Briefcase className="w-4 h-4 text-[#A0A8A3]" />
            <span>{tx('Ofertas de clubes', 'Club offers')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOfferTypeFilter('staff');
              setPositionFilter('');
              setPage(1);
            }}
            data-testid="tab-offer-type-staff"
            className={`px-4 py-3 rounded-none text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-2 border-b-2 ${
              offerTypeFilter === 'staff'
                ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                : 'text-[#A0A8A3] hover:text-[#ECEAE4] hover:bg-[#161D1A]/60 border-transparent'
            }`}
          >
            <Users className="w-4 h-4 text-[#A0A8A3]" />
            <span>{tx('Bolsa de staff', 'Coaching & staff jobs')}</span>
          </button>
        </div>

          {!isAuthenticated && offerTypeFilter !== 'staff' && (
            <div className="flex items-center justify-between lg:justify-end gap-2 px-3 py-2 lg:py-1.5 border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#0E1311]/70 shrink-0">
              <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto border border-white/[0.12] bg-[#0E1311]">
                {(
                  [
                    { value: '', es: 'Todas', en: 'All' },
                    { value: 'masculino', es: 'F. Masculino', en: 'Men’s' },
                    { value: 'femenino', es: 'F. Femenino', en: 'Women’s' },
                  ] as const
                ).map((opt) => {
                  const active = targetGenderFilter === opt.value;
                  return (
                    <button
                      key={opt.value || 'all'}
                      type="button"
                      data-testid={`filter-branch-${opt.value || 'all'}`}
                      onClick={() => {
                        setTargetGenderFilter(opt.value);
                        setPage(1);
                      }}
                      className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#22C55E] text-[#0A0D0C]'
                          : 'text-[#A0A8A3] hover:text-[#ECEAE4]'
                      }`}
                    >
                      {tx(opt.es, opt.en)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Banner informativo sobrio para Bolsa de Staff */}
        {offerTypeFilter === 'staff' && (!isAuthenticated || user?.role !== 'staff') && (
          <div className="rounded-none border border-white/[0.12] bg-[#121715] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <h3 className="jl-display font-display text-base font-bold text-[#ECEAE4]">
                {tx(
                  'Fichas y oportunidades para cuerpo técnico y profesionales',
                  'Profiles & opportunities for coaching and technical staff'
                )}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#A0A8A3] max-w-2xl leading-relaxed">
                {tx(
                  'Directores técnicos, preparadores físicos, analistas de video, kinesiólogos y utileros pueden crear su ficha técnica con trayectoria, licencias oficiales y portafolio digital.',
                  'Head coaches, fitness coaches, video analysts, physiotherapists, and kit managers can build an official profile showcasing their career history, licenses, and digital portfolio.'
                )}
              </p>
            </div>
            <Link
              href={isAuthenticated ? '/wizard/staff' : '/registro?role=staff'}
              className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs sm:text-[13px] transition-colors shrink-0"
            >
              {tx('Crear ficha de staff', 'Create staff profile')}
            </Link>
          </div>
        )}

        {/* Panel de Búsqueda y Filtros Deportivos */}
        <div className="rounded-none border border-white/[0.09] bg-[#121715] p-5 sm:p-6 space-y-5 text-[#ECEAE4]">
          <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <Filter className="w-4 h-4 text-[#A0A8A3]" />
              <span className="text-xs sm:text-[13px] font-semibold text-[#ECEAE4]">
                {tx('Filtros de búsqueda', 'Search filters')}
              </span>
              {hasActiveFilters && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-none text-xs font-medium bg-[#0E1311] text-[#ECEAE4] border border-white/[0.14]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                  <span>{tx('Activos', 'Active')}</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className={`h-8 px-3 rounded-none text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                hasActiveFilters
                  ? 'border border-white/[0.18] bg-[#0E1311] text-[#ECEAE4] hover:bg-[#161D1A] hover:border-white/[0.3] cursor-pointer'
                  : 'text-[#A0A8A3]/50 border border-white/[0.06] opacity-50 cursor-not-allowed'
              }`}
              data-testid="btn-reset-filters"
              title={
                hasActiveFilters
                  ? tx('Limpiar todos los filtros', 'Clear all filters')
                  : tx('No hay filtros activos', 'No active filters')
              }
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{tx('Limpiar filtros', 'Reset filters')}</span>
            </button>
          </div>

          {/* Fila 1: Buscador por texto libre */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#A0A8A3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder={
                offerTypeFilter === 'staff'
                  ? tx(
                      'Buscar por cargo, licencia, club o ciudad (ej: Analista de Video, Director Técnico, Preparador Físico)...',
                      'Search by role, license, club, or city (e.g. Video Analyst, Head Coach, Fitness Coach)...'
                    )
                  : tx(
                      'Buscar por posición, club, ciudad o palabra clave (ej: Delantero, Buenos Aires, Reserva)...',
                      'Search by position, club, city, or keyword (e.g. Striker, Buenos Aires, U20)...'
                    )
              }
              className="form-control w-full h-11 pl-11 pr-4 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs sm:text-sm text-[#ECEAE4] placeholder-[#A0A8A3] focus:border-white/[0.3] focus:outline-none transition-colors"
              data-testid="input-search-query"
            />
          </div>

          {/* Chips rápidos globales y deportivos de 1 clic */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {(
              [
                { id: '', es: 'Todo el mundo', en: 'Worldwide' },
                { id: 'latam', es: 'Sudamérica & LATAM', en: 'South America & LATAM' },
                { id: 'europe', es: 'España & Europa', en: 'Spain & Europe' },
                { id: 'north_america', es: 'México & EE.UU.', en: 'Mexico & USA' },
              ] as const
            ).map((reg) => {
              const active = regionFilter === reg.id;
              return (
                <button
                  key={reg.id || 'world'}
                  type="button"
                  data-testid={`chip-region-${reg.id || 'all'}`}
                  onClick={() => {
                    setRegionFilter(reg.id);
                    if (reg.id) setGeoCountry('');
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-none text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#22C55E] text-[#0A0D0C] border-[#22C55E]'
                      : 'bg-[#0E1311] text-[#A0A8A3] border-white/[0.12] hover:text-[#ECEAE4] hover:border-white/[0.25]'
                  }`}
                >
                  {tx(reg.es, reg.en)}
                </button>
              );
            })}

            <button
              type="button"
              data-testid="chip-housing"
              onClick={() => {
                setCompensationFilter(compensationFilter === 'hospedaje' ? '' : 'hospedaje');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-none text-xs font-semibold border transition-colors cursor-pointer ${
                compensationFilter === 'hospedaje'
                  ? 'bg-[#22C55E] text-[#0A0D0C] border-[#22C55E]'
                  : 'bg-[#0E1311] text-[#A0A8A3] border-white/[0.12] hover:text-[#ECEAE4] hover:border-white/[0.25]'
              }`}
            >
              {tx('Con hospedaje / beca', 'Housing / Scholarship')}
            </button>

            <button
              type="button"
              data-testid="chip-verified"
              onClick={() => {
                setOnlyVerifiedFilter(!onlyVerifiedFilter);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-none text-xs font-semibold border transition-colors cursor-pointer ${
                onlyVerifiedFilter
                  ? 'bg-[#22C55E] text-[#0A0D0C] border-[#22C55E]'
                  : 'bg-[#0E1311] text-[#A0A8A3] border-white/[0.12] hover:text-[#ECEAE4] hover:border-white/[0.25]'
              }`}
            >
              {tx('Clubes verificados', 'Verified clubs')}
            </button>
          </div>

          {/* Botón expandir/ocultar filtros (solo móvil) */}
          <div className="flex md:hidden items-center justify-between">
            <button
              type="button"
              onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
              data-testid="btn-toggle-filters"
              className="flex items-center justify-between w-full h-10 px-3.5 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#A0A8A3]" />
                <span>
                  {isMobileFiltersOpen
                    ? tx('Ocultar filtros', 'Hide filters')
                    : tx('Filtrar convocatorias', 'Filter listings')}
                </span>
              </div>
              {hasActiveFilters && (
                <span className="px-2 py-0.5 rounded-none text-xs font-medium bg-[#161D1A] text-[#22C55E] border border-[#22C55E]/30">
                  {tx('Activos', 'Active')}
                </span>
              )}
            </button>
          </div>

          {/* Selector Geográfico Encadenado Ultraliviano (País → Provincia → Ciudad) */}
          <div className={`${isMobileFiltersOpen ? 'block' : 'hidden'} md:block pt-3 border-t border-white/[0.08]`}>
            <GeoLocationFilter
              country={geoCountry}
              state={geoState}
              city={geoCity}
              onChange={({ country, state, city }) => {
                setGeoCountry(country);
                setGeoState(state);
                setGeoCity(city);
                if (country) setRegionFilter('');
                setPage(1);
              }}
              compact={true}
            />
          </div>

          {/* Fila 2: Selects organizados en 5 columnas limpias en desktop */}
          <div className={`${isMobileFiltersOpen ? 'grid' : 'hidden'} md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center`}>
            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Tipo de oportunidad', 'Opportunity type')}
              </label>
              <select
                value={offerTypeFilter}
                onChange={(e) => {
                  setOfferTypeFilter(e.target.value as '' | JobOfferType);
                  setPositionFilter('');
                  setPage(1);
                }}
                className="form-control w-full h-10 px-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs sm:text-[13px] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none cursor-pointer transition-colors"
                data-testid="select-offer-type-filter"
              >
                <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Todas (Pruebas, Clubes y Staff)', 'All (Trials, Club Offers & Staff)')}
                </option>
                <option value="prueba" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Convocatorias de Pruebas', 'Open Club Trials')}
                </option>
                <option value="oferta_club" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Ofertas Directas de Clubes', 'Direct Club Offers')}
                </option>
                <option value="staff" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Bolsa de Empleo Staff / CT', 'Coaching & Technical Staff Jobs')}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {offerTypeFilter === 'staff'
                  ? tx('Cargo / Rol de staff', 'Staff role')
                  : tx('Posición o rol', 'Position or role')}
              </label>
              <select
                value={positionFilter}
                onChange={(e) => {
                  setPositionFilter(e.target.value);
                  setPage(1);
                }}
                className="form-control w-full h-10 px-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs sm:text-[13px] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none cursor-pointer transition-colors"
                data-testid="select-position-filter"
              >
                <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                  {offerTypeFilter === 'staff'
                    ? tx('Todos los cargos de Staff', 'All staff roles')
                    : tx('Todas las posiciones / roles', 'All positions & roles')}
                </option>
                {offerTypeFilter === 'staff' ? (
                  STAFF_POSITIONS.map((pos) => (
                    <option key={pos} value={pos} className="bg-[#0E1311] text-[#ECEAE4]">
                      {renderJobPosition(pos, isEn)}
                    </option>
                  ))
                ) : offerTypeFilter === '' ? (
                  <>
                    <optgroup label={tx('Posiciones de Futbolista', 'Player Positions')} className="bg-[#0E1311] text-[#ECEAE4]">
                      {STANDARD_POSITIONS.map((pos) => (
                        <option key={pos} value={pos} className="bg-[#0E1311] text-[#ECEAE4]">
                          {renderJobPosition(pos, isEn)}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={tx('Cuerpo Técnico y Staff', 'Coaching & Technical Staff')} className="bg-[#0E1311] text-[#ECEAE4]">
                      {STAFF_POSITIONS.map((pos) => (
                        <option key={pos} value={pos} className="bg-[#0E1311] text-[#ECEAE4]">
                          {renderJobPosition(pos, isEn)}
                        </option>
                      ))}
                    </optgroup>
                  </>
                ) : (
                  STANDARD_POSITIONS.map((pos) => (
                    <option key={pos} value={pos} className="bg-[#0E1311] text-[#ECEAE4]">
                      {renderJobPosition(pos, isEn)}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Condición económica', 'Compensation')}
              </label>
              <select
                value={compensationFilter}
                onChange={(e) => {
                  setCompensationFilter(e.target.value);
                  setPage(1);
                }}
                className="form-control w-full h-10 px-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs sm:text-[13px] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none cursor-pointer transition-colors"
                data-testid="select-compensation-filter"
              >
                <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Todas las condiciones', 'All compensation types')}
                </option>
                <option value="sueldo" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Contrato / Sueldo', 'Contract / Salary')}
                </option>
                <option value="viaticos" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Viáticos Cubiertos', 'Travel & Expenses Covered')}
                </option>
                <option value="hospedaje" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Pensión / Hospedaje', 'Housing / Club Residence')}
                </option>
                <option value="amateur" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Solo Deportivo / Ad Honorem', 'Amateur / Sporting Only')}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Tipo de institución', 'Organization type')}
              </label>
              <select
                value={scoutTypeFilter}
                onChange={(e) => {
                  setScoutTypeFilter(e.target.value);
                  setPage(1);
                }}
                data-testid="select-scout-type-filter"
                className="form-control w-full h-10 px-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs sm:text-[13px] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none cursor-pointer transition-colors"
              >
                <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Todo tipo de institución', 'All organizations')}
                </option>
                <option value="club" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Clubes Oficiales', 'Official Clubs')}
                </option>
                <option value="academia" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Academias Formativas', 'Youth Academies')}
                </option>
                <option value="agencia" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Agencias / Representantes', 'Agencies / Agents')}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Categoría / Año nac.', 'Category / Birth year')}
              </label>
              <select
                value={birthYearFilter}
                onChange={(e) => {
                  setBirthYearFilter(e.target.value);
                  if (e.target.value) setOnlyMyAgeFilter(false);
                  setPage(1);
                }}
                data-testid="select-birth-year-filter"
                className="form-control w-full h-10 px-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs sm:text-[13px] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none cursor-pointer transition-colors"
              >
                <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Todas las edades', 'All ages')}
                </option>
                {Array.from({ length: 16 }, (_, i) => new Date().getFullYear() - 13 - i).map((yr) => (
                  <option key={yr} value={String(yr)} className="bg-[#0E1311] text-[#ECEAE4]">
                    {tx(`Categoría ${yr} (${new Date().getFullYear() - yr} años)`, `Class ${yr} (Age ${new Date().getFullYear() - yr})`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Fila 3: Badges rápidos y Ordenamiento */}
          <div className={`${isMobileFiltersOpen ? 'flex' : 'hidden'} pt-3.5 border-t border-white/[0.08] flex-wrap items-center justify-between gap-3`}>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOnlyVerifiedFilter(!onlyVerifiedFilter);
                  setPage(1);
                }}
                data-testid="btn-filter-only-verified"
                className={`px-3.5 py-2 rounded-none text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  onlyVerifiedFilter
                    ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                    : 'bg-[#0E1311] text-[#A0A8A3] border-white/[0.12] hover:border-white/[0.25] hover:text-[#ECEAE4]'
                }`}
              >
                <span className={onlyVerifiedFilter ? 'text-[#22C55E]' : 'text-[#A0A8A3]'}>✓</span>
                <span>{tx('Solo clubes verificados', 'Verified clubs only')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setClosingSoonFilter(!closingSoonFilter);
                  setPage(1);
                }}
                data-testid="btn-filter-closing-soon"
                className={`px-3.5 py-2 rounded-none text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  closingSoonFilter
                    ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                    : 'bg-[#0E1311] text-[#A0A8A3] border-white/[0.12] hover:border-white/[0.25] hover:text-[#ECEAE4]'
                }`}
              >
                <Calendar className={`w-3.5 h-3.5 ${closingSoonFilter ? 'text-[#22C55E]' : 'text-[#A0A8A3]'}`} />
                <span>{tx('Con fecha límite', 'With deadline')}</span>
              </button>

              {isAuthenticated && user?.role === 'player' && playerAge && (
                <button
                  type="button"
                  onClick={() => {
                    setOnlyMyAgeFilter(!onlyMyAgeFilter);
                    setPage(1);
                  }}
                  className={`px-3.5 py-2 rounded-none text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 tabular-nums ${
                    onlyMyAgeFilter
                      ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                      : 'bg-[#0E1311] text-[#A0A8A3] border-white/[0.12] hover:border-white/[0.25] hover:text-[#ECEAE4]'
                  }`}
                  data-testid="btn-filter-my-age"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${onlyMyAgeFilter ? 'text-[#22C55E]' : 'text-[#A0A8A3]'}`} />
                  <span>
                    {tx(
                      `Aptas para mi edad (${playerAge} años)`,
                      `Eligible for my age (${playerAge} yrs)`
                    )}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#A0A8A3]">{tx('Ordenar:', 'Sort:')}</span>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as any);
                    setPage(1);
                  }}
                  data-testid="select-sort-jobs"
                  className="form-select h-9 px-3 text-xs rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none w-auto cursor-pointer"
                >
                  <option value="recent" className="bg-[#0E1311] text-[#ECEAE4]">
                    {tx('Más recientes primero', 'Newest first')}
                  </option>
                  <option value="closing_soon" className="bg-[#0E1311] text-[#ECEAE4]">
                    {tx('Próximas a cerrar', 'Closing soon')}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Resumen de resultados encontrados */}
        <div className="flex items-center justify-between text-xs sm:text-[13px] text-[#A0A8A3] tabular-nums">
          <span>
            <strong className="text-[#ECEAE4] font-semibold">{totalJobs}</strong>{' '}
            {offerTypeFilter === 'prueba'
              ? totalJobs === 1
                ? tx('convocatoria de prueba encontrada', 'open trial found')
                : tx('convocatorias de pruebas encontradas', 'open trials found')
              : offerTypeFilter === 'oferta_club'
              ? totalJobs === 1
                ? tx('oferta directa de club encontrada', 'direct club offer found')
                : tx('ofertas directas de clubes encontradas', 'direct club offers found')
              : offerTypeFilter === 'staff'
              ? totalJobs === 1
                ? tx('búsqueda de staff técnico encontrada', 'staff vacancy found')
                : tx('búsquedas de staff técnico encontradas', 'staff vacancies found')
              : totalJobs === 1
              ? tx('convocatoria activa encontrada', 'active listing found')
              : tx('convocatorias activas encontradas', 'active listings found')}
            {totalJobs > 0 && (
              <span className="text-[#A0A8A3] ml-1.5">
                {tx(
                  `(Página ${page} de ${totalPages} · ${jobs.length} en pantalla)`,
                  `(Page ${page} of ${totalPages} · ${jobs.length} shown)`
                )}
              </span>
            )}
          </span>
          {hasActiveFilters && (
            <span className="inline-flex items-center gap-1.5 text-[#ECEAE4] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              <span>{tx('Filtros aplicados', 'Filters applied')}</span>
            </span>
          )}
        </div>

        {/* Banner superior */}
        {!loading && jobs.length > 0 && <AdSlot format="horizontal" />}

        {/* Jobs Feed */}
        {loading && jobs.length === 0 ? (
          <div className="py-16 text-center border border-white/[0.08] bg-[#121715]">
            <div className="w-9 h-9 border-2 border-white/[0.14] border-t-[#22C55E] rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs sm:text-[13px] text-[#A0A8A3]">
              {tx('Buscando publicaciones activas...', 'Searching active listings...')}
            </p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-none border border-white/[0.09] bg-[#121715] p-12 text-center space-y-3">
            <Trophy className="w-10 h-10 text-[#A0A8A3] mx-auto" />
            <h3 className="jl-display font-display text-lg font-bold text-[#ECEAE4]">
              {tx(
                'No se encontraron publicaciones para estos filtros',
                'No listings match your current filters'
              )}
            </h3>
            <p className="text-xs sm:text-[13px] text-[#A0A8A3] max-w-sm mx-auto leading-relaxed">
              {tx(
                'Prueba cambiando la palabra clave, alternando entre pruebas, ofertas de clubes y bolsa de staff, o restableciendo los filtros.',
                'Try adjusting your keyword, switching between open trials, club offers, and staff jobs, or resetting all filters.'
              )}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs transition-colors inline-flex items-center gap-1.5 mt-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{tx('Ver todas las publicaciones', 'View all listings')}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job, index) => (
              <React.Fragment key={job.id}>
                <JobCard
                  job={job}
                  onShare={(j) => setSelectedJobForShare(j)}
                  showActions={true}
                />
                {(index + 1) % 3 === 0 && index < jobs.length - 1 && (
                  <div className="col-span-1 md:hidden">
                    <AdSlot
                      format="in-feed"
                      singleSlotIndex={Math.floor(index / 3) % 4}
                    />
                  </div>
                )}
                {(index + 1) % 6 === 0 && index < jobs.length - 1 && (
                  <div className="hidden md:block col-span-1 md:col-span-2 lg:col-span-3">
                    <AdSlot format="in-feed" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Controles de Paginación Server-Side */}
        {!loading && totalJobs > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#121715] border border-white/[0.09] rounded-none px-5 py-4 text-[#ECEAE4]">
            <span className="text-xs text-[#A0A8A3] tabular-nums">
              {tx('Página', 'Page')} <strong className="text-[#ECEAE4]">{page}</strong> {tx('de', 'of')}{' '}
              <strong className="text-[#ECEAE4]">{totalPages}</strong> (
              {totalJobs}{' '}
              {totalJobs === 1 ? tx('publicación', 'listing') : tx('publicaciones', 'listings')} ·{' '}
              {PAGE_SIZE} {tx('por página', 'per page')})
            </span>
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3.5 py-2 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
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
                  className={`w-9 h-9 rounded-none text-xs tabular-nums font-semibold transition-colors cursor-pointer ${
                    pNum === page
                      ? 'bg-[#22C55E] text-[#0A0D0C] font-bold'
                      : 'bg-[#0E1311] text-[#A0A8A3] border border-white/[0.12] hover:border-white/[0.25] hover:text-[#ECEAE4]'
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
                className="px-3.5 py-2 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
              >
                {tx('Siguiente', 'Next')}
              </button>
            </div>
          </div>
        )}

        {!loading && jobs.length > 0 && <AdSlot format="horizontal" />}
      </div>

      {selectedJobForShare && (
        <JobShareModal
          isOpen={!!selectedJobForShare}
          onClose={() => setSelectedJobForShare(null)}
          job={selectedJobForShare}
        />
      )}
    </div>
  );
}
