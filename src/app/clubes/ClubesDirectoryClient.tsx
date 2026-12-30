'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { scoutApi } from '../../lib/api';
import { ScoutProfile } from '../../types/scout';
import { useLanguage } from '@/context/LanguageContext';
import { AvatarImage } from '../../components/common/AvatarImage';
import {
  Shield,
  MapPin,
  Search,
  Building2,
  ClipboardList,
  ArrowRight,
  Plus,
} from 'lucide-react';

export type PublicClubItem = ScoutProfile & {
  activeJobsCount?: number;
};

const TYPE_LABELS: Record<string, { es: string; en: string }> = {
  club: { es: 'Club Oficial', en: 'Official Club' },
  academia: { es: 'Academia Formativa', en: 'Youth Academy' },
  agente: { es: 'Agencia / Representante', en: 'Agency / Agent' },
  agencia: { es: 'Agencia / Representante', en: 'Agency / Agent' },
  independiente: { es: 'Captador / Scout', en: 'Talent Scout' },
};

export function ClubesDirectoryClient({
  initialClubs = [],
  initialTotal = 0,
}: {
  initialClubs?: PublicClubItem[];
  initialTotal?: number;
}) {
  const { isEn, tx } = useLanguage();
  const [clubs, setClubs] = useState<PublicClubItem[]>(initialClubs);
  const [total, setTotal] = useState<number>(initialTotal || initialClubs.length);
  const [loading, setLoading] = useState(initialClubs.length === 0);

  const [query, setQuery] = useState('');
  const [scoutType, setScoutType] = useState('');
  const [onlyVerified, setOnlyVerified] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await scoutApi.listPublicDirectory({
          q: query.trim() || undefined,
          scoutType: scoutType || undefined,
          onlyVerified: onlyVerified ? true : undefined,
          limit: 60,
        });
        if (!cancelled && res.data) {
          setClubs(res.data);
          setTotal(typeof res.total === 'number' ? res.total : res.data.length);
        }
      } catch {
        // Keep initial SSR items on transient failure
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, scoutType, onlyVerified]);

  return (
    <div className="space-y-8">
      {/* Banner invitación B2B */}
      <div className="bg-[#121715] border border-[#22C55E]/35 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#22C55E] block">
            {tx('Registro institucional gratuito', 'Free institutional listing')}
          </span>
          <h2 className="jl-display text-lg sm:text-xl font-bold text-[#ECEAE4]">
            {tx(
              '¿Formás parte de un club, academia o agencia de scouting?',
              'Are you part of a football club, academy, or scouting agency?'
            )}
          </h2>
          <p className="text-xs sm:text-sm text-[#A0A8A3]">
            {tx(
              'Sumá tu institución al directorio oficial, publicá convocatorias gratis y recibí fichas con video.',
              'Add your organization to the official directory, post free trials, and receive player video profiles.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/para-clubes"
            className="px-4 py-2.5 border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors"
          >
            {tx('Cómo funciona', 'How it works')}
          </Link>
          <Link
            href="/registro?role=scout"
            data-testid="cta-clubes-register"
            className="px-4 py-2.5 bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{tx('Sumar mi club', 'Add my club')}</span>
          </Link>
        </div>
      </div>

      {/* Buscador y filtros accesibles (<search> + <label htmlFor>) */}
      <search className="bg-[#121715] border border-white/[0.09] p-5">
        <form
          action="/clubes"
          method="GET"
          onSubmit={(e) => e.preventDefault()}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end"
        >
          <div className="sm:col-span-2 lg:col-span-6">
            <label htmlFor="club-search-q" className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
              {tx('Buscar por club, ciudad, país o categoría', 'Search by club, city, country, or league')}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#A0A8A3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="club-search-q"
                name="q"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoCorrect="off"
                spellCheck={false}
                placeholder={tx('Ej: Bochum, Buenos Aires, Madrid, Academia...', 'E.g. Bochum, Madrid, Academy...')}
                className="form-control w-full h-10 pl-10 pr-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs sm:text-sm text-[#ECEAE4] placeholder-[#6D7671] focus:border-white/[0.3] focus:outline-none"
              />
            </div>
          </div>

          <div className="sm:col-span-1 lg:col-span-4">
            <label htmlFor="club-type-select" className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
              {tx('Tipo de entidad', 'Organization type')}
            </label>
            <select
              id="club-type-select"
              name="scoutType"
              value={scoutType}
              onChange={(e) => setScoutType(e.target.value)}
              className="form-control w-full h-10 px-3 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs sm:text-sm text-[#ECEAE4] focus:border-white/[0.3] focus:outline-none cursor-pointer"
            >
              <option value="">{tx('Todas las entidades', 'All organizations')}</option>
              <option value="club">{tx('Clubes Oficiales', 'Official Clubs')}</option>
              <option value="academia">{tx('Academias Formativas', 'Youth Academies')}</option>
              <option value="agente">{tx('Agencias / Representantes', 'Agencies / Agents')}</option>
              <option value="independiente">{tx('Captadores / Scouts', 'Independent Scouts')}</option>
            </select>
          </div>

          <div className="sm:col-span-1 lg:col-span-2 flex items-center h-10">
            <input
              id="club-only-verified"
              name="onlyVerified"
              type="checkbox"
              checked={onlyVerified}
              onChange={(e) => setOnlyVerified(e.target.checked)}
              className="w-4 h-4 accent-[#22C55E] cursor-pointer"
            />
            <label htmlFor="club-only-verified" className="ml-2 text-xs font-semibold text-[#ECEAE4] cursor-pointer">
              {tx('Solo verificados', 'Verified only')}
            </label>
          </div>
        </form>
      </search>

      {/* Contador */}
      <div className="flex items-center justify-between text-xs text-[#A0A8A3]">
        <span>
          {loading
            ? tx('Actualizando directorio...', 'Updating directory...')
            : tx(
                `${total} instituciones deportivas registradas`,
                `${total} registered football organizations`
              )}
        </span>
      </div>

      {/* Grilla de Clubes */}
      {clubs.length === 0 && !loading ? (
        <div className="p-10 bg-[#121715] border border-white/[0.09] text-center space-y-3">
          <Building2 className="w-8 h-8 text-[#6D7671] mx-auto" />
          <p className="text-sm font-semibold text-[#ECEAE4]">
            {tx(
              'No encontramos instituciones con esos filtros.',
              'No organizations matched your current filters.'
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {clubs.map((club) => {
            const typeInfo = TYPE_LABELS[club.scoutType] || TYPE_LABELS.club;
            const activeJobs = club.activeJobsCount || 0;
            const avatarSrc = club.avatar_url || (club as any).avatarUrl || null;

            return (
              <div
                key={club.id}
                data-testid={`club-card-${club.id}`}
                className="jl-card-cq bg-[#121715] hover:bg-[#161D1A] border border-white/[0.09] hover:border-white/[0.22] p-4 sm:p-6 flex flex-col justify-between transition-colors group"
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-14 h-14 bg-[#0E1311] border border-white/[0.14] flex items-center justify-center shrink-0 overflow-hidden">
                      <AvatarImage src={avatarSrc} alt={club.organizationName} variant="club" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span className="px-2 py-0.5 bg-[#0E1311] border border-white/[0.12] text-[11px] font-medium text-[#A0A8A3]">
                          {isEn ? typeInfo.en : typeInfo.es}
                        </span>
                        {club.isVerified && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#16211B] border border-[#22C55E]/35 text-[11px] font-semibold text-[#22C55E]">
                            <Shield className="w-3 h-3" />
                            <span>{tx('Verificado', 'Verified')}</span>
                          </span>
                        )}
                      </div>

                      <h3 className="jl-display text-lg font-bold text-[#ECEAE4] group-hover:text-white truncate">
                        {club.organizationName}
                      </h3>

                      <div className="flex items-center gap-1.5 text-xs text-[#A0A8A3] mt-0.5 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {[club.city, club.country].filter(Boolean).join(', ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {club.competitionCategory && (
                    <div className="text-xs text-[#ECEAE4] bg-[#0E1311] border border-white/[0.08] px-3 py-2 truncate">
                      <span className="text-[#A0A8A3]">{tx('Competencia:', 'Competition:')} </span>
                      <span className="font-medium">{club.competitionCategory}</span>
                    </div>
                  )}

                  {club.bioSummary && (
                    <p className="text-xs text-[#A0A8A3] line-clamp-2 leading-relaxed">
                      {club.bioSummary}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#A0A8A3]">
                    <ClipboardList className="w-3.5 h-3.5 text-[#22C55E]" />
                    <span>
                      {activeJobs > 0
                        ? tx(`${activeJobs} búsquedas activas`, `${activeJobs} active openings`)
                        : tx('Perfil institucional', 'Institutional profile')}
                    </span>
                  </span>

                  <Link
                    href={`/club/${club.id}`}
                    className="px-3.5 py-2 bg-[#0E1311] hover:bg-[#22C55E] border border-white/[0.14] hover:border-[#22C55E] text-[#ECEAE4] hover:text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{tx('Ver perfil', 'View club')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
