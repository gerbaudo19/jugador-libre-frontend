'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateStaffDepartment } from '@/i18n/football-taxonomy';
import { adminApi } from '../../../lib/api';
import { STAFF_DEPARTMENTS } from '../../../constants/staff-departments';
import {
  Briefcase,
  AlertTriangle,
  ArrowLeft,
  Search,
  RefreshCw,
  ExternalLink,
  MapPin,
  Award,
  Globe,
  Linkedin,
  Mail,
  FolderGit2,
} from 'lucide-react';

export default function AdminProfesionalesPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { locale, tx } = useLanguage();
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [staffDepartment, setStaffDepartment] = useState('all');
  const [staffQuery, setStaffQuery] = useState('');

  const loadStaff = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOverview({
        staffDepartment: staffDepartment !== 'all' ? staffDepartment : undefined,
        staffQuery: staffQuery.trim() || undefined,
      });
      if (res.data) {
        setStaffList(res.data.staff || []);
      }
    } catch (err: any) {
      setError(err.message || tx('Error al cargar los perfiles de staff', 'Error loading staff profiles'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadStaff();
    } else if (!isLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, user, isLoading, staffDepartment, staffQuery]);

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[#6D7671]">
        <RefreshCw className="w-4 h-4 animate-spin mr-2 text-[#22C55E]" />
        {tx('Cargando perfiles profesionales y staff...', 'Loading coaching & staff profiles...')}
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
                {tx('Directorio de staff y profesionales', 'Coaching Staff & Specialists Directory')}
              </h1>
              <span className="px-2.5 py-0.5 rounded-none text-xs font-mono font-bold bg-[#121715] text-[#ECEAE4] border border-white/[0.12] tabular-nums">
                {staffList.length}{' '}
                {staffList.length === 1 ? tx('profesional', 'professional') : tx('profesionales', 'professionals')}
              </span>
            </div>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {tx(
                'Supervisa directores técnicos, preparadores físicos, analistas, kinesiólogos, utileros y abogados.',
                'Supervise head coaches, fitness coaches, analysts, physiotherapists, kit managers, and sports lawyers.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={loadStaff}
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

        {/* Barra de Filtros */}
        <div className="p-4 bg-[#121715] border border-white/[0.09] rounded-none">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6D7671]" />
              <input
                type="text"
                value={staffQuery}
                onChange={(e) => setStaffQuery(e.target.value)}
                placeholder={tx(
                  'Buscar por nombre, rol, licencias, ciudad o email...',
                  'Search by name, role, licenses, city, or email...'
                )}
                className="w-full pl-9 pr-4 py-2.5 text-xs bg-[#0E1311] border border-white/[0.12] rounded-none text-[#ECEAE4] placeholder-[#6D7671] focus:outline-none focus:border-white/[0.3] transition-colors"
              />
            </div>

            <div>
              <select
                value={staffDepartment}
                onChange={(e) => setStaffDepartment(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-[#0E1311] border border-white/[0.12] rounded-none focus:outline-none focus:border-white/[0.3] transition-colors text-[#ECEAE4]"
              >
                <option value="all">{tx('Todos los departamentos', 'All departments')}</option>
                {STAFF_DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.name}>
                    {translateStaffDepartment(dept, locale).name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Listado de Staff */}
        {staffList.length === 0 ? (
          <div className="p-12 bg-[#121715] border border-white/[0.09] rounded-none text-center">
            <Briefcase className="w-10 h-10 text-[#6D7671] mx-auto mb-3" />
            <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
              {tx('No se encontraron profesionales', 'No professionals found')}
            </h3>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {staffQuery || staffDepartment !== 'all'
                ? tx(
                    'No hay registros que coincidan con los filtros aplicados.',
                    'No records match the applied filters.'
                  )
                : tx(
                    'Aún no hay perfiles profesionales registrados en la plataforma.',
                    'No professional staff profiles are registered on the platform yet.'
                  )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staffList.map((s) => {
              const fullName =
                `${s.first_name || ''} ${s.last_name || ''}`.trim() || tx('Sin Nombre', 'Unnamed');
              const locationStr = [s.current_city, s.current_country].filter(Boolean).join(', ');

              return (
                <div
                  key={s.id}
                  className="p-5 bg-[#121715] border border-white/[0.09] hover:border-white/[0.22] hover:bg-[#161D1A] rounded-none transition-colors space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {s.avatar_url ? (
                        <img
                          src={s.avatar_url}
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
                          {s.primary_position
                            ? translatePosition(s.primary_position, locale)
                            : tx('Especialidad no definida', 'Specialization not set')}
                        </div>
                        {s.email && (
                          <div className="text-[11px] text-[#6D7671] font-mono flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" />
                            <span>{s.email}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {s.staff_department && (
                      <span className="px-2 py-0.5 rounded-none text-[10px] font-mono bg-[#0E1311] text-[#A0A8A3] border border-white/[0.09] shrink-0 max-w-[140px] truncate text-right">
                        {translateStaffDepartment(s.staff_department, locale).shortName}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-white/[0.08] text-xs text-[#A0A8A3]">
                    {s.licenses_credentials && (
                      <div className="flex items-start gap-1.5">
                        <Award className="w-3.5 h-3.5 text-[#22C55E] shrink-0 mt-0.5" />
                        <span className="line-clamp-2 text-[#ECEAE4]">{s.licenses_credentials}</span>
                      </div>
                    )}
                    {locationStr && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#6D7671] shrink-0" />
                        <span className="truncate">{locationStr}</span>
                      </div>
                    )}
                  </div>

                  {(s.linkedin_url || s.website_url || s.portfolio_url) && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.08]">
                      {s.linkedin_url && (
                        <a
                          href={s.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.12] text-[11px] font-medium hover:bg-[#161D1A] transition-colors"
                        >
                          <Linkedin className="w-3 h-3 text-[#A0A8A3]" />
                          <span>LinkedIn</span>
                        </a>
                      )}
                      {s.website_url && (
                        <a
                          href={s.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.12] text-[11px] font-medium hover:bg-[#161D1A] transition-colors"
                        >
                          <Globe className="w-3 h-3 text-[#A0A8A3]" />
                          <span>Web</span>
                        </a>
                      )}
                      {s.portfolio_url && (
                        <a
                          href={s.portfolio_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-none bg-[#0E1311] text-[#ECEAE4] border border-white/[0.12] text-[11px] font-medium hover:bg-[#161D1A] transition-colors"
                        >
                          <FolderGit2 className="w-3 h-3 text-[#A0A8A3]" />
                          <span>{tx('Portafolio', 'Portfolio')}</span>
                        </a>
                      )}
                    </div>
                  )}

                  <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
                    <div className="text-[10px] text-[#6D7671] font-mono">
                      ID: {s.id.slice(0, 8)}...
                    </div>

                    <Link
                      href={`/perfil/${s.id}`}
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
