'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translateScoutType } from '@/i18n/football-taxonomy';
import { adminApi } from '../../../lib/api';
import {
  Building2,
  CheckCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Search,
  Filter,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  ExternalLink,
} from 'lucide-react';

export default function AdminVerificacionPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { locale, isEn, tx } = useLanguage();
  const [scouts, setScouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [scoutVerified, setScoutVerified] = useState<string>('all');
  const [scoutType, setScoutType] = useState<string>('all');
  const [scoutQuery, setScoutQuery] = useState<string>('');

  const loadScouts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOverview({
        scoutVerified,
        scoutType,
        scoutQuery: scoutQuery.trim() || undefined,
      });
      if (res.data) {
        setScouts(res.data.scouts || []);
      }
    } catch (err: any) {
      setError(err.message || tx('Error al cargar instituciones', 'Error loading organizations'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadScouts();
    } else if (!isLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, user, isLoading, scoutVerified, scoutType, scoutQuery]);

  const renderScoutTypeText = (rawType?: string | null) => {
    if (!rawType) return '';
    if (!isEn) return rawType;
    if (rawType === 'independiente') return 'Coach / Independent Scout';
    if (rawType === 'club_oficial') return 'Official Football Club';
    if (rawType === 'agencia') return 'Agent / Intermediary';
    return translateScoutType(rawType, locale).label;
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[#6D7671]">
        <RefreshCw className="w-4 h-4 animate-spin mr-2 text-[#22C55E]" />
        {tx('Cargando verificación de clubes y agentes...', 'Loading club & agent verification...')}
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

  const handleToggleVerify = async (scoutId: string, currentVerified: boolean) => {
    try {
      await adminApi.toggleScoutVerification(scoutId, !currentVerified);
      setFeedback(
        !currentVerified
          ? tx(
              'Sello de Verificación Oficial otorgado a la entidad.',
              'Official Verified Badge granted to the organization.'
            )
          : tx('Verificación oficial revocada exitosamente.', 'Official verification revoked successfully.')
      );
      await loadScouts();
    } catch (err: any) {
      setError(err.message || tx('Error al modificar la verificación.', 'Error updating verification status.'));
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
              {tx('Verificación institucional de clubes y agentes', 'Institutional Verification of Clubs & Agents')}
            </h1>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {tx(
                'Audita personerías, otorga el sello oficial de verificación o revoca accesos dudosos.',
                'Audit legal entities, grant the official verified badge, or revoke questionable accounts.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={loadScouts}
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

        {/* Filtros */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#6D7671]" />
              <span className="text-[11px] font-mono text-[#A0A8A3] uppercase tracking-wider font-bold tabular-nums">
                {tx(
                  `Filtros de instituciones (${scouts.length} encontradas)`,
                  `Organization filters (${scouts.length} found)`
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6D7671] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={scoutQuery}
                  onChange={(e) => setScoutQuery(e.target.value)}
                  placeholder={tx('Buscar club, ciudad o país...', 'Search club, city, or country...')}
                  data-testid="admin-filter-scout-query"
                  className="form-control h-9 pl-8 text-xs rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] w-56"
                />
              </div>
              <select
                value={scoutVerified}
                onChange={(e) => setScoutVerified(e.target.value)}
                data-testid="admin-filter-scout-verified"
                className="form-select h-9 text-xs rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] w-auto"
              >
                <option value="all">{tx('Todos (Verificados y No)', 'All (Verified & Unverified)')}</option>
                <option value="verified">{tx('Solo Verificados', 'Verified Only')}</option>
                <option value="unverified">{tx('Pendientes de Sello', 'Pending Badge')}</option>
              </select>
              <select
                value={scoutType}
                onChange={(e) => setScoutType(e.target.value)}
                data-testid="admin-filter-scout-type"
                className="form-select h-9 text-xs rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] w-auto"
              >
                <option value="all">{tx('Todo tipo de entidad', 'All organization types')}</option>
                <option value="club">{tx('Clubes Oficiales', 'Official Clubs')}</option>
                <option value="academia">{tx('Academias Formativas', 'Youth Academies')}</option>
                <option value="agencia">{tx('Agencias / Representantes', 'Agencies / Agents')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Listado de Clubes */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none">
          {scouts && scouts.length > 0 ? (
            <div className="divide-y divide-white/[0.08]">
              {scouts.map((scout) => (
                <div
                  key={scout.id}
                  className="p-5 hover:bg-[#161D1A] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-[#ECEAE4] text-sm flex items-center gap-2 flex-wrap">
                      <Building2 className="w-4 h-4 text-[#6D7671]" />
                      <Link
                        href={`/club/${scout.id}`}
                        target="_blank"
                        className="hover:text-[#22C55E] transition-colors"
                      >
                        {scout.organization_name}
                      </Link>
                      {scout.is_verified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-none bg-[#0E1311] text-[#22C55E] text-[10px] font-mono uppercase border border-[#22C55E]/30 font-bold">
                          <CheckCircle className="w-3 h-3" /> {tx('Verificado', 'Verified')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-none bg-[#0E1311] text-[#6D7671] text-[10px] font-mono uppercase border border-white/[0.09]">
                          {tx('Sin sello', 'Unverified')}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#A0A8A3] flex items-center gap-2 flex-wrap">
                      <span className="capitalize font-medium text-[#ECEAE4]">
                        {renderScoutTypeText(scout.scout_type)}
                      </span>
                      <span className="text-[#6D7671]">·</span>
                      <span>
                        {scout.city}, {scout.country}
                      </span>
                      {scout.website && (
                        <>
                          <span className="text-[#6D7671]">·</span>
                          <a
                            href={scout.website.startsWith('http') ? scout.website : `https://${scout.website}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#22C55E] hover:underline font-mono"
                          >
                            {tx('Sitio web ↗', 'Website ↗')}
                          </a>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/club/${scout.id}`}
                      target="_blank"
                      data-testid={`admin-view-club-${scout.id}`}
                      className="px-3.5 py-2 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] hover:text-[#22C55E] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{tx('Ver perfil', 'View profile')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleToggleVerify(scout.id, Boolean(scout.is_verified))}
                      className={`px-4 py-2 rounded-none text-xs font-bold inline-flex items-center gap-1.5 transition-colors shrink-0 ${
                        scout.is_verified
                          ? 'border border-rose-400/40 bg-[#0E1311] text-rose-400 hover:bg-rose-950/30'
                          : 'bg-[#22C55E] text-[#0A0D0C] hover:bg-[#ECEAE4]'
                      }`}
                    >
                      {scout.is_verified ? (
                        <>
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>{tx('Revocar verificación', 'Revoke verification')}</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{tx('Otorgar sello verificado', 'Grant verified badge')}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-4">
              <Building2 className="w-10 h-10 text-[#6D7671] mx-auto mb-3" />
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
                {tx('No se encontraron instituciones', 'No organizations found')}
              </h3>
              <p className="text-xs text-[#A0A8A3] max-w-sm mx-auto mt-1">
                {tx(
                  'Prueba cambiando los criterios del filtro de búsqueda o tipo de entidad.',
                  'Try changing the search query or organization type filter.'
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
