'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  adsApi,
  AdPlacementTier,
  AdPlanDurationId,
  AdTargetSection,
  DirectAdCampaignItem,
} from '@/lib/api';
import { ArrowLeft, CheckCircle2, PauseCircle, PlayCircle, XCircle, PlusCircle } from 'lucide-react';

const SECTION_LABELS: Record<AdTargetSection, string> = {
  all: '4 Secciones (Global)',
  empleos: 'Convocatorias',
  jugadores: 'Jugadores',
  profesionales: 'Cuerpo Técnico',
  articulos: 'Editorial',
};

export default function AdminPublicidadPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [campaigns, setCampaigns] = useState<DirectAdCampaignItem[]>([]);
  const [totalRevenueArs, setTotalRevenueArs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualTier, setManualTier] = useState<AdPlacementTier>('feed_native');
  const [manualSection, setManualSection] = useState<AdTargetSection>('empleos');
  const [manualPlan, setManualPlan] = useState<AdPlanDurationId>('30d');

  const loadList = async () => {
    setLoading(true);
    try {
      const res = await adsApi.adminList();
      if (res.data) {
        setCampaigns(res.data.campaigns);
        setTotalRevenueArs(res.data.totalRevenueArs);
      }
    } catch (err: any) {
      setError(err?.message || 'Error cargando campañas publicitarias.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadList();
    } else if (!isLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, user, isLoading]);

  const handleModerate = async (
    id: string,
    action: 'approve' | 'reject' | 'pause' | 'resume'
  ) => {
    let note: string | undefined;
    if (action === 'reject') {
      const reason = window.prompt('Motivo del rechazo para el anunciante:');
      if (!reason) return;
      note = reason;
    }
    setError(null);
    setFeedback(null);
    try {
      await adsApi.adminModerate(id, action, note);
      setFeedback(`Campaña actualizada (${action}).`);
      await loadList();
    } catch (err: any) {
      setError(err?.message || 'Error moderando campaña.');
    }
  };

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    try {
      const res = await adsApi.adminCreateManual({
        advertiserName: manualName.trim(),
        advertiserEmail: manualEmail.trim(),
        placementTier: manualTier,
        targetSection: manualTier === 'banner_premium' ? 'all' : manualSection,
        planId: manualPlan,
      });
      if (res.data) {
        setFeedback(
          `Campaña manual habilitada para ${res.data.advertiserEmail} (${res.data.accessCode}). Ya aparece en su panel al iniciar sesión.`
        );
        setManualName('');
        setManualEmail('');
        await loadList();
      }
    } catch (err: any) {
      setError(err?.message || 'Error creando campaña manual.');
    }
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs font-mono text-[#6D7671]">
        Cargando administración publicitaria...
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-sm text-[#ECEAE4]">
        Acceso restringido a administradores.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs text-[#A0A8A3] hover:text-[#22C55E] mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Volver a /admin
            </Link>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold">
              Publicidad Directa & Moderación
            </h1>
          </div>

          <div className="p-4 bg-[#121715] border border-white/[0.1] text-right">
            <span className="block text-[10px] font-mono uppercase text-[#6D7671]">
              Recaudación acumulada
            </span>
            <span className="text-xl font-bold text-[#22C55E] tabular-nums">
              \${totalRevenueArs.toLocaleString('es-AR')} ARS
            </span>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs">{error}</div>
        )}
        {feedback && (
          <div className="p-3 bg-[#161D1A] border border-[#22C55E]/40 text-[#22C55E] text-xs">{feedback}</div>
        )}

        {/* Alta manual (por transferencia / cortesía) */}
        <form
          onSubmit={handleManualCreate}
          className="bg-[#121715] border border-white/[0.1] p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
        >
          <div>
            <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">Marca</label>
            <input
              type="text"
              required
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              placeholder="Ej: Marca X"
              className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">Email</label>
            <input
              type="email"
              required
              value={manualEmail}
              onChange={(e) => setManualEmail(e.target.value)}
              placeholder="cliente@mail.com"
              className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">Pack</label>
            <select
              value={manualTier}
              onChange={(e) => setManualTier(e.target.value as AdPlacementTier)}
              className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
            >
              <option value="feed_native">Pack B (Cada 6)</option>
              <option value="banner_premium">Pack A (Arriba+Pie)</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">Sección</label>
            <select
              value={manualTier === 'banner_premium' ? 'all' : manualSection}
              disabled={manualTier === 'banner_premium'}
              onChange={(e) => setManualSection(e.target.value as AdTargetSection)}
              className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4] disabled:opacity-50"
            >
              <option value="empleos">Convocatorias</option>
              <option value="jugadores">Jugadores</option>
              <option value="profesionales">Cuerpo Técnico</option>
              <option value="articulos">Editorial</option>
              <option value="all">4 Secciones</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">Duración</label>
            <select
              value={manualPlan}
              onChange={(e) => setManualPlan(e.target.value as AdPlanDurationId)}
              className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
            >
              <option value="30d">30 días</option>
              <option value="90d">90 días</option>
              <option value="180d">180 días</option>
              <option value="365d">365 días</option>
            </select>
          </div>
          <button
            type="submit"
            className="py-2.5 px-4 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Alta manual
          </button>
        </form>

        {/* Listado de campañas */}
        <div className="space-y-4">
          {campaigns.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-[#6D7671] border border-white/[0.08] bg-[#121715]">
              Aún no hay campañas publicitarias registradas.
            </div>
          ) : (
            campaigns.map((c) => (
              <div
                key={c.id}
                className="bg-[#121715] border border-white/[0.1] p-5 flex flex-col lg:flex-row justify-between gap-5"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#22C55E]">{c.accessCode}</span>
                    <span className="px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.1] font-mono text-[10px] uppercase">
                      {c.status}
                    </span>
                    <span className="px-2 py-0.5 bg-[#16211B] border border-[#22C55E]/30 text-[#22C55E] text-[11px] font-semibold">
                      {c.placementTier === 'banner_premium'
                        ? 'Pack A · Cartelera Arriba+Pie'
                        : `Pack B · ${SECTION_LABELS[c.targetSection || 'all']}`}
                    </span>
                    <span className="text-[#A0A8A3]">
                      {c.durationDays}d · \${c.amountArs.toLocaleString('es-AR')} ARS
                    </span>
                  </div>

                  <div className="text-sm font-bold text-[#ECEAE4]">
                    {c.advertiserName} ({c.advertiserEmail})
                  </div>

                  {c.adTitle && (
                    <div className="p-3 bg-[#0A0D0C] border border-white/[0.08] space-y-1 text-xs">
                      <div className="font-bold text-[#ECEAE4]">{c.adTitle}</div>
                      <div className="text-[#A0A8A3]">{c.adDescription}</div>
                      {c.adTargetUrl && (
                        <a
                          href={c.adTargetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#22C55E] underline break-all"
                        >
                          {c.adTargetUrl}
                        </a>
                      )}
                      <div className="flex flex-wrap gap-3 pt-2">
                        {c.adImageDesktopUrl && (
                          <img
                            src={c.adImageDesktopUrl}
                            alt="Desktop"
                            className="max-h-20 border border-white/[0.1]"
                          />
                        )}
                        {c.adImageMobileUrl && (
                          <img
                            src={c.adImageMobileUrl}
                            alt="Mobile"
                            className="max-h-20 border border-white/[0.1]"
                          />
                        )}
                      </div>
                    </div>
                  )}

                  <div className="text-[11px] font-mono text-[#6D7671]">
                    Impresiones: {c.impressionsCount} · Clics: {c.clicksCount}
                    {c.expiresAt ? ` · Vence: ${new Date(c.expiresAt).toLocaleDateString('es-AR')}` : ''}
                  </div>
                </div>

                <div className="flex flex-wrap lg:flex-col gap-2 shrink-0 justify-start">
                  {(c.status === 'pending_approval' || c.status === 'rejected') && (
                    <button
                      type="button"
                      onClick={() => handleModerate(c.id, 'approve')}
                      className="px-3.5 py-2 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Aprobar y publicar
                    </button>
                  )}
                  {c.status === 'pending_approval' && (
                    <button
                      type="button"
                      onClick={() => handleModerate(c.id, 'reject')}
                      className="px-3.5 py-2 bg-rose-950/60 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Rechazar
                    </button>
                  )}
                  {c.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => handleModerate(c.id, 'pause')}
                      className="px-3.5 py-2 bg-[#161D1A] border border-white/[0.14] text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <PauseCircle className="w-3.5 h-3.5" /> Pausar
                    </button>
                  )}
                  {c.status === 'paused' && (
                    <button
                      type="button"
                      onClick={() => handleModerate(c.id, 'resume')}
                      className="px-3.5 py-2 bg-[#161D1A] border border-[#22C55E]/40 text-[#22C55E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5" /> Reactivar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
