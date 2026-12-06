'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { adsApi, AdPlacementTier, AdPlanDurationId } from '@/lib/api';
import { Check, Megaphone, ShieldCheck, ArrowRight, Eye, Users, Briefcase, Trophy } from 'lucide-react';

export default function PublicitarPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [placementTier, setPlacementTier] = useState<AdPlacementTier>('feed_native');
  const [planId, setPlanId] = useState<AdPlanDurationId>('90d');
  const [advertiserName, setAdvertiserName] = useState('');
  const [advertiserEmail, setAdvertiserEmail] = useState('');

  const [data, setData] = useState<{
    isCheckoutEnabled: boolean;
    plans: Array<{
      planId: AdPlanDurationId;
      durationDays: 30 | 90 | 180 | 365;
      label: string;
      discountBadge?: string;
      pricesArs: Record<AdPlacementTier, number>;
    }>;
    placements: Record<
      AdPlacementTier,
      {
        id: AdPlacementTier;
        title: string;
        description: string;
        maxSlots: number;
        occupiedSlots: number;
        availableSlots: number;
        nextAvailableAt: string | null;
      }
    >;
    audienceStats: {
      totalPlayers: number;
      totalClubsAndScouts: number;
      activeOpportunities: number;
      totalProfileViews: number;
    };
  } | null>(null);

  useEffect(() => {
    adsApi
      .getPlans()
      .then((res) => {
        if (res.data) setData(res.data);
      })
      .catch((err) => setError(err?.message || 'No se pudieron cargar los planes.'))
      .finally(() => setLoading(false));
  }, []);

  const selectedPlan = data?.plans.find((p) => p.planId === planId);
  const selectedPrice = selectedPlan ? selectedPlan.pricesArs[placementTier] : 0;
  const selectedPlacement = data?.placements[placementTier];
  const isSoldOut = selectedPlacement ? selectedPlacement.availableSlots <= 0 : false;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await adsApi.createCheckout({
        advertiserEmail: advertiserEmail.trim(),
        advertiserName: advertiserName.trim(),
        placementTier,
        planId,
      });
      if (res.data?.init_point) {
        window.location.href = res.data.init_point;
      } else {
        setError('Mercado Pago no devolvió el enlace de pago.');
      }
    } catch (err: any) {
      setError(err?.message || 'Error iniciando el pago con Mercado Pago.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Header */}
        <div className="border-b border-white/[0.08] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#22C55E]">
              <Megaphone className="w-3.5 h-3.5" /> Red Publicitaria Directa · Pago Único
            </span>
            <h1 className="jl-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#ECEAE4]">
              Publicitá tu marca en Jugador Libre
            </h1>
            <p className="text-sm text-[#A0A8A3] leading-relaxed">
              Llegá directo a futbolistas, familias, directores técnicos y clubes de Argentina y LATAM.
              Elegí tu espacio, aboná por única vez con Mercado Pago (30, 90, 180 o 365 días) y gestioná tus métricas en vivo.
            </p>
          </div>

          <Link
            href="/publicitar/panel"
            className="px-4 py-2.5 bg-[#121715] hover:bg-[#161D1A] border border-white/[0.14] text-xs font-bold text-[#ECEAE4] inline-flex items-center gap-2 shrink-0 transition-colors"
          >
            <span>Ya compré · Ir a mi panel</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#22C55E]" />
          </Link>
        </div>

        {/* Métricas reales de audiencia */}
        {data?.audienceStats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-white/[0.09] bg-[#121715] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
            <div className="p-5">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                <Users className="w-3.5 h-3.5 text-[#22C55E]" /> Futbolistas registrados
              </div>
              <div className="jl-display text-2xl sm:text-3xl font-bold mt-1.5 tabular-nums">
                {data.audienceStats.totalPlayers.toLocaleString('es-AR')}
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                <Trophy className="w-3.5 h-3.5 text-[#22C55E]" /> Clubes y scouts
              </div>
              <div className="jl-display text-2xl sm:text-3xl font-bold mt-1.5 tabular-nums">
                {data.audienceStats.totalClubsAndScouts.toLocaleString('es-AR')}
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                <Briefcase className="w-3.5 h-3.5 text-[#22C55E]" /> Convocatorias activas
              </div>
              <div className="jl-display text-2xl sm:text-3xl font-bold mt-1.5 tabular-nums">
                {data.audienceStats.activeOpportunities.toLocaleString('es-AR')}
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
                <Eye className="w-3.5 h-3.5 text-[#22C55E]" /> Vistas registradas
              </div>
              <div className="jl-display text-2xl sm:text-3xl font-bold mt-1.5 tabular-nums">
                {data.audienceStats.totalProfileViews.toLocaleString('es-AR')}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs font-medium">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-xs font-mono text-[#6D7671]">
            Cargando disponibilidad y tarifas...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Columna izquierda: selección de espacio y duración */}
            <div className="lg:col-span-2 space-y-8">
              {/* Paso 1: Elegir Espacio */}
              <div className="space-y-3">
                <h2 className="text-xs font-mono uppercase tracking-wider text-[#A0A8A3]">
                  1. Elegí el espacio publicitario
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(['feed_native', 'banner_premium'] as AdPlacementTier[]).map((tier) => {
                    const info = data?.placements[tier];
                    const active = placementTier === tier;
                    const price30 = data?.plans[0]?.pricesArs[tier] || 0;
                    return (
                      <button
                        type="button"
                        key={tier}
                        onClick={() => setPlacementTier(tier)}
                        className={`text-left p-5 border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                          active
                            ? 'border-[#22C55E] bg-[#161D1A]'
                            : 'border-white/[0.1] bg-[#121715] hover:bg-[#161D1A]'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.1] text-[#22C55E]">
                              {tier === 'banner_premium' ? 'Máxima visibilidad' : '4 Secciones · Cada 6'}
                            </span>
                            <span className="text-[11px] font-mono text-[#A0A8A3]">
                              {info ? `${info.availableSlots}/${info.maxSlots} cupos` : ''}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-[#ECEAE4]">{info?.title}</h3>
                          <p className="text-xs text-[#A0A8A3] leading-relaxed">{info?.description}</p>
                        </div>

                        <div className="pt-3 border-t border-white/[0.08] space-y-1">
                          <div className="text-[11px] font-mono text-[#6D7671]">
                            {tier === 'banner_premium'
                              ? 'Medidas exactas: 728x90 (PC) + 320x100 (Móvil)'
                              : 'Medida exacta: 300x250 px (o 600x500 px)'}
                          </div>
                          <div className="text-sm font-bold text-[#ECEAE4]">
                            Desde \${price30.toLocaleString('es-AR')} ARS / 30 días
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paso 2: Elegir Duración (30, 90, 180, 365) */}
              <div className="space-y-3">
                <h2 className="text-xs font-mono uppercase tracking-wider text-[#A0A8A3]">
                  2. Elegí la duración (pago único sin suscripciones)
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {data?.plans.map((p) => {
                    const active = planId === p.planId;
                    const price = p.pricesArs[placementTier];
                    return (
                      <button
                        type="button"
                        key={p.planId}
                        onClick={() => setPlanId(p.planId)}
                        className={`p-4 border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#22C55E] bg-[#161D1A]'
                            : 'border-white/[0.1] bg-[#121715] hover:bg-[#161D1A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[#ECEAE4]">{p.label}</span>
                        </div>
                        {p.discountBadge && (
                          <span className="inline-block mt-1 text-[10px] font-mono font-bold text-[#22C55E]">
                            {p.discountBadge}
                          </span>
                        )}
                        <div className="text-lg font-bold text-[#ECEAE4] mt-2 tabular-nums">
                          \${price.toLocaleString('es-AR')}
                        </div>
                        <span className="text-[10px] font-mono text-[#6D7671]">ARS · Pago único</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reglas claras */}
              <div className="p-5 bg-[#121715] border border-white/[0.09] space-y-2.5 text-xs text-[#A0A8A3]">
                <div className="flex items-center gap-2 text-[#ECEAE4] font-bold">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                  ¿Cómo funciona después de pagar?
                </div>
                <ul className="space-y-1.5 list-disc list-inside">
                  <li>Mercado Pago confirma tu pago y se genera tu <strong>Código de Anunciante</strong> al instante.</li>
                  <li>Subís tu banner respetando las medidas exactas, título, botón CTA y link <code className="text-[#ECEAE4]">https://</code>.</li>
                  <li>Nuestro equipo revisa y aprueba tu anuncio desde administración; <strong>tus días empiezan a correr recién cuando sale publicado</strong>.</li>
                </ul>
              </div>
            </div>

            {/* Columna derecha: Checkout */}
            <form
              onSubmit={handleCheckout}
              className="bg-[#121715] border border-white/[0.12] p-6 space-y-5 sticky top-6"
            >
              <div className="border-b border-white/[0.08] pb-4">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#22C55E]">
                  Resumen de contratación
                </span>
                <h2 className="text-lg font-bold text-[#ECEAE4] mt-1">
                  {placementTier === 'banner_premium'
                    ? 'Banner Principal + Pie'
                    : 'Listados cada 6 (4 secciones)'}
                </h2>
                <p className="text-xs text-[#A0A8A3] mt-0.5">
                  Vigencia: {selectedPlan?.label} · Pago único
                </p>
                <div className="mt-3 text-3xl font-bold text-[#ECEAE4] tabular-nums">
                  \${selectedPrice.toLocaleString('es-AR')}{' '}
                  <span className="text-xs font-mono text-[#6D7671]">ARS</span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1">
                    Nombre de tu marca o negocio *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={advertiserName}
                    onChange={(e) => setAdvertiserName(e.target.value)}
                    placeholder="Ej: Botines Sur / Academia X"
                    className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-[#ECEAE4] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1">
                    Email para recibir tu código *
                  </label>
                  <input
                    type="email"
                    required
                    value={advertiserEmail}
                    onChange={(e) => setAdvertiserEmail(e.target.value)}
                    placeholder="contacto@tumarca.com"
                    className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-[#ECEAE4] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2 text-[11px] text-[#A0A8A3]">
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#22C55E]" /> Medición en vivo de impresiones y clics
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#22C55E]" /> Sin renovaciones automáticas sorpresa
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || isSoldOut || !data?.isCheckoutEnabled}
                className="w-full py-3.5 px-4 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-sm transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSoldOut
                  ? 'Cupo completo temporalmente'
                  : !data?.isCheckoutEnabled
                  ? 'Mercado Pago no configurado'
                  : submitting
                  ? 'Generando pago en Mercado Pago...'
                  : 'Pagar con Mercado Pago'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
