'use client';
import { getAvatarUrl } from '@/utils/avatar';
import { cleanDisplayCity, sanitizeIsoDatesInText } from '@/utils/date';
import { AvatarImage } from '../../components/common/AvatarImage';
import { GeoLocationFilter } from '../../components/common/GeoLocationFilter';
import { AdSlot } from '@/components/ads/AdSlot';
import { ShortlistToggleButton, ShortlistTray } from '../../components/scouting/ShortlistTray';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateFoot } from '@/i18n/football-taxonomy';
import { playerApi } from '../../lib/api';
import { DirectoryPlayerItem, PreferredFoot } from '../../types/player';
import { DEPARTAMENTOS_STAFF, POSICIONES_FUTBOL, ALL_STAFF_ROLES } from '../../constants/staff-departments';
import { PLAYER_POSITION_HUBS } from '../../data/player-position-hubs';
import {
  Search,
  Filter,
  RotateCcw,
  MapPin,
  Play,
  Shield,
  Plane,
  Eye,
  Users,
  MessageCircle,
  ChevronDown,
  Star,
} from 'lucide-react';

export function JugadoresClientView({
  initialGender = 'masculino',
  initialPlayers = [],
  initialTotal = 0,
  initialPosition = '',
  initialMaxAge,
  initialEuPassport = false,
  hideHeroHeader = false,
  storageKeySuffix = '',
}: {
  initialGender?: 'masculino' | 'femenino';
  initialPlayers?: DirectoryPlayerItem[];
  initialTotal?: number;
  initialPosition?: string;
  initialMaxAge?: number;
  initialEuPassport?: boolean;
  hideHeroHeader?: boolean;
  storageKeySuffix?: string;
} = {}) {
  const isFemenino = initialGender === 'femenino';
  const baseStorageKey = isFemenino ? 'jl_jugadoras_filters_v1' : 'jl_jugadores_filters_v1';
  const storageKey = storageKeySuffix ? `${baseStorageKey}_${storageKeySuffix}` : baseStorageKey;
  const { user, isAuthenticated } = useAuth();
  const { locale, tx } = useLanguage();

  const [players, setPlayers] = useState<DirectoryPlayerItem[]>(initialPlayers);
  const [total, setTotal] = useState(initialTotal || initialPlayers.length);
  const [loading, setLoading] = useState(initialPlayers.length === 0);

  // Filtros (CA 7.1.1 + DT-19)
  const [searchQuery, setSearchQuery] = useState('');
  const [talentType, setTalentType] = useState<'all' | 'player' | 'staff'>('all');
  const [staffDepartment, setStaffDepartment] = useState('');
  const [primaryPosition, setPrimaryPosition] = useState(initialPosition);
  const [preferredFoot, setPreferredFoot] = useState<string>('');
  const [minAge, setMinAge] = useState<string>('');
  const [maxAge, setMaxAge] = useState<string>(initialMaxAge ? String(initialMaxAge) : '');
  const [minHeight, setMinHeight] = useState<string>('');
  const [country, setCountry] = useState('');
  const [geoState, setGeoState] = useState('');
  const [city, setCity] = useState('');
  const [onlyEuPassport, setOnlyEuPassport] = useState(initialEuPassport);
  const [onlyCanRelocate, setOnlyCanRelocate] = useState(false);
  const [onlyHasVideo, setOnlyHasVideo] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'age_asc' | 'age_desc' | 'height_desc'>('recent');
  const [page, setPage] = useState(1);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [filtersRestored, setFiltersRestored] = useState(false);
  const PAGE_SIZE = 15;

  // Restaurar filtros al volver desde el perfil de un jugador y soportar parámetros desde URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedRaw = sessionStorage.getItem(storageKey);
        if (savedRaw) {
          const saved = JSON.parse(savedRaw);
          if (saved.searchQuery) setSearchQuery(saved.searchQuery);
          if (saved.primaryPosition) setPrimaryPosition(saved.primaryPosition);
          if (saved.preferredFoot) setPreferredFoot(saved.preferredFoot);
          if (saved.minAge) setMinAge(saved.minAge);
          if (saved.maxAge) setMaxAge(saved.maxAge);
          if (saved.minHeight) setMinHeight(saved.minHeight);
          if (saved.country) setCountry(saved.country);
          if (saved.geoState) setGeoState(saved.geoState);
          if (saved.city) setCity(saved.city);
          if (typeof saved.onlyEuPassport === 'boolean') setOnlyEuPassport(saved.onlyEuPassport);
          if (typeof saved.onlyCanRelocate === 'boolean') setOnlyCanRelocate(saved.onlyCanRelocate);
          if (typeof saved.onlyHasVideo === 'boolean') setOnlyHasVideo(saved.onlyHasVideo);
          if (saved.sortBy) setSortBy(saved.sortBy);
          if (typeof saved.page === 'number' && saved.page > 0) setPage(saved.page);
        }
      } catch (e) {}

      const params = new URLSearchParams(window.location.search);
      const c = params.get('country');
      if (c) {
        setCountry(c);
      }
      const q = params.get('q');
      if (q) {
        setSearchQuery(q);
      }
      setFiltersRestored(true);
    }
  }, []);

  // Persistir filtros de jugadores para mantenerlos al entrar a un perfil y regresar
  useEffect(() => {
    if (!filtersRestored || typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          searchQuery,
          primaryPosition,
          preferredFoot,
          minAge,
          maxAge,
          minHeight,
          country,
          geoState,
          city,
          onlyEuPassport,
          onlyCanRelocate,
          onlyHasVideo,
          sortBy,
          page,
        })
      );
    } catch (e) {}
  }, [
    filtersRestored,
    searchQuery,
    primaryPosition,
    preferredFoot,
    minAge,
    maxAge,
    minHeight,
    country,
    geoState,
    city,
    onlyEuPassport,
    onlyCanRelocate,
    onlyHasVideo,
    sortBy,
    page,
  ]);

  const loadPlayers = async () => {
    try {
      setLoading(true);
      const res = await playerApi.exploreDirectory({
        q: searchQuery.trim() || undefined,
        isStaff: false,
        gender: initialGender,
        primaryPosition: primaryPosition || undefined,
        preferredFoot: preferredFoot ? (preferredFoot as PreferredFoot) : undefined,
        minAge: minAge ? parseInt(minAge, 10) : undefined,
        maxAge: maxAge ? parseInt(maxAge, 10) : undefined,
        minHeight: minHeight ? parseInt(minHeight, 10) : undefined,
        country: country.trim() || undefined,
        state: geoState.trim() || undefined,
        city: city.trim() || undefined,
        hasEuPassport: onlyEuPassport ? true : undefined,
        canRelocate: onlyCanRelocate ? true : undefined,
        hasVideo: onlyHasVideo ? true : undefined,
        sortBy,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      });

      if (res.data) {
        setPlayers(res.data);
        setTotal(res.total ?? res.data.length);
      }
    } catch (err: any) {
      console.error('Error al cargar jugadores:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!filtersRestored) return;
    loadPlayers();
  }, [
    filtersRestored,
    searchQuery,
    primaryPosition,
    preferredFoot,
    minAge,
    maxAge,
    minHeight,
    country,
    geoState,
    city,
    onlyEuPassport,
    onlyCanRelocate,
    onlyHasVideo,
    sortBy,
    page,
  ]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setPrimaryPosition('');
    setPreferredFoot('');
    setMinAge('');
    setMaxAge('');
    setMinHeight('');
    setCountry('');
    setCity('');
    setGeoState('');
    setOnlyEuPassport(false);
    setOnlyCanRelocate(false);
    setOnlyHasVideo(false);
    setSortBy('recent');
    setPage(1);
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(storageKey);
      } catch (e) {}
    }
  };

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      primaryPosition ||
      preferredFoot ||
      minAge ||
      maxAge ||
      minHeight ||
      country ||
      geoState ||
      city ||
      onlyEuPassport ||
      onlyCanRelocate ||
      onlyHasVideo ||
      sortBy !== 'recent'
  );
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] selection:bg-[#22C55E] selection:text-[#0A0D0C]">
      {/* Masthead Editorial */}
      {!hideHeroHeader && (
      <header className="border-b border-white/[0.08] bg-[#0A0D0C]">
        <div className="jl-wrap max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-8">
          <span className="text-xs font-medium text-[#A0A8A3] block mb-2.5">
            {isFemenino
              ? tx(
                  'Scouting proactivo · Directorio abierto de fútbol femenino',
                  'Proactive Scouting · Open Women’s Football Directory'
                )
              : tx(
                  'Scouting proactivo · Directorio abierto de talento',
                  'Proactive Scouting · Open Talent Directory'
                )}
          </span>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="jl-display font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
                {isFemenino
                  ? tx('Explorador de jugadoras libres', 'Free Agent Women Players Directory')
                  : tx('Explorador de jugadores libres', 'Free Agent Players Directory')}
              </h1>
              <p className="text-sm sm:text-base text-[#A0A8A3] mt-3 max-w-2xl leading-relaxed">
                {isFemenino
                  ? tx(
                      'Búsqueda directa de futbolistas femeninas disponibles con fichas técnicas completas, parámetros biométricos y compilados de jugadas en video.',
                      'Direct talent search of available women’s football players with full scouting profiles, biometric data, and video highlight reels.'
                    )
                  : tx(
                      'Búsqueda directa de futbolistas disponibles con fichas técnicas completas, parámetros biométricos y compilados de jugadas en video.',
                      'Direct talent search of available football players with full scouting profiles, biometric data, and video highlight reels.'
                    )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-end">
              <Link
                href="/destacar"
                data-testid="cta-boost-jugadores"
                className="px-3.5 py-2 rounded-none border border-[#22C55E]/40 bg-[#121715] hover:bg-[#16211B] hover:border-[#22C55E] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Star className="w-3.5 h-3.5 text-[#22C55E] fill-[#22C55E]" />
                <span>{tx('Destacar mi ficha', 'Boost my profile')}</span>
              </Link>

              <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto border border-white/[0.12] bg-[#121715]">
                <Link
                  href="/jugadores"
                  className={`px-3.5 py-2 text-xs font-semibold text-center whitespace-nowrap transition-colors ${
                    !isFemenino
                      ? 'bg-[#22C55E] text-[#0A0D0C]'
                      : 'text-[#A0A8A3] hover:text-[#ECEAE4]'
                  }`}
                >
                  {tx('Fútbol Masculino', 'Men’s Football')}
                </Link>
                <Link
                  href="/jugadoras"
                  className={`px-3.5 py-2 text-xs font-semibold text-center whitespace-nowrap transition-colors ${
                    isFemenino
                      ? 'bg-[#22C55E] text-[#0A0D0C]'
                      : 'text-[#A0A8A3] hover:text-[#ECEAE4]'
                  }`}
                >
                  {tx('Fútbol Femenino', 'Women’s Football')}
                </Link>
              </div>
            </div>
          </div>

          {!isFemenino && (
            <nav
              aria-label={tx('Puestos rápidos para captadores', 'Quick scouting positions')}
              className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-white/[0.08]"
            >
              <span className="text-[11px] font-mono uppercase text-[#6D7671] mr-1">
                {tx('Puestos:', 'Positions:')}
              </span>
              {PLAYER_POSITION_HUBS.map((hub) => (
                <Link
                  key={hub.slug}
                  href={`/jugadores/${hub.slug}`}
                  className="px-2.5 py-1 bg-[#121715] hover:bg-[#16211B] border border-white/[0.1] hover:border-[#22C55E]/45 text-xs text-[#A0A8A3] hover:text-[#ECEAE4] transition-colors"
                >
                  {locale === 'en' ? hub.shortLabel.en : hub.shortLabel.es}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </header>
      )}

      <div className="jl-wrap max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Barra de Filtros Deportivos (CA 7.1.1) */}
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
                'Buscar jugador por nombre, apellido, posición o palabra clave...',
                'Search player by first name, last name, position, or keyword...'
              )}
              data-testid="filter-query"
              className="form-control w-full pl-11 pr-4 h-11 text-xs sm:text-sm rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] placeholder-[#A0A8A3] focus:border-white/[0.3] focus:outline-none transition-colors"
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
                    : tx('Filtrar futbolistas', 'Filter players')}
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
            {/* 1. Posición */}
            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Posición en campo', 'Pitch position')}
              </label>
              <select
                value={primaryPosition}
                onChange={(e) => { setPrimaryPosition(e.target.value); setPage(1); }}
                data-testid="filter-position"
                className="form-select w-full h-10 px-3 text-xs sm:text-[13px] rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none cursor-pointer transition-colors"
              >
                <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Todas las posiciones', 'All positions')}
                </option>
                {POSICIONES_FUTBOL.map((pos) => (
                  <option key={pos} value={pos} className="bg-[#0E1311] text-[#ECEAE4]">
                    {translatePosition(pos, locale)}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Pierna Hábil */}
            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Pierna hábil', 'Preferred foot')}
              </label>
              <select
                value={preferredFoot}
                onChange={(e) => { setPreferredFoot(e.target.value); setPage(1); }}
                data-testid="filter-foot"
                className="form-select w-full h-10 px-3 text-xs sm:text-[13px] rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none cursor-pointer transition-colors"
              >
                <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Cualquier pierna', 'Any foot')}
                </option>
                <option value="Derecha" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Derecha (Diestro)', 'Right-footed')}
                </option>
                <option value="Izquierda" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Izquierda (Zurdo)', 'Left-footed')}
                </option>
                <option value="Ambidiestro" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Ambidiestro', 'Two-footed')}
                </option>
              </select>
            </div>

            {/* 3. Altura Mínima */}
            <div>
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Altura mínima (cm)', 'Minimum height (cm)')}
              </label>
              <select
                value={minHeight}
                onChange={(e) => { setMinHeight(e.target.value); setPage(1); }}
                data-testid="filter-height"
                className="form-select w-full h-10 px-3 text-xs sm:text-[13px] rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none cursor-pointer transition-colors tabular-nums"
              >
                <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                  {tx('Cualquier estatura', 'Any height')}
                </option>
                <option value="170" className="bg-[#0E1311] text-[#ECEAE4]">&gt; 170 cm</option>
                <option value="175" className="bg-[#0E1311] text-[#ECEAE4]">&gt; 175 cm</option>
                <option value="180" className="bg-[#0E1311] text-[#ECEAE4]">&gt; 180 cm</option>
                <option value="185" className="bg-[#0E1311] text-[#ECEAE4]">&gt; 185 cm</option>
                <option value="190" className="bg-[#0E1311] text-[#ECEAE4]">&gt; 190 cm</option>
              </select>
            </div>

            {/* 4. Selector Geográfico Encadenado (País → Provincia → Ciudad) */}
            <div className="sm:col-span-2 lg:col-span-3 pt-3.5 border-t border-white/[0.08]">
              <GeoLocationFilter
                country={country}
                state={geoState}
                city={city}
                onChange={(geo) => {
                  setCountry(geo.country);
                  setGeoState(geo.state);
                  setCity(geo.city);
                  setPage(1);
                }}
                compact={true}
              />
            </div>

            {/* 5. Rango de Edad (Cargar a mano o desplegar en la esquina) */}
            <div className="sm:col-span-2 lg:col-span-3 pt-3.5 border-t border-white/[0.08]">
              <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                {tx('Rango de edad', 'Age range')}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-2 max-w-md gap-3 items-center">
                {/* Edad Mínima */}
                <div className="relative">
                  <input
                    type="number"
                    min={12}
                    max={50}
                    value={minAge}
                    onChange={(e) => { setMinAge(e.target.value); setPage(1); }}
                    placeholder={tx('Mín: 16', 'Min: 16')}
                    data-testid="filter-min-age"
                    className="form-control w-full h-10 px-3 pr-9 text-xs sm:text-[13px] rounded-none bg-[#0E1311] border border-white/[0.12] font-medium text-[#ECEAE4] placeholder-[#A0A8A3] focus:border-white/[0.3] focus:outline-none tabular-nums"
                  />
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#A0A8A3]">
                    <ChevronDown className="w-3.5 h-3.5" />
                  </div>
                  <select
                    value={minAge}
                    onChange={(e) => { setMinAge(e.target.value); setPage(1); }}
                    aria-label={tx('Seleccionar edad mínima', 'Select minimum age')}
                    className="absolute right-0 top-0 bottom-0 w-8 opacity-0 cursor-pointer"
                    title={tx('Desplegar edades mínimas', 'Show minimum ages')}
                  >
                    <option value="">{tx('Cualquier edad', 'Any age')}</option>
                    {[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32, 35, 38].map((age) => (
                      <option key={`min-opt-${age}`} value={age}>
                        {tx(`Desde ${age} años`, `From ${age} yrs`)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Edad Máxima */}
                <div className="relative">
                  <input
                    type="number"
                    min={12}
                    max={50}
                    value={maxAge}
                    onChange={(e) => { setMaxAge(e.target.value); setPage(1); }}
                    placeholder={tx('Máx: 23', 'Max: 23')}
                    data-testid="filter-max-age"
                    className="form-control w-full h-10 px-3 pr-9 text-xs sm:text-[13px] rounded-none bg-[#0E1311] border border-white/[0.12] font-medium text-[#ECEAE4] placeholder-[#A0A8A3] focus:border-white/[0.3] focus:outline-none tabular-nums"
                  />
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#A0A8A3]">
                    <ChevronDown className="w-3.5 h-3.5" />
                  </div>
                  <select
                    value={maxAge}
                    onChange={(e) => { setMaxAge(e.target.value); setPage(1); }}
                    aria-label={tx('Seleccionar edad máxima', 'Select maximum age')}
                    className="absolute right-0 top-0 bottom-0 w-8 opacity-0 cursor-pointer"
                    title={tx('Desplegar edades máximas', 'Show maximum ages')}
                  >
                    <option value="">{tx('Cualquier edad', 'Any age')}</option>
                    {[15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32, 35, 38, 42].map((age) => (
                      <option key={`max-opt-${age}`} value={age}>
                        {tx(`Hasta ${age} años`, `Up to ${age} yrs`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* DT-19: Filtros rápidos por elegibilidad, video, categoría y ordenamiento */}
          <div className={`pt-3.5 border-t border-white/[0.08] ${isMobileFiltersOpen ? 'flex' : 'hidden'} flex-wrap items-center justify-between gap-3`}>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOnlyHasVideo(!onlyHasVideo);
                  setPage(1);
                }}
                data-testid="filter-has-video"
                className={`px-3.5 py-2 rounded-none text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  onlyHasVideo
                    ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                    : 'bg-[#0E1311] text-[#A0A8A3] border-white/[0.12] hover:border-white/[0.25] hover:text-[#ECEAE4]'
                }`}
              >
                <Play className={`w-3.5 h-3.5 ${onlyHasVideo ? 'text-[#22C55E]' : 'text-[#A0A8A3]'}`} />
                <span>{tx('Solo con video', 'With highlight video')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOnlyEuPassport(!onlyEuPassport);
                  setPage(1);
                }}
                data-testid="filter-eu-passport"
                className={`px-3.5 py-2 rounded-none text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  onlyEuPassport
                    ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                    : 'bg-[#0E1311] text-[#A0A8A3] border-white/[0.12] hover:border-white/[0.25] hover:text-[#ECEAE4]'
                }`}
              >
                <Shield className={`w-3.5 h-3.5 ${onlyEuPassport ? 'text-[#22C55E]' : 'text-[#A0A8A3]'}`} />
                <span>{tx('Pasaporte UE', 'EU Passport')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOnlyCanRelocate(!onlyCanRelocate);
                  setPage(1);
                }}
                data-testid="filter-can-relocate"
                className={`px-3.5 py-2 rounded-none text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  onlyCanRelocate
                    ? 'bg-[#161D1A] text-[#ECEAE4] border-[#22C55E]'
                    : 'bg-[#0E1311] text-[#A0A8A3] border-white/[0.12] hover:border-white/[0.25] hover:text-[#ECEAE4]'
                }`}
              >
                <Plane className={`w-3.5 h-3.5 ${onlyCanRelocate ? 'text-[#22C55E]' : 'text-[#A0A8A3]'}`} />
                <span>{tx('Disponible para viajar', 'Willing to relocate')}</span>
              </button>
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
                  data-testid="filter-sort-by"
                  className="form-select h-9 px-3 text-xs rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none w-auto cursor-pointer"
                >
                  <option value="recent" className="bg-[#0E1311] text-[#ECEAE4]">
                    {tx('Más recientes', 'Newest')}
                  </option>
                  <option value="age_asc" className="bg-[#0E1311] text-[#ECEAE4]">
                    {tx('Menor edad primero', 'Youngest first')}
                  </option>
                  <option value="age_desc" className="bg-[#0E1311] text-[#ECEAE4]">
                    {tx('Mayor experiencia / edad', 'Most experienced / oldest')}
                  </option>
                  <option value="height_desc" className="bg-[#0E1311] text-[#ECEAE4]">
                    {tx('Mayor estatura primero', 'Tallest first')}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Resumen de resultados encontrados */}
        <div className="flex items-center justify-between text-xs sm:text-[13px] text-[#A0A8A3] tabular-nums">
          <span>
            <strong className="text-[#ECEAE4] font-semibold">{total}</strong>{' '}
            {total === 1
              ? tx('futbolista libre encontrado', 'free agent player found')
              : tx('futbolistas libres encontrados', 'free agent players found')}
            {total > 0 && (
              <span className="text-[#A0A8A3] ml-1.5">
                {tx(
                  `(Página ${page} de ${totalPages} · ${players.length} en pantalla · ${PAGE_SIZE} por página)`,
                  `(Page ${page} of ${totalPages} · ${players.length} shown · ${PAGE_SIZE} per page)`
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
        {!loading && players.length > 0 && <AdSlot format="horizontal" />}

        {/* Listado de Resultados */}
        {loading && players.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 border border-white/[0.08] bg-[#121715]">
            <div className="w-9 h-9 border-2 border-white/[0.14] border-t-[#22C55E] rounded-full animate-spin mb-3" />
            <p className="text-xs sm:text-[13px] text-[#A0A8A3]">
              {tx('Buscando futbolistas en el directorio...', 'Searching player directory...')}
            </p>
          </div>
        ) : players.length === 0 ? (
          <div className="rounded-none border border-white/[0.09] bg-[#121715] p-12 text-center space-y-4 text-[#ECEAE4]">
            <Users className="w-10 h-10 text-[#A0A8A3] mx-auto" />
            <h3 className="jl-display font-display text-lg font-bold text-[#ECEAE4]">
              {tx(
                'No se encontraron futbolistas con estos filtros',
                'No players match your current filters'
              )}
            </h3>
            <p className="text-xs sm:text-[13px] text-[#A0A8A3] max-w-md mx-auto leading-relaxed">
              {tx(
                'Intenta ampliando el rango de edad, modificando la estatura o quitando la restricción de pierna hábil.',
                'Try broadening the age range, adjusting minimum height, or clearing the preferred foot filter.'
              )}
            </p>
            {hasActiveFilters && (
              <button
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
            {players.map((p, index) => {
              const hasVideo = !!p.featured_video;
              const waUrl = p.phone_whatsapp
                ? `https://wa.me/${p.phone_whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                    tx(
                      `Hola ${p.first_name} ${p.last_name}, vimos tu perfil en Jugador Libre y nos gustaría coordinar una prueba deportiva.`,
                      `Hello ${p.first_name} ${p.last_name}, we reviewed your profile on Jugador Libre and would like to coordinate a trial.`
                    )
                  )}`
                : null;

              return (
                <React.Fragment key={p.id}>
                <div
                  data-testid={`player-card-${p.id}`}
                  className={`rounded-none border p-6 hover:bg-[#161D1A] transition-colors flex flex-col justify-between group ${
                    p.is_featured
                      ? 'border-[#22C55E]/55 bg-[#131B17] hover:border-[#22C55E]'
                      : 'border-white/[0.09] bg-[#121715] hover:border-white/[0.22]'
                  }`}
                >
                  <div className="space-y-4">
                    {/* Header de la tarjeta con Foto de Perfil */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Foto de perfil del jugador */}
                        <div className="w-14 h-14 rounded-none bg-[#0E1311] border border-white/[0.14] overflow-hidden flex-shrink-0 flex items-center justify-center jl-display font-display font-bold text-[#ECEAE4] text-lg">
                          <AvatarImage
                            src={p.avatar_url}
                            alt={`${p.first_name} ${p.last_name}`}
                            fallback={<span>{(p.first_name?.[0] || 'J').toUpperCase()}</span>}
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            {p.is_featured && (
                              <span
                                data-testid="badge-featured-player"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-none bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
                              >
                                <Star className="w-3 h-3 fill-current" />
                                <span>{tx('Destacado', 'Featured')}</span>
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.12] text-xs font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                              <span>{tx('Libre', 'Free Agent')}</span>
                            </span>
                            {p.has_eu_passport && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-none bg-[#0E1311] border border-white/[0.14] text-[#ECEAE4] text-xs font-medium">
                                <Shield className="w-3 h-3 text-[#A0A8A3]" />
                                <span>{tx('UE', 'EU')}</span>
                              </span>
                            )}
                          </div>
                          <h2 className="jl-display font-display text-lg font-bold tracking-[-0.03em] leading-[1.15] text-[#ECEAE4] group-hover:text-white transition-colors truncate">
                            {p.first_name} {p.last_name}
                          </h2>
                          <p className="text-xs font-medium text-[#ECEAE4] truncate mt-0.5">
                            {translatePosition(p.primary_position, locale)}
                            {p.secondary_position && (
                              <span className="text-[#A0A8A3] font-normal">
                                {' '}
                                · {translatePosition(p.secondary_position, locale)}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span className="jl-display font-display text-lg font-bold text-[#ECEAE4] tabular-nums block">
                          {p.age}{' '}
                          <span className="text-xs font-sans font-normal text-[#A0A8A3]">
                            {tx('años', 'yrs')}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Ubicación */}
                    <div className="flex items-center gap-1.5 text-xs text-[#A0A8A3]">
                      <MapPin className="w-3.5 h-3.5 text-[#A0A8A3] shrink-0" />
                      <span className="truncate">
                        {[
                          p.current_address,
                          cleanDisplayCity(p.current_city),
                          p.current_state,
                          p.current_country,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </div>

                    {/* Grilla biométrica */}
                    <div className="grid grid-cols-3 divide-x divide-white/[0.08] py-2.5 rounded-none bg-[#0E1311] border border-white/[0.09] text-center text-xs">
                      <div className="px-2">
                        <span className="text-xs text-[#A0A8A3] block mb-0.5">
                          {tx('Pie', 'Foot')}
                        </span>
                        <strong className="jl-display font-display font-bold text-[#ECEAE4] text-sm">
                          {translateFoot(p.preferred_foot, locale)}
                        </strong>
                      </div>
                      <div className="px-2">
                        <span className="text-xs text-[#A0A8A3] block mb-0.5">
                          {tx('Altura', 'Height')}
                        </span>
                        <strong className="jl-display font-display font-bold text-[#ECEAE4] text-sm tabular-nums">
                          {p.height_cm} cm
                        </strong>
                      </div>
                      <div className="px-2">
                        <span className="text-xs text-[#A0A8A3] block mb-0.5">
                          {tx('Peso', 'Weight')}
                        </span>
                        <strong className="jl-display font-display font-bold text-[#ECEAE4] text-sm tabular-nums">
                          {p.weight_kg} kg
                        </strong>
                      </div>
                    </div>

                    {/* Resumen o Trayectoria */}
                    {p.bio_summary && (
                      <p className="text-xs text-[#A0A8A3] line-clamp-2 bg-[#0E1311] p-3 rounded-none border border-white/[0.08] leading-relaxed">
                        {sanitizeIsoDatesInText(p.bio_summary, locale)}
                      </p>
                    )}

                    {/* Indicador de video */}
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      {hasVideo ? (
                        <span className="inline-flex items-center gap-1.5 text-[#ECEAE4] font-medium">
                          <Play className="w-3.5 h-3.5 text-[#22C55E]" />
                          <span>{tx('Video disponible', 'Highlight video')}</span>
                        </span>
                      ) : (
                        <span className="text-[#A0A8A3]">{tx('Sin video', 'No video')}</span>
                      )}
                      <span className="text-[#A0A8A3]">
                        {p.experiences_count}{' '}
                        {p.experiences_count === 1 ? tx('club', 'club') : tx('clubes', 'clubs')}
                      </span>
                    </div>
                  </div>

                  {/* Footer con Privacidad de Contacto (CA 7.1.2 & CA 7.2.1) */}
                  <div className="mt-5 pt-4 border-t border-white/[0.09] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/perfil/${p.id}`}
                        className={`px-4 py-2.5 rounded-none text-xs flex-1 inline-flex items-center justify-center gap-1.5 transition-colors ${
                          p.can_view_contact && waUrl
                            ? 'border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.28] text-[#ECEAE4] font-semibold'
                            : 'bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{tx('Ver ficha', 'View profile')}</span>
                      </Link>

                      <ShortlistToggleButton
                        playerId={p.id}
                        fullName={`${p.first_name} ${p.last_name}`.trim()}
                        position={translatePosition(p.primary_position, locale)}
                      />

                      {p.can_view_contact && waUrl ? (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid={`btn-whatsapp-${p.id}`}
                          className="px-4 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs flex-1 inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      ) : null}
                    </div>

                    {!p.can_view_contact && (
                      <div className="text-xs text-[#A0A8A3] bg-[#0E1311] border border-white/[0.08] rounded-none p-2.5 text-center">
                        {tx(
                          'Inicia sesión como club o agente para contactar al jugador',
                          'Sign in as a club or agent to contact this player'
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {(index + 1) % 3 === 0 && index < players.length - 1 && (
                  <div className="col-span-1 md:hidden">
                    <AdSlot
                      format="in-feed"
                      singleSlotIndex={Math.floor(index / 3) % 4}
                    />
                  </div>
                )}
                {(index + 1) % 6 === 0 && index < players.length - 1 && (
                  <div className="hidden md:block col-span-1 md:col-span-2 lg:col-span-3">
                    <AdSlot format="in-feed" />
                  </div>
                )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* DT-19: Controles de Paginación Server-Side */}
        {!loading && total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#121715] border border-white/[0.09] rounded-none px-5 py-4 text-[#ECEAE4]">
            <span className="text-xs text-[#A0A8A3] tabular-nums">
              {tx('Página', 'Page')} <strong className="text-[#ECEAE4]">{page}</strong> {tx('de', 'of')}{' '}
              <strong className="text-[#ECEAE4]">{totalPages}</strong> ({total}{' '}
              {total === 1 ? tx('futbolista', 'player') : tx('futbolistas', 'players')} · {PAGE_SIZE}{' '}
              {tx('por página', 'per page')})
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

        {!loading && players.length > 0 && <AdSlot format="horizontal" />}
      </div>
      <ShortlistTray />
    </div>
  );
}
