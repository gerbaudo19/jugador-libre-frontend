'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  adsApi,
  AdPlacementTier,
  AdPlanDurationId,
  AdTargetSection,
  DirectAdCampaignItem,
} from '@/lib/api';
import { ArrowLeft, PlusCircle, Search } from 'lucide-react';

const SECTION_LABELS: Record<AdTargetSection, string> = {
  all: '4 Secciones (Global)',
  empleos: 'Convocatorias',
  jugadores: 'Jugadores',
  profesionales: 'Cuerpo Técnico',
  articulos: 'Editorial',
};

const PAYMENT_STATUS_META: Record<
  DirectAdCampaignItem['paymentStatus'],
  { label: string; className: string }
> = {
  approved: {
    label: 'Pagado MP',
    className: 'bg-[#16211B] border-[#22C55E]/40 text-[#22C55E]',
  },
  manual: {
    label: 'Manual / Cortesía',
    className: 'bg-sky-950/50 border-sky-500/40 text-sky-300',
  },
  pending: {
    label: 'Pendiente de pago',
    className: 'bg-amber-950/50 border-amber-500/40 text-amber-300',
  },
  rejected: {
    label: 'Pago rechazado',
    className: 'bg-rose-950/50 border-rose-500/40 text-rose-300',
  },
  refunded: {
    label: 'Reembolsado',
    className: 'bg-rose-950/50 border-rose-500/40 text-rose-300',
  },
};

const CAMPAIGN_STATUS_LABELS: Record<DirectAdCampaignItem['status'], string> = {
  pending_payment: 'Pendiente de pago',
  awaiting_creative: 'Esperando diseño',
  pending_approval: 'Por aprobar',
  active: 'Activa',
  paused: 'Pausada',
  rejected: 'Rechazada',
  expired: 'Expirada',
};

type BuyerFilterKey =
  | 'all'
  | 'paid'
  | 'pending_payment'
  | 'pending_approval'
  | 'active'
  | 'manual';

