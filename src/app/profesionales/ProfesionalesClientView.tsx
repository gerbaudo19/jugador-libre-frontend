'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateStaffDepartment } from '@/i18n/football-taxonomy';
import { playerApi } from '../../lib/api';
import { DirectoryPlayerItem } from '../../types/player';
import { getAvatarUrl } from '@/utils/avatar';
import { cleanDisplayCity, sanitizeIsoDatesInText } from '@/utils/date';
import { AvatarImage } from '../../components/common/AvatarImage';
import { GeoLocationFilter } from '../../components/common/GeoLocationFilter';
import { AdSlot } from '@/components/ads/AdSlot';
import { ShortlistToggleButton, ShortlistTray } from '../../components/scouting/ShortlistTray';
import {
  STAFF_DEPARTMENTS,
  ALL_STAFF_ROLES,
  getStaffDepartmentConfig,
} from '../../constants/staff-departments';
import {
  Search,
  Filter,
  RotateCcw,
  Briefcase,
  Award,
  Wrench,
  MapPin,
  Plane,
  Eye,
  Globe,
  Linkedin,
  ExternalLink,
  Layers,
  Star,
} from 'lucide-react';

const PAGE_SIZE = 15;

export function ProfesionalesClientView({
  initialStaff = [],
  initialTotal = 0,
}: {
  initialStaff?: DirectoryPlayerItem[];
  initialTotal?: number;
} = {}) {
  const { user, isAuthenticated } = useAuth();
  const { locale, tx } = useLanguage();
  const searchParams = useSearchParams();

  const [staffList, setStaffList] = useState<DirectoryPlayerItem[]>(initialStaff);
  const [total, setTotal] = useState(initialTotal || initialStaff.length);
  const [loading, setLoading] = useState(initialStaff.length === 0);

  // Filtros
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [country, setCountry] = useState('');
  const [geoState, setGeoState] = useState('');
  const [city, setCity] = useState('');
  const [onlyCanRelocate, setOnlyCanRelocate] = useState(false);
  const [onlyEuPassport, setOnlyEuPassport] = useState(false);
  const [onlyHasVideo, setOnlyHasVideo] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'age_desc' | 'age_asc'>('recent');
  const [page, setPage] = useState(1);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [filtersRestored, setFiltersRestored] = useState(false);

  // Restaurar filtros de sessionStorage
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('jl_staff_directory_filters_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.searchQuery !== undefined) setSearchQuery(parsed.searchQuery);
        if (parsed.selectedDepartment !== undefined) setSelectedDepartment(parsed.selectedDepartment);
        if (parsed.selectedRole !== undefined) setSelectedRole(parsed.selectedRole);
        if (parsed.country !== undefined) setCountry(parsed.country);
        if (parsed.geoState !== undefined) setGeoState(parsed.geoState);
        if (parsed.city !== undefined) setCity(parsed.city);
        if (parsed.onlyCanRelocate !== undefined) setOnlyCanRelocate(parsed.onlyCanRelocate);
        if (parsed.onlyEuPassport !== undefined) setOnlyEuPassport(parsed.onlyEuPassport);
        if (parsed.onlyHasVideo !== undefined) setOnlyHasVideo(parsed.onlyHasVideo);
        if (parsed.sortBy !== undefined) setSortBy(parsed.sortBy);
        if (parsed.page !== undefined) setPage(parsed.page);
      }
    } catch (e) {
      console.error('Error restaurando filtros de staff:', e);
    } finally {
      setFiltersRestored(true);
    }
  }, []);

  // Sincronizar departamento desde ?departamento= en URL (ej. desde desplegable del navbar)
  useEffect(() => {
    const depParam = searchParams.get('departamento');
    if (!depParam) return;
    const matched = STAFF_DEPARTMENTS.find(
      (d) => d.id === depParam || d.name.toLowerCase() === depParam.toLowerCase()
    );
    if (matched) {
      setSelectedDepartment(matched.name);
      setSelectedRole('');
      setPage(1);
    }
  }, [searchParams]);

  // Guardar filtros en sessionStorage
  useEffect(() => {
    if (!filtersRestored) return;
    try {
      const stateToSave = {
        searchQuery,
        selectedDepartment,
        selectedRole,
        country,
        geoState,
        city,
        onlyCanRelocate,
        onlyEuPassport,
        onlyHasVideo,
        sortBy,
        page,
      };
      sessionStorage.setItem('jl_staff_directory_filters_v1', JSON.stringify(stateToSave));
    } catch (e) {}
  }, [
    filtersRestored,
    searchQuery,
    selectedDepartment,
    selectedRole,
    country,
    geoState,
    city,
    onlyCanRelocate,
    onlyEuPassport,
    onlyHasVideo,
    sortBy,
    page,
  ]);

  const loadStaff = async () => {
    setLoading(true);
    try {
      const res = await playerApi.exploreDirectory({
        isStaff: true,
        q: searchQuery.trim() || undefined,
        staffDepartment: selectedDepartment || undefined,
        primaryPosition: selectedRole || undefined,
        country: country || undefined,
        state: geoState || undefined,
        city: city || undefined,
        canRelocate: onlyCanRelocate ? true : undefined,
        hasEuPassport: onlyEuPassport ? true : undefined,
        hasVideo: onlyHasVideo ? true : undefined,
        sortBy,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      });

      if (res.data) {
        setStaffList(res.data);
        const serverTotal = (res as any).total ?? (res as any).pagination?.total ?? res.data.length;
        setTotal(serverTotal);
      }
    } catch (err: any) {
      console.error('Error al cargar directorio de staff:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!filtersRestored) return;
    loadStaff();
  }, [
    filtersRestored,
    searchQuery,
    selectedDepartment,
    selectedRole,
    country,
    geoState,
    city,
    onlyCanRelocate,
    onlyEuPassport,
    onlyHasVideo,
    sortBy,
    page,
  ]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedDepartment('');
    setSelectedRole('');
    setCountry('');
    setGeoState('');
    setCity('');
    setOnlyCanRelocate(false);
    setOnlyEuPassport(false);
    setOnlyHasVideo(false);
    setSortBy('recent');
    setPage(1);
    try {
      sessionStorage.removeItem('jl_staff_directory_filters_v1');
    } catch (e) {}
  };

  const hasActiveFilters = Boolean(
    searchQuery ||
    selectedDepartment ||
    selectedRole ||
    country ||
    geoState ||
    city ||
    onlyCanRelocate ||
    onlyEuPassport ||
    onlyHasVideo ||
    sortBy !== 'recent'
  );

  const activeDepartmentRoles = selectedDepartment
    ? STAFF_DEPARTMENTS.find((d) => d.name === selectedDepartment)?.roles || ALL_STAFF_ROLES
    : ALL_STAFF_ROLES;

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] selection:bg-[#22C55E] selection:text-[#0A0D0C]">
      {/* Masthead Editorial */}
      <header className="border-b border-white/[0.08] bg-[#0A0D0C]">
        <div className="jl-wrap max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-8">
          <span className="text-xs font-medium text-[#A0A8A3] block mb-2.5">
            {tx(
              'Estructura deportiva · Cuerpo técnico y especialistas',
              'Sporting Structure · Coaching Staff & Specialists'
            )}
          </span>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="jl-display font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
                {tx(
                  'Directorio de profesionales y staff técnico',
                  'Coaching & Technical Staff Directory'
                )}
              </h1>
              <p className="text-sm sm:text-base text-[#A0A8A3] mt-3 max-w-2xl leading-relaxed">
                {tx(
                  'Cuerpo técnico, rendimiento médico, scouting, logística y gestión institucional para clubes y agencias de fútbol.',
                  'Coaching staff, sports medicine, talent scouting, kit & pitch operations, and club management specialists.'
                )}
              </p>
            </div>

            <Link
              href="/destacar"
              data-testid="cta-boost-profesionales"
              className="px-4 py-2.5 rounded-none border border-[#22C55E]/40 bg-[#121715] hover:bg-[#16211B] hover:border-[#22C55E] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0 self-start md:self-end"
            >
              <Star className="w-3.5 h-3.5 text-[#22C55E] fill-[#22C55E]" />
              <span>{tx('Destacar mi perfil', 'Boost my profile')}</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="jl-wrap max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Selector Segmentado de Departamentos */}
        <div
          className="flex items-center bg-[#121715] border border-white/[0.09] rounded-none overflow-x-auto scrollbar-none divide-x divide-white/[0.08]"
          role="tablist"
          aria-label={tx('Filtrar por departamento de staff', 'Filter by staff department')}
        >
          <button
            type="button"
            onClick={() => {
              setSelectedDepartment('');
              setSelectedRole('');
              setPage(1);
            }}
            className={`px-4 py-3 rounded-none text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-2 border-b-2 ${
              !selectedDepartment
                ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                : 'text-[#A0A8A3] hover:text-[#ECEAE4] hover:bg-[#161D1A]/60 border-transparent'
            }`}
          >
            <Layers className="w-4 h-4 text-[#A0A8A3]" />
            <span>{tx('Todos los departamentos', 'All departments')}</span>
          </button>

          {STAFF_DEPARTMENTS.map((dept) => {
            const isSelected = selectedDepartment === dept.name;
            const translatedDept = translateStaffDepartment(dept, locale);
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => {
                  setSelectedDepartment(isSelected ? '' : dept.name);
                  setSelectedRole('');
                  setPage(1);
                }}
                className={`px-4 py-3 rounded-none text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-2 border-b-2 ${
                  isSelected
                    ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                    : 'text-[#A0A8A3] hover:text-[#ECEAE4] hover:bg-[#161D1A]/60 border-transparent'
                }`}
              >
                <span>{translatedDept.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Panel de Búsqueda y Filtros Unificado */}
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
              data-testid="btn-reset-filters"
              className={`h-8 px-3 rounded-none text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                hasActiveFilters
                  ? 'border border-white/[0.18] bg-[#0E1311] text-[#ECEAE4] hover:bg-[#161D1A] hover:border-white/[0.3] cursor-pointer'
                  : 'text-[#A0A8A3]/50 border border-white/[0.06] opacity-50 cursor-not-allowed'
              }`}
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

          {/* Buscador por texto libre */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#A0A8A3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder={tx(
                'Buscar por nombre, apellido, especialidad o ciudad...',
                'Search by name, specialty, license, or city...'
              )}
              className="w-full h-11 pl-11 pr-4 bg-[#0E1311] border border-white/[0.12] rounded-none text-xs sm:text-sm text-[#ECEAE4] placeholder-[#A0A8A3] focus:outline-none focus:border-white/[0.3] transition-colors"
            />
          </div>

          {/* Botón expandir/ocultar filtros */}
          <div className="flex items-center justify-between">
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
                    : tx('Filtrar profesionales', 'Filter staff')}
                </span>
              </div>
              {hasActiveFilters && (
                <span className="px-2 py-0.5 rounded-none text-xs font-medium bg-[#161D1A] text-[#22C55E] border border-[#22C55E]/30">
                  {tx('Activos', 'Active')}
                </span>
              )}
            </button>
          </div>

          <div className={`${isMobileFiltersOpen ? 'grid' : 'hidden'} grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`}>
            {/* Especialidad / Puesto */}
            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Puesto / Especialidad', 'Role / Specialty')}
              </label>
              <select
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  setPage(1);
                }}
                className="w-full h-10 px-3 text-xs sm:text-[13px] rounded-none border border-white/[0.12] bg-[#0E1311] text-[#ECEAE4] focus:outline-none focus:border-white/[0.3] cursor-pointer transition-colors"
              >
                <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Cualquier especialidad', 'Any role / specialty')}
                </option>
                {activeDepartmentRoles.map((role) => (
                  <option key={role} value={role} className="bg-[#0E1311] text-[#ECEAE4]">
                    {translatePosition(role, locale)}
                  </option>
                ))}
              </select>
            </div>

            {/* Ordenamiento */}
            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Ordenar por', 'Sort by')}
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full h-10 px-3 text-xs sm:text-[13px] rounded-none border border-white/[0.12] bg-[#0E1311] text-[#ECEAE4] focus:outline-none focus:border-white/[0.3] cursor-pointer transition-colors"
              >
                <option value="recent" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Más recientes primero', 'Newest first')}
                </option>
                <option value="age_desc" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Mayor edad / experiencia', 'Most experienced / oldest')}
                </option>
                <option value="age_asc" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Menor edad', 'Youngest first')}
                </option>
              </select>
            </div>

            {/* Filtros booleanos */}
            <div className="flex flex-col justify-end gap-2.5">
              <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#A0A8A3] hover:text-[#ECEAE4] transition-colors">
                <input
                  type="checkbox"
                  checked={onlyCanRelocate}
                  onChange={(e) => {
                    setOnlyCanRelocate(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded-none accent-[#22C55E] w-4 h-4"
                />
                <span>
                  {tx('Disponibilidad para viajar / mudarse', 'Willing to travel / relocate')}
                </span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#A0A8A3] hover:text-[#ECEAE4] transition-colors">
                <input
                  type="checkbox"
                  checked={onlyEuPassport}
                  onChange={(e) => {
                    setOnlyEuPassport(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded-none accent-[#22C55E] w-4 h-4"
                />
                <span>{tx('Pasaporte comunitario (UE)', 'EU Passport')}</span>
              </label>
            </div>
          </div>

          {/* Filtro Geográfico */}
          <div className={`pt-3.5 border-t border-white/[0.08] ${isMobileFiltersOpen ? 'block' : 'hidden'}`}>
            <GeoLocationFilter
              country={country}
              state={geoState}
              city={city}
              onChange={({ country: c, state: s, city: ct }) => {
                setCountry(c);
                setGeoState(s);
                setCity(ct);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* Resumen de resultados encontrados */}
        <div className="flex items-center justify-between text-xs sm:text-[13px] text-[#A0A8A3] tabular-nums">
          <span>
            <strong className="text-[#ECEAE4] font-semibold">{total}</strong>{' '}
            {total === 1
              ? tx('profesional encontrado', 'staff professional found')
              : tx('profesionales encontrados', 'staff professionals found')}
            {total > 0 && (
              <span className="text-[#A0A8A3] ml-1.5">
                {tx(
                  `(Página ${page} de ${totalPages} · ${staffList.length} en pantalla · ${PAGE_SIZE} por página)`,
                  `(Page ${page} of ${totalPages} · ${staffList.length} shown · ${PAGE_SIZE} per page)`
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
        {!loading && staffList.length > 0 && <AdSlot format="horizontal" />}

        {/* Resultados */}
        {loading && staffList.length === 0 ? (
          <div className="w-full py-16 flex flex-col items-center justify-center text-center border border-white/[0.08] bg-[#121715]">
            <div className="w-9 h-9 border-2 border-white/[0.14] border-t-[#22C55E] rounded-full animate-spin mb-3" />
            <p className="text-sm font-semibold text-[#ECEAE4]">
              {tx('Buscando profesionales de staff...', 'Searching coaching & technical staff...')}
            </p>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {tx('Conectando perfiles especializados', 'Loading verified specialist profiles')}
            </p>
          </div>
        ) : staffList.length === 0 ? (
          <div className="rounded-none border border-white/[0.09] bg-[#121715] p-12 text-center space-y-4 text-[#ECEAE4]">
            <div className="w-12 h-12 bg-[#0E1311] text-[#A0A8A3] border border-white/[0.12] rounded-none flex items-center justify-center mx-auto">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h3 className="jl-display font-display text-lg font-bold text-[#ECEAE4]">
                {tx(
                  'No se encontraron profesionales con estos criterios',
                  'No staff professionals match your criteria'
                )}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#A0A8A3] mt-1.5 max-w-md mx-auto leading-relaxed">
                {tx(
                  'Prueba relajando los filtros geográficos, cambiando de departamento o buscando por otro término.',
                  'Try broadening your location filters, switching departments, or searching with another keyword.'
                )}
              </p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{tx('Restablecer filtros', 'Reset filters')}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {staffList.map((staff, index) => {
              const deptConfig = translateStaffDepartment(
                getStaffDepartmentConfig(staff.staff_department),
                locale
              );
              const fullName = `${staff.first_name} ${staff.last_name}`;
              const avatar = getAvatarUrl(staff.avatar_url);
              const toolsList = (staff.tools_software || '')
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean);

              return (
                <React.Fragment key={staff.id}>
                <div
                  data-testid={`staff-card-${staff.id}`}
                  className={`hover:bg-[#161D1A] border rounded-none overflow-hidden transition-colors flex flex-col justify-between group ${
                    staff.is_featured
                      ? 'bg-[#131B17] border-[#22C55E]/55 hover:border-[#22C55E]'
                      : 'bg-[#121715] border-white/[0.09] hover:border-white/[0.22]'
                  }`}
                >
                  <div className="p-6 space-y-4">
                    {/* Header del profesional */}
                    <div className="flex items-start gap-3.5">
                      <div className="w-14 h-14 rounded-none overflow-hidden bg-[#0E1311] shrink-0 border border-white/[0.14] flex items-center justify-center">
                        <AvatarImage
                          src={avatar}
                          alt={fullName}
                          fallback={
                            <span className="jl-display font-display text-lg font-bold text-[#ECEAE4]">
                              {staff.first_name?.[0]}
                              {staff.last_name?.[0]}
                            </span>
                          }
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {staff.is_featured && (
                            <span
                              data-testid="badge-featured-staff"
                              className="text-xs font-bold px-2 py-0.5 rounded-none bg-[#22C55E] text-[#0A0D0C] inline-flex items-center gap-1"
                            >
                              <Star className="w-3 h-3 fill-current" />
                              <span>{tx('Destacado', 'Featured')}</span>
                            </span>
                          )}
                          <span className="text-xs font-medium px-2 py-0.5 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.12] inline-flex items-center gap-1">
                            <span className="truncate max-w-[160px]">{deptConfig.shortName}</span>
                          </span>
                          {staff.can_relocate && (
                            <span
                              className="text-xs font-medium text-[#A0A8A3] bg-[#0E1311] border border-white/[0.12] px-2 py-0.5 rounded-none inline-flex items-center gap-1"
                              title={tx(
                                'Disponible para viajar o mudarse',
                                'Available to travel or relocate'
                              )}
                            >
                              <Plane className="w-3 h-3" />
                              <span>{tx('Viaja', 'Relocates')}</span>
                            </span>
                          )}
                          {staff.has_eu_passport && (
                            <span
                              className="text-xs font-medium text-[#A0A8A3] bg-[#0E1311] border border-white/[0.12] px-2 py-0.5 rounded-none"
                              title={tx('Pasaporte Comunitario Europeo', 'European Union Passport')}
                            >
                              {tx('UE', 'EU')}
                            </span>
                          )}
                        </div>

                        <h3 className="jl-display font-display text-lg font-bold tracking-[-0.03em] leading-[1.15] text-[#ECEAE4] group-hover:text-white mt-1.5 truncate transition-colors">
                          {fullName}
                        </h3>

                        <p className="text-xs font-medium text-[#ECEAE4] truncate mt-0.5">
                          {staff.primary_position
                            ? translatePosition(staff.primary_position, locale)
                            : tx('Staff Técnico', 'Coaching Staff')}
                        </p>

                        <div className="flex items-center gap-1.5 text-xs text-[#A0A8A3] mt-1">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#A0A8A3]" />
                          <span className="truncate">
                            {[cleanDisplayCity(staff.current_city), staff.current_state, staff.current_country]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Licencias / Matrícula */}
                    {staff.licenses_credentials && (
                      <div className="rounded-none bg-[#0E1311] border border-white/[0.09] p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#ECEAE4] mb-1">
                          <Award className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                          <span>{tx('Licencias y credenciales', 'Licenses & credentials')}</span>
                        </div>
                        <p className="text-xs text-[#A0A8A3] line-clamp-2 leading-relaxed">
                          {staff.licenses_credentials}
                        </p>
                      </div>
                    )}

                    {/* Software / Tecnologías */}
                    {toolsList.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-[#A0A8A3]">
                          <Wrench className="w-3.5 h-3.5 text-[#A0A8A3] shrink-0" />
                          <span>{tx('Herramientas y métricas', 'Tools & analytics')}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {toolsList.slice(0, 4).map((tool, idx) => (
                            <span
                              key={idx}
                              className="text-xs font-medium px-2 py-0.5 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.12]"
                            >
                              {tool}
                            </span>
                          ))}
                          {toolsList.length > 4 && (
                            <span className="text-xs text-[#A0A8A3] px-1 py-0.5 tabular-nums">
                              +{toolsList.length - 4} {tx('más', 'more')}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Bio resumen */}
                    {staff.bio_summary && (
                      <p className="text-xs text-[#A0A8A3] line-clamp-2 leading-relaxed">
                        {sanitizeIsoDatesInText(staff.bio_summary, locale)}
                      </p>
                    )}

                    {/* Enlaces Profesionales */}
                    {(staff.linkedin_url || staff.website_url || staff.portfolio_url) && (
                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.08]">
                        {staff.linkedin_url && (
                          <a
                            href={staff.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.12] hover:border-white/[0.25] text-xs font-medium transition-colors"
                          >
                            <Linkedin className="w-3 h-3 text-[#A0A8A3]" />
                            <span>LinkedIn</span>
                          </a>
                        )}
                        {staff.website_url && (
                          <a
                            href={staff.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.12] hover:border-white/[0.25] text-xs font-medium transition-colors"
                          >
                            <Globe className="w-3 h-3 text-[#A0A8A3]" />
                            <span>{tx('Web', 'Website')}</span>
                          </a>
                        )}
                        {staff.portfolio_url && (
                          <a
                            href={staff.portfolio_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.12] hover:border-white/[0.25] text-xs font-medium transition-colors"
                          >
                            <ExternalLink className="w-3 h-3 text-[#A0A8A3]" />
                            <span>{tx('Portafolio', 'Portfolio')}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Footer de la Card */}
                  <div className="px-6 py-4 bg-[#0E1311] border-t border-white/[0.09] flex items-center justify-between gap-2">
                    <span className="text-xs text-[#A0A8A3] tabular-nums">
                      {staff.birth_date
                        ? tx(`${staff.age || ''} años`, `${staff.age || ''} yrs`)
                        : ''}
                    </span>

                    <div className="flex items-center gap-2">
                      <ShortlistToggleButton
                        playerId={staff.id}
                        fullName={fullName}
                        position={translatePosition(staff.primary_position, locale)}
                      />
                      <Link
                        href={`/perfil/${staff.id}`}
                        className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{tx('Ver ficha', 'View profile')}</span>
                      </Link>
                    </div>
                  </div>
                </div>
                {(index + 1) % 3 === 0 && index < staffList.length - 1 && (
                  <div className="col-span-1 md:hidden">
                    <AdSlot
                      format="in-feed"
                      singleSlotIndex={Math.floor(index / 3) % 4}
                    />
                  </div>
                )}
                {(index + 1) % 6 === 0 && index < staffList.length - 1 && (
                  <div className="hidden md:block col-span-1 md:col-span-2 lg:col-span-3">
                    <AdSlot format="in-feed" />
                  </div>
                )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Paginación Unificada */}
        {staffList.length > 0 && totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#121715] border border-white/[0.09] rounded-none px-5 py-4 text-[#ECEAE4]">
            <span className="text-xs text-[#A0A8A3] tabular-nums">
              {tx('Página', 'Page')} <strong className="text-[#ECEAE4]">{page}</strong> {tx('de', 'of')}{' '}
              <strong className="text-[#ECEAE4]">{totalPages}</strong> ({total}{' '}
              {total === 1 ? tx('profesional', 'professional') : tx('profesionales', 'professionals')} ·{' '}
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

        {!loading && staffList.length > 0 && <AdSlot format="horizontal" />}
      </div>
      <ShortlistTray />
    </div>
  );
}
