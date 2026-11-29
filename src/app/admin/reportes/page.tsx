'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { adminApi } from '../../../lib/api';
import { formatDateTimeAR } from '@/utils/date';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  RefreshCw,
} from 'lucide-react';

export default function AdminReportesPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { locale, tx } = useLanguage();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [reportStatus, setReportStatus] = useState<string>('all');
  const [reportQuery, setReportQuery] = useState<string>('');

  const loadReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOverview({
        reportStatus,
        reportQuery: reportQuery.trim() || undefined,
      });
      if (res.data) {
        setReports(res.data.reports || []);
      }
    } catch (err: any) {
      setError(err.message || tx('Error al cargar reportes', 'Error loading reports'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadReports();
    } else if (!isLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, user, isLoading, reportStatus, reportQuery]);

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs font-mono uppercase tracking-wider text-[#6D7671]">
        <RefreshCw className="w-4 h-4 animate-spin mr-2 text-[#22C55E]" />
        {tx('Cargando reportes y denuncias...', 'Loading reports & flags...')}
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

  const handleResolveReport = async (
    reportId: string,
    status: 'resolved' | 'dismissed',
    pauseJob: boolean
  ) => {
    try {
      await adminApi.resolveReport(reportId, status, pauseJob);
      setFeedback(
        status === 'resolved'
          ? tx(
              'Reporte resuelto y convocatoria pausada exitosamente.',
              'Report resolved and listing paused successfully.'
            )
          : tx('Reporte descartado.', 'Report dismissed.')
      );
      await loadReports();
    } catch (err: any) {
      setError(err.message || tx('Error al procesar el reporte.', 'Error processing report.'));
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
              {tx('Reportes y denuncias de convocatorias', 'Listing Reports & Abuse Flags')}
            </h1>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {tx(
                'Audita alertas de fraude, solicitudes de dinero y reclamos de futbolistas.',
                'Audit fraud alerts, improper fee requests, and player complaints.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={loadReports}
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

        {/* Contenedor de Filtros y Búsqueda */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#6D7671]" />
              <span className="text-[11px] font-mono text-[#A0A8A3] uppercase tracking-wider font-bold tabular-nums">
                {tx(
                  `Filtros de búsqueda (${reports.length} ${reports.length === 1 ? 'reporte' : 'reportes'})`,
                  `Search filters (${reports.length} ${reports.length === 1 ? 'report' : 'reports'})`
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6D7671] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={reportQuery}
                  onChange={(e) => setReportQuery(e.target.value)}
                  placeholder={tx('Buscar por motivo, detalle o ID...', 'Search by reason, detail, or ID...')}
                  data-testid="admin-filter-report-query"
                  className="form-control h-9 pl-8 text-xs rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] w-60"
                />
              </div>
              <select
                value={reportStatus}
                onChange={(e) => setReportStatus(e.target.value)}
                data-testid="admin-filter-report-status"
                className="form-select h-9 text-xs rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] w-auto"
              >
                <option value="all">{tx('Todos los estados', 'All statuses')}</option>
                <option value="pending">{tx('Pendientes de revisión', 'Pending review')}</option>
                <option value="resolved">{tx('Resueltos', 'Resolved')}</option>
                <option value="dismissed">{tx('Desestimados', 'Dismissed')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Listado de Reportes */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none">
          {reports && reports.length > 0 ? (
            <div className="divide-y divide-white/[0.08]">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-5 hover:bg-[#161D1A] flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-none text-[10px] font-mono uppercase font-bold border bg-[#0E1311] ${
                          rep.status === 'pending'
                            ? 'text-amber-400 border-amber-400/30'
                            : rep.status === 'resolved'
                            ? 'text-[#22C55E] border-[#22C55E]/30'
                            : 'text-[#6D7671] border-white/[0.09]'
                        }`}
                      >
                        {rep.status === 'pending'
                          ? tx('Pendiente', 'Pending')
                          : rep.status === 'resolved'
                          ? tx('Resuelto', 'Resolved')
                          : tx('Desestimado', 'Dismissed')}
                      </span>
                      <span className="text-xs font-mono text-[#A0A8A3] bg-[#0E1311] px-2 py-0.5 rounded-none border border-white/[0.09]">
                        {tx('Oferta ID:', 'Listing ID:')} {rep.job_offer_id}
                      </span>
                      {rep.created_at && (
                        <span className="text-xs font-mono text-[#6D7671]">
                          {formatDateTimeAR(rep.created_at, '', locale)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#ECEAE4]">{rep.reason}</p>
                    {rep.details && (
                      <p className="text-xs text-[#A0A8A3] bg-[#0E1311] p-3 rounded-none border border-white/[0.08]">
                        {rep.details}
                      </p>
                    )}
                  </div>

                  {rep.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleResolveReport(rep.id, 'resolved', true)}
                        className="px-4 py-2 rounded-none bg-rose-500 hover:bg-rose-400 text-[#ECEAE4] font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{tx('Pausar convocatoria y resolver', 'Pause listing & resolve')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolveReport(rep.id, 'dismissed', false)}
                        className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <span>{tx('Descartar', 'Dismiss')}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-4">
              <CheckCircle2 className="w-10 h-10 text-[#22C55E] mx-auto mb-3" />
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
                {tx('Bandeja al día', 'All caught up')}
              </h3>
              <p className="text-xs text-[#A0A8A3] max-w-sm mx-auto mt-1">
                {tx(
                  'No hay denuncias pendientes con los filtros aplicados. La comunidad se mantiene protegida.',
                  'No pending abuse flags match the applied filters. The community remains protected.'
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