export default function AdminPublicidadPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [campaigns, setCampaigns] = useState<DirectAdCampaignItem[]>([]);
  const [totalRevenueArs, setTotalRevenueArs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<BuyerFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');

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

  const summaryCounts = useMemo(() => {
    return {
      all: campaigns.length,
      paid: campaigns.filter((c) => c.paymentStatus === 'approved').length,
      pendingPayment: campaigns.filter((c) => c.paymentStatus === 'pending').length,
      manual: campaigns.filter((c) => c.paymentStatus === 'manual').length,
      pendingApproval: campaigns.filter((c) => c.status === 'pending_approval').length,
      active: campaigns.filter((c) => c.status === 'active').length,
    };
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (filter === 'paid' && c.paymentStatus !== 'approved') return false;
      if (filter === 'pending_payment' && c.paymentStatus !== 'pending') return false;
      if (filter === 'manual' && c.paymentStatus !== 'manual') return false;
      if (filter === 'pending_approval' && c.status !== 'pending_approval') return false;
      if (filter === 'active' && c.status !== 'active') return false;

      if (!q) return true;
      const haystack = [
        c.advertiserName,
        c.advertiserEmail,
        c.accessCode,
        c.mpPaymentId || '',
        c.mpPreferenceId || '',
        c.adTitle || '',
        c.buyerUser?.email || '',
        c.buyerUser?.firstName || '',
        c.buyerUser?.lastName || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [campaigns, filter, searchQuery]);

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
              ${totalRevenueArs.toLocaleString('es-AR')} ARS
            </span>
          </div>
        </div>

        {/* Resumen de Compradores y Estado de Pagos */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`p-3.5 text-left border transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-[#16211B] border-[#22C55E]'
                : 'bg-[#121715] border-white/[0.1] hover:border-white/[0.25]'
            }`}
          >
            <span className="block text-[10px] font-mono uppercase text-[#A0A8A3]">Total órdenes</span>
            <span className="text-lg font-bold text-[#ECEAE4] tabular-nums">{summaryCounts.all}</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('paid')}
            className={`p-3.5 text-left border transition-colors cursor-pointer ${
              filter === 'paid'
                ? 'bg-[#16211B] border-[#22C55E]'
                : 'bg-[#121715] border-white/[0.1] hover:border-white/[0.25]'
            }`}
          >
            <span className="block text-[10px] font-mono uppercase text-[#22C55E]">Pagadas (MP)</span>
            <span className="text-lg font-bold text-[#22C55E] tabular-nums">{summaryCounts.paid}</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('pending_payment')}
            className={`p-3.5 text-left border transition-colors cursor-pointer ${
              filter === 'pending_payment'
                ? 'bg-amber-950/30 border-amber-500'
                : 'bg-[#121715] border-white/[0.1] hover:border-white/[0.25]'
            }`}
          >
            <span className="block text-[10px] font-mono uppercase text-amber-300">Pendientes pago</span>
            <span className="text-lg font-bold text-amber-300 tabular-nums">{summaryCounts.pendingPayment}</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('pending_approval')}
            className={`p-3.5 text-left border transition-colors cursor-pointer ${
              filter === 'pending_approval'
                ? 'bg-[#16211B] border-[#22C55E]'
                : 'bg-[#121715] border-white/[0.1] hover:border-white/[0.25]'
            }`}
          >
            <span className="block text-[10px] font-mono uppercase text-[#A0A8A3]">Por aprobar</span>
            <span className="text-lg font-bold text-[#ECEAE4] tabular-nums">{summaryCounts.pendingApproval}</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('manual')}
            className={`p-3.5 text-left border transition-colors cursor-pointer col-span-2 sm:col-span-1 ${
              filter === 'manual'
                ? 'bg-sky-950/30 border-sky-400'
                : 'bg-[#121715] border-white/[0.1] hover:border-white/[0.25]'
            }`}
          >
            <span className="block text-[10px] font-mono uppercase text-sky-300">Manual / Cortesía</span>
            <span className="text-lg font-bold text-sky-300 tabular-nums">{summaryCounts.manual}</span>
          </button>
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

        {/* Buscador y Filtros */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-[#121715] border border-white/[0.1] p-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6D7671] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por comprador, email, código JL-AD-... o ID de pago Mercado Pago..."
              className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] pl-9 text-xs text-[#ECEAE4] w-full"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'Todas' },
                { id: 'paid', label: 'Pagadas MP' },
                { id: 'pending_payment', label: 'Pendientes' },
                { id: 'active', label: 'Activas' },
                { id: 'pending_approval', label: 'Por aprobar' },
                { id: 'manual', label: 'Manuales' },
              ] as Array<{ id: BuyerFilterKey; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-2.5 py-1.5 text-[11px] font-mono border cursor-pointer transition-colors ${
                  filter === tab.id
                    ? 'bg-[#22C55E] text-[#0A0D0C] border-[#22C55E] font-bold'
                    : 'bg-[#0A0D0C] text-[#A0A8A3] border-white/[0.12] hover:text-[#ECEAE4]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Listado compacto (al presionar abre /admin/publicidad/[id]) */}
        <div className="bg-[#121715] border border-white/[0.1] overflow-x-auto">
          {filteredCampaigns.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-[#6D7671]">
              {campaigns.length === 0
                ? 'Aún no hay campañas publicitarias registradas.'
                : 'No hay campañas que coincidan con el filtro o búsqueda actual.'}
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#0A0D0C] text-[10px] font-mono uppercase text-[#6D7671]">
                  <th className="py-3 px-4">Código</th>
                  <th className="py-3 px-4">Comprador / Anunciante</th>
                  <th className="py-3 px-4">Plan / Sección</th>
                  <th className="py-3 px-4">Monto</th>
                  <th className="py-3 px-4">Pago</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredCampaigns.map((c) => {
                  const paymentMeta =
                    PAYMENT_STATUS_META[c.paymentStatus] || PAYMENT_STATUS_META.pending;
                  const statusLabel = CAMPAIGN_STATUS_LABELS[c.status] || c.status;
                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-[#161D1A] transition-colors group"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#22C55E] whitespace-nowrap">
                        <Link href={`/admin/publicidad/${c.id}`} className="block">
                          {c.accessCode}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <Link href={`/admin/publicidad/${c.id}`} className="block">
                          <div className="font-bold text-[#ECEAE4] group-hover:text-[#22C55E] transition-colors">
                            {c.advertiserName}
                          </div>
                          <div className="text-[11px] text-[#A0A8A3]">{c.advertiserEmail}</div>
                        </Link>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Link href={`/admin/publicidad/${c.id}`} className="block">
                          <div className="text-[#ECEAE4]">
                            {c.placementTier === 'banner_premium'
                              ? 'Pack A · Arriba+Pie'
                              : `Pack B · ${SECTION_LABELS[c.targetSection || 'all']}`}
                          </div>
                          <div className="text-[11px] font-mono text-[#6D7671]">
                            {c.durationDays} días · {c.impressionsCount} imp / {c.clicksCount} clics
                          </div>
                        </Link>
                      </td>
                      <td className="py-3 px-4 font-bold text-[#ECEAE4] tabular-nums whitespace-nowrap">
                        <Link href={`/admin/publicidad/${c.id}`} className="block">
                          ${c.amountArs.toLocaleString('es-AR')} ARS
                        </Link>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Link href={`/admin/publicidad/${c.id}`} className="block">
                          <span
                            className={`inline-block px-2 py-0.5 border font-mono text-[10px] uppercase font-bold ${paymentMeta.className}`}
                          >
                            {paymentMeta.label}
                          </span>
                        </Link>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Link href={`/admin/publicidad/${c.id}`} className="block">
                          <span className="inline-block px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.1] font-mono text-[10px] uppercase text-[#ECEAE4]">
                            {statusLabel}
                          </span>
                        </Link>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#A0A8A3] whitespace-nowrap">
                        <Link href={`/admin/publicidad/${c.id}`} className="block">
                          {new Date(c.createdAt).toLocaleDateString('es-AR')}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/publicidad/${c.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0A0D0C] border border-white/[0.14] group-hover:border-[#22C55E] text-[#ECEAE4] group-hover:text-[#22C55E] font-mono text-[11px] font-semibold transition-colors"
                        >
                          Ver detalle →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
