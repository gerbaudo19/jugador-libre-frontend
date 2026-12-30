'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  adsApi,
  AdPlacementTier,
  AdPlanDurationId,
  AdTargetSection,
  DirectAdCampaignItem,
  boostsApi,
  BoostDirectorySlotStatus,
  BoostDirectoryType,
  BoostPlanId,
  FeaturedBoostOrderItem,
} from '@/lib/api';
import { ArrowLeft, ExternalLink, Megaphone, PlusCircle, Search, Star } from 'lucide-react';

const SECTION_LABELS: Record<AdTargetSection, string> = {
  all: '4 Secciones (Global)',
  empleos: 'Convocatorias',
  jugadores: 'Jugadores',
  profesionales: 'Cuerpo Técnico',
  articulos: 'Editorial',
};

const BOOST_DIRECTORY_LABELS: Record<
  BoostDirectoryType,
  { label: string; path: string }
> = {
  empleos: { label: 'Convocatorias (/empleos)', path: '/empleos' },
  jugadores: { label: 'Jugadores (/jugadores)', path: '/jugadores' },
  jugadoras: { label: 'Jugadoras (/jugadoras)', path: '/jugadoras' },
  profesionales: { label: 'Cuerpo Técnico (/profesionales)', path: '/profesionales' },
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

type BoostFilterKey = 'all' | 'paid' | 'active' | 'pending_payment' | 'manual';

type AdminMonetizationTab = 'ads' | 'boosts';

export default function AdminPublicidadPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminMonetizationTab>('ads');
  const adsTabRef = useRef<HTMLButtonElement>(null);
  const boostsTabRef = useRef<HTMLButtonElement>(null);

  // Publicidad & Banners state
  const [campaigns, setCampaigns] = useState<DirectAdCampaignItem[]>([]);
  const [adsRevenueArs, setAdsRevenueArs] = useState(0);
  const [filter, setFilter] = useState<BuyerFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualTier, setManualTier] = useState<AdPlacementTier>('feed_native');
  const [manualSection, setManualSection] = useState<AdTargetSection>('empleos');
  const [manualPlan, setManualPlan] = useState<AdPlanDurationId>('30d');

  // Top 15 Destacados state
  const [boostOrders, setBoostOrders] = useState<FeaturedBoostOrderItem[]>([]);
  const [boostDirectories, setBoostDirectories] = useState<
    Record<BoostDirectoryType, BoostDirectorySlotStatus> | null
  >(null);
  const [boostRevenueArs, setBoostRevenueArs] = useState(0);
  const [boostFilter, setBoostFilter] = useState<BoostFilterKey>('all');
  const [boostSearchQuery, setBoostSearchQuery] = useState('');
  const [manualBoostMode, setManualBoostMode] = useState<'player' | 'job'>('player');
  const [manualBoostTarget, setManualBoostTarget] = useState('');
  const [manualBoostPlan, setManualBoostPlan] = useState<BoostPlanId>('30d');

  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [adsRes, boostsRes] = await Promise.all([
        adsApi.adminList(),
        boostsApi.adminList().catch(() => null),
      ]);
      if (adsRes.data) {
        setCampaigns(adsRes.data.campaigns);
        setAdsRevenueArs(adsRes.data.totalRevenueArs);
      }
      if (boostsRes?.data) {
        setBoostOrders(boostsRes.data.orders);
        setBoostDirectories(boostsRes.data.directories);
        setBoostRevenueArs(boostsRes.data.totalRevenueArs);
      }
    } catch (err: any) {
      setError(err?.message || 'Error cargando datos de monetización.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadAll();
    } else if (!isLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, user, isLoading]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextTab: AdminMonetizationTab = activeTab === 'ads' ? 'boosts' : 'ads';
    setActiveTab(nextTab);
    if (nextTab === 'ads') {
      adsTabRef.current?.focus();
    } else {
      boostsTabRef.current?.focus();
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
        await loadAll();
      }
    } catch (err: any) {
      setError(err?.message || 'Error creando campaña manual.');
    }
  };

  const handleManualBoostCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    const rawTarget = manualBoostTarget.trim();
    if (!rawTarget) return;

    try {
      let payload: { userEmail?: string; jobId?: string; planId: BoostPlanId };
      if (manualBoostMode === 'player') {
        payload = { userEmail: rawTarget, planId: manualBoostPlan };
      } else {
        const uuidMatch = rawTarget.match(
          /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
        );
        payload = {
          jobId: uuidMatch ? uuidMatch[0] : rawTarget,
          planId: manualBoostPlan,
        };
      }

      const res = await boostsApi.adminCreateManual(payload);
      if (res.data) {
        setFeedback(
          `Top 15 activado manualmente: "${res.data.targetLabel}" en ${BOOST_DIRECTORY_LABELS[res.data.directoryType].label} (${res.data.accessCode}).`
        );
        setManualBoostTarget('');
        await loadAll();
      }
    } catch (err: any) {
      setError(err?.message || 'Error otorgando posicionamiento Top 15 manual.');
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

  const isBoostCurrentlyActive = (item: FeaturedBoostOrderItem) => {
    if (!item.expiresAt) return false;
    return (
      (item.paymentStatus === 'approved' || item.paymentStatus === 'manual') &&
      new Date(item.expiresAt).getTime() > Date.now()
    );
  };

  const filteredBoostOrders = useMemo(() => {
    const q = boostSearchQuery.trim().toLowerCase();
    return boostOrders.filter((b) => {
      if (boostFilter === 'paid' && b.paymentStatus !== 'approved') return false;
      if (boostFilter === 'pending_payment' && b.paymentStatus !== 'pending') return false;
      if (boostFilter === 'manual' && b.paymentStatus !== 'manual') return false;
      if (boostFilter === 'active' && !isBoostCurrentlyActive(b)) return false;

      if (!q) return true;
      const haystack = [
        b.accessCode,
        b.targetLabel,
        b.buyerName,
        b.buyerEmail,
        b.directoryType,
        b.mpPaymentId || '',
        b.mpPreferenceId || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [boostOrders, boostFilter, boostSearchQuery]);

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs font-mono text-[#6D7671]">
        Cargando administración publicitaria y Top 15...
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

  const combinedRevenueArs = adsRevenueArs + boostRevenueArs;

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
              Publicidad Directa & Top 15 Destacados
            </h1>
          </div>

          <div className="flex flex-wrap items-stretch gap-3">
            <div className="p-3.5 bg-[#121715] border border-white/[0.1] text-right">
              <span className="block text-[10px] font-mono uppercase text-[#6D7671]">
                Banners MP
              </span>
              <span className="text-base font-bold text-[#ECEAE4] tabular-nums">
                ${adsRevenueArs.toLocaleString('es-AR')} ARS
              </span>
            </div>
            <div className="p-3.5 bg-[#121715] border border-white/[0.1] text-right">
              <span className="block text-[10px] font-mono uppercase text-[#6D7671]">
                Top 15 MP
              </span>
              <span className="text-base font-bold text-[#ECEAE4] tabular-nums">
                ${boostRevenueArs.toLocaleString('es-AR')} ARS
              </span>
            </div>
            <div className="p-3.5 bg-[#16211B] border border-[#22C55E]/40 text-right">
              <span className="block text-[10px] font-mono uppercase text-[#A0A8A3]">
                Total recaudado
              </span>
              <span className="text-lg font-bold text-[#22C55E] tabular-nums">
                ${combinedRevenueArs.toLocaleString('es-AR')} ARS
              </span>
            </div>
          </div>
        </div>

        {/* Pestañas accesibles (WAI-ARIA Tabs) */}
        <div
          role="tablist"
          aria-label="Secciones de monetización"
          onKeyDown={handleTabKeyDown}
          className="flex border-b border-white/[0.1] bg-[#121715]"
        >
          <button
            ref={adsTabRef}
            type="button"
            role="tab"
            id="tab-admin-ads"
            aria-selected={activeTab === 'ads'}
            aria-controls="panel-admin-ads"
            tabIndex={activeTab === 'ads' ? 0 : -1}
            onClick={() => setActiveTab('ads')}
            className={`px-5 py-3.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'ads'
                ? 'border-[#22C55E] text-[#ECEAE4] bg-[#161D1A]'
                : 'border-transparent text-[#A0A8A3] hover:text-[#ECEAE4]'
            }`}
          >
            <Megaphone className="w-4 h-4 text-[#22C55E]" />
            <span>Publicidad & Banners ({campaigns.length})</span>
          </button>

          <button
            ref={boostsTabRef}
            type="button"
            role="tab"
            id="tab-admin-boosts"
            aria-selected={activeTab === 'boosts'}
            aria-controls="panel-admin-boosts"
            tabIndex={activeTab === 'boosts' ? 0 : -1}
            onClick={() => setActiveTab('boosts')}
            className={`px-5 py-3.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'boosts'
                ? 'border-[#22C55E] text-[#ECEAE4] bg-[#161D1A]'
                : 'border-transparent text-[#A0A8A3] hover:text-[#ECEAE4]'
            }`}
          >
            <Star className="w-4 h-4 text-[#22C55E] fill-[#22C55E]" />
            <span>Top 15 Destacados ({boostOrders.length})</span>
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs">
            {error}
          </div>
        )}
        {feedback && (
          <div className="p-3 bg-[#161D1A] border border-[#22C55E]/40 text-[#22C55E] text-xs">
            {feedback}
          </div>
        )}

        {/* PANEL 1: PUBLICIDAD & BANNERS */}
        <div
          role="tabpanel"
          id="panel-admin-ads"
          aria-labelledby="tab-admin-ads"
          hidden={activeTab !== 'ads'}
          className="space-y-6"
        >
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
              <span className="block text-[10px] font-mono uppercase text-[#A0A8A3]">
                Total órdenes
              </span>
              <span className="text-lg font-bold text-[#ECEAE4] tabular-nums">
                {summaryCounts.all}
              </span>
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
              <span className="block text-[10px] font-mono uppercase text-[#22C55E]">
                Pagadas (MP)
              </span>
              <span className="text-lg font-bold text-[#22C55E] tabular-nums">
                {summaryCounts.paid}
              </span>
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
              <span className="block text-[10px] font-mono uppercase text-amber-300">
                Pendientes pago
              </span>
              <span className="text-lg font-bold text-amber-300 tabular-nums">
                {summaryCounts.pendingPayment}
              </span>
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
              <span className="block text-[10px] font-mono uppercase text-[#A0A8A3]">
                Por aprobar
              </span>
              <span className="text-lg font-bold text-[#ECEAE4] tabular-nums">
                {summaryCounts.pendingApproval}
              </span>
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
              <span className="block text-[10px] font-mono uppercase text-sky-300">
                Manual / Cortesía
              </span>
              <span className="text-lg font-bold text-sky-300 tabular-nums">
                {summaryCounts.manual}
              </span>
            </button>
          </div>

          <form
            onSubmit={handleManualCreate}
            className="bg-[#121715] border border-white/[0.1] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">
                Marca
              </label>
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
              <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">
                Email
              </label>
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
              <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">
                Pack
              </label>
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
              <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">
                Sección
              </label>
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
              <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">
                Duración
              </label>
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

          <div
            role="region"
            tabIndex={0}
            aria-label="Tabla de campañas publicitarias"
            className="jl-table-cq bg-[#121715] border border-white/[0.1] overflow-x-auto"
          >
            {filteredCampaigns.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-[#6D7671]">
                {campaigns.length === 0
                  ? 'Aún no hay campañas publicitarias registradas.'
                  : 'No hay campañas que coincidan con el filtro o búsqueda actual.'}
              </div>
            ) : (
              <table className="jl-responsive-table w-full text-left border-collapse text-xs">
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
                      <tr key={c.id} className="hover:bg-[#161D1A] transition-colors group">
                        <td data-label="Código" className="py-3 px-4 font-mono font-bold text-[#22C55E] whitespace-nowrap">
                          <Link href={`/admin/publicidad/${c.id}`} className="block">
                            {c.accessCode}
                          </Link>
                        </td>
                        <td data-label="Comprador" className="py-3 px-4">
                          <Link href={`/admin/publicidad/${c.id}`} className="block">
                            <div className="font-bold text-[#ECEAE4] group-hover:text-[#22C55E] transition-colors">
                              {c.advertiserName}
                            </div>
                            <div className="text-[11px] text-[#A0A8A3]">{c.advertiserEmail}</div>
                          </Link>
                        </td>
                        <td data-label="Plan / Sección" className="py-3 px-4 whitespace-nowrap">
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
                        <td data-label="Monto" className="py-3 px-4 font-bold text-[#ECEAE4] tabular-nums whitespace-nowrap">
                          <Link href={`/admin/publicidad/${c.id}`} className="block">
                            ${c.amountArs.toLocaleString('es-AR')} ARS
                          </Link>
                        </td>
                        <td data-label="Pago" className="py-3 px-4 whitespace-nowrap">
                          <Link href={`/admin/publicidad/${c.id}`} className="block">
                            <span
                              className={`inline-block px-2 py-0.5 border font-mono text-[10px] uppercase font-bold ${paymentMeta.className}`}
                            >
                              {paymentMeta.label}
                            </span>
                          </Link>
                        </td>
                        <td data-label="Estado" className="py-3 px-4 whitespace-nowrap">
                          <Link href={`/admin/publicidad/${c.id}`} className="block">
                            <span className="inline-block px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.1] font-mono text-[10px] uppercase text-[#ECEAE4]">
                              {statusLabel}
                            </span>
                          </Link>
                        </td>
                        <td data-label="Fecha" className="py-3 px-4 font-mono text-[11px] text-[#A0A8A3] whitespace-nowrap">
                          <Link href={`/admin/publicidad/${c.id}`} className="block">
                            {new Date(c.createdAt).toLocaleDateString('es-AR')}
                          </Link>
                        </td>
                        <td data-label="Acción" className="py-3 px-4 text-right whitespace-nowrap">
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

        {/* PANEL 2: TOP 15 DESTACADOS */}
        <div
          role="tabpanel"
          id="panel-admin-boosts"
          aria-labelledby="tab-admin-boosts"
          hidden={activeTab !== 'boosts'}
          className="space-y-6"
        >
          {/* Ocupación de plazas Top 15 por directorio */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(['empleos', 'jugadores', 'jugadoras', 'profesionales'] as BoostDirectoryType[]).map(
              (dir) => {
                const slot = boostDirectories?.[dir] || {
                  directoryType: dir,
                  maxSlots: 15,
                  occupiedSlots: 0,
                  availableSlots: 15,
                  nextAvailableAt: null,
                };
                const meta = BOOST_DIRECTORY_LABELS[dir];
                return (
                  <div
                    key={dir}
                    className="p-4 bg-[#121715] border border-white/[0.1] flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase text-[#A0A8A3]">
                        {meta.label}
                      </span>
                      <Link
                        href={meta.path}
                        target="_blank"
                        className="text-[#6D7671] hover:text-[#22C55E]"
                        title={`Abrir ${meta.path}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-bold text-[#ECEAE4] tabular-nums">
                        {slot.occupiedSlots} / {slot.maxSlots}
                      </span>
                      <span
                        className={`text-xs font-mono font-bold ${
                          slot.availableSlots > 0 ? 'text-[#22C55E]' : 'text-amber-300'
                        }`}
                      >
                        {slot.availableSlots} libres
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#0A0D0C] overflow-hidden">
                      <div
                        className="h-full bg-[#22C55E]"
                        style={{
                          width: `${Math.min(100, (slot.occupiedSlots / slot.maxSlots) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              }
            )}
          </div>

          {/* Otorgar Top 15 Manual / Cortesía */}
          <form
            onSubmit={handleManualBoostCreate}
            className="bg-[#121715] border border-white/[0.1] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">
                Tipo de objetivo
              </label>
              <select
                value={manualBoostMode}
                onChange={(e) => {
                  setManualBoostMode(e.target.value as 'player' | 'job');
                  setManualBoostTarget('');
                }}
                className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
              >
                <option value="player">Jugador / Jugadora / Staff (por Email)</option>
                <option value="job">Convocatoria activa (por ID o URL)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">
                {manualBoostMode === 'player'
                  ? 'Email del futbolista o profesional'
                  : 'ID o link de la convocatoria (/empleos/...)'}
              </label>
              <input
                type={manualBoostMode === 'player' ? 'email' : 'text'}
                required
                value={manualBoostTarget}
                onChange={(e) => setManualBoostTarget(e.target.value)}
                placeholder={
                  manualBoostMode === 'player'
                    ? 'jugador@correo.com'
                    : 'https://jugadorlibre.com/empleos/uuid...'
                }
                className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-[#A0A8A3] mb-1">
                Duración
              </label>
              <select
                value={manualBoostPlan}
                onChange={(e) => setManualBoostPlan(e.target.value as BoostPlanId)}
                className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
              >
                <option value="30d">30 días ($10.000)</option>
                <option value="14d">14 días ($6.000)</option>
              </select>
            </div>

            <button
              type="submit"
              className="py-2.5 px-4 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 fill-current" /> Activar Top 15
            </button>
          </form>

          {/* Buscador y Filtros Top 15 */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-[#121715] border border-white/[0.1] p-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6D7671] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={boostSearchQuery}
                onChange={(e) => setBoostSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, email, código JL-TOP-..., directorio o ID Mercado Pago..."
                className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] pl-9 text-xs text-[#ECEAE4] w-full"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Todas' },
                  { id: 'active', label: 'Activas hoy' },
                  { id: 'paid', label: 'Pagadas MP' },
                  { id: 'pending_payment', label: 'Pendientes' },
                  { id: 'manual', label: 'Manuales' },
                ] as Array<{ id: BoostFilterKey; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBoostFilter(item.id)}
                  className={`px-2.5 py-1.5 text-[11px] font-mono border cursor-pointer transition-colors ${
                    boostFilter === item.id
                      ? 'bg-[#22C55E] text-[#0A0D0C] border-[#22C55E] font-bold'
                      : 'bg-[#0A0D0C] text-[#A0A8A3] border-white/[0.12] hover:text-[#ECEAE4]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tabla de órdenes Top 15 */}
          <div
            role="region"
            tabIndex={0}
            aria-label="Tabla de destacados Top 15"
            className="jl-table-cq bg-[#121715] border border-white/[0.1] overflow-x-auto"
          >
            {filteredBoostOrders.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-[#6D7671]">
                {boostOrders.length === 0
                  ? 'Aún no hay destacados Top 15 contratados.'
                  : 'No hay destacados que coincidan con la búsqueda actual.'}
              </div>
            ) : (
              <table className="jl-responsive-table w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#0A0D0C] text-[10px] font-mono uppercase text-[#6D7671]">
                    <th className="py-3 px-4">Código</th>
                    <th className="py-3 px-4">Ficha / Convocatoria</th>
                    <th className="py-3 px-4">Directorio</th>
                    <th className="py-3 px-4">Comprador</th>
                    <th className="py-3 px-4">Plan / Monto</th>
                    <th className="py-3 px-4">Pago</th>
                    <th className="py-3 px-4">Vigencia 1.ª página</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredBoostOrders.map((b) => {
                    const paymentMeta =
                      PAYMENT_STATUS_META[b.paymentStatus] || PAYMENT_STATUS_META.pending;
                    const publicHref =
                      b.targetType === 'job' && b.jobId
                        ? `/empleos/${b.jobId}`
                        : b.playerId
                        ? `/perfil/${b.playerId}`
                        : BOOST_DIRECTORY_LABELS[b.directoryType].path;
                    const activeNow = isBoostCurrentlyActive(b);

                    return (
                      <tr key={b.id} className="hover:bg-[#161D1A] transition-colors">
                        <td data-label="Código" className="py-3 px-4 font-mono font-bold text-[#22C55E] whitespace-nowrap">
                          {b.accessCode}
                        </td>
                        <td data-label="Objetivo" className="py-3 px-4">
                          <Link
                            href={publicHref}
                            target="_blank"
                            className="font-bold text-[#ECEAE4] hover:text-[#22C55E] inline-flex items-center gap-1.5"
                          >
                            <span>{b.targetLabel}</span>
                            <ExternalLink className="w-3 h-3 text-[#6D7671]" />
                          </Link>
                        </td>
                        <td data-label="Directorio" className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-[#ECEAE4]">
                          {BOOST_DIRECTORY_LABELS[b.directoryType].label}
                        </td>
                        <td data-label="Comprador" className="py-3 px-4">
                          <div className="text-[#ECEAE4] font-medium">{b.buyerName}</div>
                          <div className="text-[11px] text-[#A0A8A3]">{b.buyerEmail}</div>
                        </td>
                        <td data-label="Plan / Monto" className="py-3 px-4 whitespace-nowrap tabular-nums">
                          <div className="font-bold text-[#ECEAE4]">
                            ${b.amountArs.toLocaleString('es-AR')} ARS
                          </div>
                          <div className="text-[11px] font-mono text-[#6D7671]">
                            {b.durationDays} días
                          </div>
                        </td>
                        <td data-label="Pago" className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 border font-mono text-[10px] uppercase font-bold ${paymentMeta.className}`}
                          >
                            {paymentMeta.label}
                          </span>
                          {b.mpPaymentId && (
                            <div className="text-[10px] font-mono text-[#6D7671] mt-0.5">
                              MP #{b.mpPaymentId}
                            </div>
                          )}
                        </td>
                        <td data-label="Vigencia" className="py-3 px-4 whitespace-nowrap font-mono text-[11px]">
                          {b.expiresAt ? (
                            <div>
                              <span
                                className={`inline-block px-1.5 py-0.5 text-[10px] font-bold uppercase mr-1.5 ${
                                  activeNow
                                    ? 'bg-[#22C55E] text-[#0A0D0C]'
                                    : 'bg-white/[0.08] text-[#A0A8A3]'
                                }`}
                              >
                                {activeNow ? 'En Top 15' : 'Vencido'}
                              </span>
                              <span className="text-[#A0A8A3]">
                                hasta {new Date(b.expiresAt).toLocaleDateString('es-AR')}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[#6D7671]">Sin activar</span>
                          )}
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
    </div>
  );
}
