'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateFoot } from '@/i18n/football-taxonomy';
import { adminApi } from '../../../lib/api';
import {
  Users,
  AlertTriangle,
  ArrowLeft,
  Search,
  RefreshCw,
  ExternalLink,
  MapPin,
  Footprints,
  Video,
  Mail,
} from 'lucide-react';

export default function AdminJugadoresPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { locale, tx } = useLanguage();
  const [players, setPlayers] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [playerQuery, setPlayerQuery] = useState('');

  const loadPlayers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOverview({
        playerQuery: playerQuery.trim() || undefined,
      });
      if (res.data) {
        setPlayers(res.data.players || []);
        setTotalCount(res.data.stats?.totalPlayers || res.data.players?.length || 0);
      }
    } catch (err: any) {
      setError(err.message || tx('Error al cargar los perfiles de jugadores', 'Error loading player profiles'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadPlayers();
    } else if (!isLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, user, isLoading, playerQuery]);

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[#6D7671]">
        <RefreshCw className="w-4 h-4 animate-spin mr-2 text-[#22C55E]" />
        {tx('Cargando perfiles de futbolistas...', 'Loading player profiles...')}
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
              'Inicia sesión con una cuenta de rol administrador autorizada para ver este módulo.',
              'Sign in with an authorized administrator account to view this module.'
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

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Navegación superior */}
        <div className="border-b border-white/[0.09] pb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#6D7671] hover:text-[#ECEAE4] transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tx('Panel principal', 'Main dashboard')}</span>
            </Link>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
                {tx('Directorio de futbolistas', 'Player Directory')}
              </h1>
              <span className="px-2.5 py-0.5 rounded-none text-xs font-mono font-bold bg-[#121715] text-[#ECEAE4] border border-white/[0.12] tabular-nums">
                {players.length} {players.length === 1 ? tx('jugador', 'player') : tx('jugadores', 'players')}
              </span>
            </div>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {tx(
                'Supervisa perfiles deportivos, datos físicos, estado de búsqueda activa y videos de jugadas.',
                'Supervise sporting profiles, physical attributes, active search status, and highlight videos.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={loadPlayers}
            className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#A0A8A3]" />
            <span>{tx('Actualizar', 'Refresh')}</span>
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-none bg-[#121715] border border-rose-400/40 text-rose-400 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Barra de Búsqueda */}
        <div className="p-4 bg-[#121715] border border-white/[0.09] rounded-none">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6D7671]" />
            <input
              type="text"
              value={playerQuery}
              onChange={(e) => setPlayerQuery(e.target.value)}
              placeholder={tx(
                'Buscar futbolista por nombre, apellido, posición, ciudad o email...',
                'Search player by first name, last name, position, city, or email...'
              )}
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-[#0E1311] border border-white/[0.12] rounded-none text-[#ECEAE4] placeholder-[#6D7671] focus:outline-none focus:border-white/[0.3] transition-colors"
            />
          </div>
        </div>

        {/* Listado de Futbolistas */}
        {players.length === 0 ? (
          <div className="p-12 bg-[#121715] border border-white/[0.09] rounded-none text-center">
            <Users className="w-10 h-10 text-[#6D7671] mx-auto mb-3" />
            <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
              {tx('No se encontraron futbolistas', 'No players found')}
            </h3>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {playerQuery
                ? tx(
                    'No hay registros que coincidan con los filtros de búsqueda aplicados.',
                    'No records match the applied search filters.'
                  )
                : tx(
                    'Aún no hay futbolistas registrados en la base de datos.',
                    'No players are registered in the database yet.'
                  )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {players.map((p) => {
              const fullName =
                `${p.first_name || ''} ${p.last_name || ''}`.trim() || tx('Sin Nombre', 'Unnamed');
              const locationStr = [p.current_city, p.current_country].filter(Boolean).join(', ');

              return (
                <div
                  key={p.id}
                  className="p-5 bg-[#121715] border border-white/[0.09] hover:border-white/[0.22] hover:bg-[#161D1A] rounded-none transition-colors space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {p.avatar_url ? (
                        <img
                          src={p.avatar_url}
                          alt={fullName}
                          className="w-12 h-12 rounded-none object-cover border border-white/[0.12] bg-[#0E1311] shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-none bg-[#0E1311] border border-white/[0.12] flex items-center justify-center text-[#A0A8A3] font-bold text-sm shrink-0">
                          {fullName.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h3 className="text-sm font-bold text-[#ECEAE4]">{fullName}</h3>
                        <div className="text-xs text-[#A0A8A3] font-medium">
                          {p.primary_position
                            ? translatePosition(p.primary_position, locale)
                            : tx('Posición no definida', 'Position not set')}
                        </div>
                        {p.email && (
                          <div className="text-[11px] text-[#6D7671] font-mono flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" />
                            <span>{p.email}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider border bg-[#0E1311] shrink-0 ${
                        p.is_active_search
                          ? 'text-[#22C55E] border-[#22C55E]/30'
                          : 'text-[#6D7671] border-white/[0.09]'
                      }`}
                    >
                      {p.is_active_search ? tx('Búsqueda activa', 'Active search') : tx('En pausa', 'Paused')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/[0.08] text-xs text-[#A0A8A3]">
                    {p.preferred_foot && (
                      <div className="flex items-center gap-1.5">
                        <Footprints className="w-3.5 h-3.5 text-[#6D7671]" />
                        <span>
                          {tx(`Pierna ${p.preferred_foot}`, `${translateFoot(p.preferred_foot, locale)} foot`)}
                        </span>
                      </div>
                    )}
                    {locationStr && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#6D7671]" />
                        <span className="truncate">{locationStr}</span>
                      </div>
                    )}
                    {(p.height_cm || p.weight_kg) && (
                      <div className="text-[11px] text-[#A0A8A3] font-mono tabular-nums">
                        {tx('Físico:', 'Physical:')} {p.height_cm ? `${p.height_cm} cm` : ''}{' '}
                        {p.weight_kg ? `· ${p.weight_kg} kg` : ''}
                      </div>
                    )}
                    {p.featured_video && (
                      <div className="flex items-center gap-1 text-[11px] text-[#22C55E] font-mono font-semibold">
                        <Video className="w-3 h-3" />
                        <span>{tx('Video verificado', 'Verified video')}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
                    <div className="text-[10px] text-[#6D7671] font-mono">
                      ID: {p.id.slice(0, 8)}...
                    </div>

                    <Link
                      href={`/perfil/${p.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ECEAE4] hover:text-[#22C55E] transition-colors"
                    >
                      <span>{tx('Ver ficha pública', 'View public profile')}</span>
                      <ExternalLink className="w-3 h-3" />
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
