'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  boostsApi,
  BoostDirectorySlotStatus,
  BoostDirectoryType,
  BoostMyContext,
  BoostPlanId,
  BoostPlanOption,
  FeaturedBoostOrderItem,
} from '@/lib/api';
import {
  Star,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  Clock,
  Sparkles,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

const DIRECTORY_ORDER: BoostDirectoryType[] = [
  'empleos',
  'jugadores',
  'jugadoras',
  'profesionales',
];

function DestacarContent() {
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { tx } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isCheckoutEnabled, setIsCheckoutEnabled] = useState(false);
  const [plans, setPlans] = useState<BoostPlanOption[]>([]);
  const [directories, setDirectories] = useState<
    Record<BoostDirectoryType, BoostDirectorySlotStatus> | null
  >(null);
  const [myContext, setMyContext] = useState<BoostMyContext | null>(null);
  const [myOrders, setMyOrders] = useState<FeaturedBoostOrderItem[]>([]);

  const [selectedPlan, setSelectedPlan] = useState<BoostPlanId>('30d');
  const [selectedJobId, setSelectedJobId] = useState<string>('');

  const loadBoostData = async () => {
    setLoading(true);
    try {
      const res = await boostsApi.getPlans();
      if (res.data) {
        setIsCheckoutEnabled(res.data.isCheckoutEnabled);
        setPlans(res.data.plans);
        setDirectories(res.data.directories);
        setMyContext(res.data.myContext);
        setMyOrders(res.data.myOrders || []);

        const urlJobId = searchParams.get('jobId');
        const scoutJobs = res.data.myContext?.scoutJobs || [];
        if (urlJobId && scoutJobs.some((j) => j.id === urlJobId)) {
          setSelectedJobId(urlJobId);
        } else if (scoutJobs.length > 0 && !selectedJobId) {
          setSelectedJobId(scoutJobs[0].id);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'No se pudo cargar la información de plazas destacadas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      loadBoostData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, isAuthenticated, user?.id]);

  // Verificación automática al volver de Mercado Pago
  useEffect(() => {
    const boostId = searchParams.get('boost_id');
    const mpStatus = searchParams.get('mp_status') || searchParams.get('status');
    const paymentId =
      searchParams.get('payment_id') || searchParams.get('collection_id') || undefined;

    if (!boostId || !isAuthenticated || authLoading) return;

    let cancelled = false;
    (async () => {
      try {
        const verifyRes = await boostsApi.verifyOrder({ boostId, paymentId });
        if (cancelled) return;
        if (
          verifyRes.data &&
          (verifyRes.data.paymentStatus === 'approved' ||
            verifyRes.data.paymentStatus === 'manual')
        ) {
          setSuccessMsg(
            tx(
              `¡Pago acreditado! "${verifyRes.data.targetLabel}" ya está posicionado en las primeras 15 plazas de la Página 1.`,
              `Payment confirmed! "${verifyRes.data.targetLabel}" is now positioned in the Top 15 slots on Page 1.`
            )
          );
          await loadBoostData();
        } else if (mpStatus === 'pending') {
          setSuccessMsg(
            tx(
              'Tu pago está siendo procesado por Mercado Pago. Apenas se acredite, tu posicionamiento se activará automáticamente.',
              'Your payment is being processed by Mercado Pago. As soon as it clears, your Top 15 placement activates automatically.'
            )
          );
        }
      } catch {
        // silencioso
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, isAuthenticated, authLoading]);

  const handleCheckout = async () => {
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await boostsApi.createCheckout({
        planId: selectedPlan,
        jobId: myContext?.mode === 'job' ? selectedJobId : undefined,
      });
      if (res.data?.init_point) {
        window.location.href = res.data.init_point;
        return;
      }
      throw new Error('No se recibió el enlace de pago de Mercado Pago.');
    } catch (err: any) {
      setError(err?.message || 'No se pudo iniciar el pago con Mercado Pago.');
    } finally {
      setSubmitting(false);
    }
  };

  const dirLabels: Record<
    BoostDirectoryType,
    { name: string; path: string; subtitle: string }
  > = {
    empleos: {
      name: tx('Convocatorias y Pruebas', 'Trials & Club Openings'),
      path: '/empleos',
      subtitle: tx('Para clubes, academias y reclutadores', 'For clubs, academies & scouts'),
    },
    jugadores: {
      name: tx('Jugadores Libres', 'Men’s Players Directory'),
      path: '/jugadores',
      subtitle: tx('Fútbol masculino', 'Men’s football'),
    },
    jugadoras: {
      name: tx('Jugadoras Libres', 'Women’s Players Directory'),
      path: '/jugadoras',
      subtitle: tx('Fútbol femenino', 'Women’s football'),
    },
    profesionales: {
      name: tx('Cuerpo Técnico y Staff', 'Coaching & Medical Staff'),
      path: '/profesionales',
      subtitle: tx('DT, PF, Nutrición, Kinesiología, Utilería', 'Coaches, Fitness, Medical, Kit'),
    },
  };

  const activeDirectory: BoostDirectoryType = myContext?.directoryType || 'jugadores';
  const activeSlotInfo = directories?.[activeDirectory];
  const activePlanObj = plans.find((p) => p.planId === selectedPlan) || plans[0];

  const selectedScoutJob =
    myContext?.mode === 'job'
      ? myContext.scoutJobs?.find((j) => j.id === selectedJobId) || null
      : null;

  const targetAlreadyFeatured =
    myContext?.mode === 'job'
      ? Boolean(selectedScoutJob?.isFeatured)
      : Boolean(myContext?.profile?.isFeatured);

  const canPurchase =
    isAuthenticated &&
    Boolean(myContext?.hasEligibleTarget) &&
    isCheckoutEnabled &&
    ((activeSlotInfo?.availableSlots || 0) > 0 || targetAlreadyFeatured);

  return (
    <main className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Encabezado */}
        <header className="space-y-3 border-b border-white/[0.08] pb-6">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#16211B] border border-[#22C55E]/40 text-[#22C55E] text-[11px] font-mono uppercase tracking-wider font-bold">
            <Star className="w-3.5 h-3.5 fill-[#22C55E]" />
            {tx('Posicionamiento en Primera Página · Top 15', 'First Page Positioning · Top 15')}
          </div>
          <h1 className="jl-display text-3xl sm:text-4xl font-bold tracking-[-0.02em]">
            {tx(
              'Posicioná tu ficha o convocatoria en las primeras 15 plazas',
              'Position your profile or trial in the first 15 slots'
            )}
          </h1>
          <p className="text-sm text-[#A0A8A3] max-w-3xl leading-relaxed">
            {tx(
              'Por defecto los listados muestran los últimos registros agregados. Con el posicionamiento destacado subís directamente a las primeras filas de la Página 1 con insignia oficial y activación instantánea al pagar con Mercado Pago (sin diseñar banners).',
              'By default directories sort by newest additions. With Featured Positioning you jump straight to the first rows of Page 1 with a Featured badge and instant activation upon Mercado Pago checkout.'
            )}
          </p>
        </header>

        {error && (
          <div className="p-4 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-[#16211B] border border-[#22C55E]/50 text-[#ECEAE4] text-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
              <span>{successMsg}</span>
            </div>
            <Link
              href={dirLabels[activeDirectory].path}
              className="px-3 py-1.5 bg-[#22C55E] text-[#0A0D0C] font-bold inline-flex items-center gap-1"
            >
              {tx('Ver en 1.ª página', 'View on Page 1')} <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        )}

        {/* Cupos en vivo de los 4 directorios (15 plazas por sección) */}
        <section aria-labelledby="slots-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              id="slots-heading"
              className="text-xs font-mono uppercase tracking-wider text-[#8A948E]"
            >
              {tx(
                'Disponibilidad en tiempo real (máximo 15 plazas por primera página)',
                'Live slot availability (strictly 15 Page-1 slots per directory)'
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DIRECTORY_ORDER.map((dirKey) => {
              const slot = directories?.[dirKey];
              const isMyDir = isAuthenticated && activeDirectory === dirKey;
              const avail = slot ? slot.availableSlots : 15;
              const max = slot ? slot.maxSlots : 15;

              return (
                <div
                  key={dirKey}
                  className={`p-4 border transition-colors ${
                    isMyDir
                      ? 'bg-[#16211B] border-[#22C55E]'
                      : 'bg-[#121715] border-white/[0.1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-[#ECEAE4]">
                      {dirLabels[dirKey].name}
                    </span>
                    {isMyDir && (
                      <span className="px-1.5 py-0.5 bg-[#22C55E] text-[#0A0D0C] font-mono text-[9px] uppercase font-bold">
                        {tx('Tu sección', 'Your section')}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#8A948E] mb-3">{dirLabels[dirKey].subtitle}</p>
                  <div className="flex items-baseline justify-between font-mono">
                    <span
                      className={`text-lg font-bold tabular-nums ${
                        avail > 0 ? 'text-[#22C55E]' : 'text-amber-300'
                      }`}
                    >
                      {avail}/{max}
                    </span>
                    <span className="text-[10px] uppercase text-[#A0A8A3]">
                      {avail > 0
                        ? tx('plazas libres', 'open slots')
                        : tx('cupo completo', 'full')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cuerpo principal: Vista previa + Checkout */}
        {loading || authLoading ? (
          <div className="p-10 bg-[#121715] border border-white/[0.1] text-center font-mono text-xs text-[#6D7671]">
            {tx('Cargando disponibilidad y perfil...', 'Loading slots and profile...')}
          </div>
        ) : !isAuthenticated ? (
          <div className="bg-[#121715] border border-white/[0.1] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <h2 className="jl-display text-xl font-bold">
                {tx(
                  'Iniciá sesión para destacar tu perfil o convocatoria',
                  'Sign in to boost your profile or trial listing'
                )}
              </h2>
              <p className="text-xs text-[#A0A8A3] max-w-xl">
                {tx(
                  'Disponible para futbolistas ($10.000 ARS / 30 días en /jugadores o /jugadoras), profesionales de cuerpo técnico (/profesionales) y clubes verificados (/empleos).',
                  'Available for players ($10,000 ARS / 30 days in /jugadores or /jugadoras), coaching staff (/profesionales), and verified clubs (/empleos).'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/login?redirect=/destacar"
                className="px-5 py-2.5 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
              >
                {tx('Iniciar sesión', 'Sign in')}
              </Link>
              <Link
                href="/registro"
                className="px-5 py-2.5 border border-white/[0.14] text-[#ECEAE4] text-xs font-semibold"
              >
                {tx('Crear cuenta gratis', 'Create free account')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Columna Izquierda (3 cols): Qué se va a destacar + Vista previa */}
            <div className="lg:col-span-3 space-y-5">
              <div className="bg-[#121715] border border-white/[0.1] p-6 space-y-4">
                <div className="text-[11px] font-mono uppercase text-[#8A948E]">
                  {myContext?.mode === 'job'
                    ? tx('1. Seleccioná la convocatoria a destacar', '1. Select trial listing to boost')
                    : tx('1. Vista previa de tu ficha en 1.ª página', '1. Preview of your Page-1 card')}
                </div>

                {myContext?.mode === 'job' ? (
                  !myContext.hasEligibleTarget ? (
                    <div className="p-5 bg-[#0A0D0C] border border-amber-500/30 space-y-3">
                      <p className="text-xs text-amber-200">
                        {tx(
                          'Todavía no tenés ninguna convocatoria activa publicada. Publicá tu búsqueda primero (es gratis) y luego posicionala en las primeras 15 plazas.',
                          'You do not have any active trial listings yet. Publish your trial first for free, then boost it to the Top 15.'
                        )}
                      </p>
                      <Link
                        href="/empleos/nueva"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
                      >
                        {tx('Publicar convocatoria gratis', 'Publish trial for free')}{' '}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <select
                        value={selectedJobId}
                        onChange={(e) => setSelectedJobId(e.target.value)}
                        className="form-control rounded-none bg-[#0A0D0C] border-white/[0.16] text-xs text-[#ECEAE4] w-full"
                      >
                        {myContext.scoutJobs?.map((j) => (
                          <option key={j.id} value={j.id}>
                            {j.title || j.positionSought} ({j.locationCity})
                            {j.isFeatured ? ' — ★ Ya destacada' : ''}
                          </option>
                        ))}
                      </select>

                      {selectedScoutJob && (
                        <div className="p-4 bg-[#0E1311] border-2 border-[#22C55E]/70 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#22C55E] text-[#0A0D0C] font-mono text-[10px] uppercase font-bold">
                              <Star className="w-3 h-3 fill-[#0A0D0C]" />
                              {tx('Destacado · 1.ª Página', 'Featured · Page 1')}
                            </span>
                            <span className="text-[11px] font-mono text-[#8A948E]">
                              {selectedScoutJob.locationCity}, {selectedScoutJob.locationCountry}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-[#ECEAE4]">
                            {selectedScoutJob.title || selectedScoutJob.positionSought}
                          </div>
                          <div className="text-xs text-[#22C55E] font-medium">
                            {myContext.organizationName} · {selectedScoutJob.positionSought}
                          </div>
                          {selectedScoutJob.isFeatured && selectedScoutJob.featuredUntil && (
                            <div className="text-[11px] font-mono text-[#A0A8A3] pt-1">
                              {tx('Actualmente destacada hasta:', 'Currently featured until:')}{' '}
                              {new Date(selectedScoutJob.featuredUntil).toLocaleDateString('es-AR')}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                ) : !myContext?.hasEligibleTarget || !myContext.profile ? (
                  <div className="p-5 bg-[#0A0D0C] border border-amber-500/30 space-y-3">
                    <p className="text-xs text-amber-200">
                      {tx(
                        'Antes de pagar para subir a la primera página, completá los datos básicos de tu ficha deportiva (posición, ciudad y búsqueda activa) así los clubes pueden evaluarte.',
                        'Before boosting to Page 1, complete your athletic profile (position, city, and active status) so clubs can evaluate you.'
                      )}
                    </p>
                    <Link
                      href={user?.role === 'staff' ? '/wizard/staff' : '/wizard/ficha-tecnica'}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold"
                    >
                      {tx('Completar mi ficha ahora', 'Complete my profile now')}{' '}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="p-5 bg-[#0E1311] border-2 border-[#22C55E]/70 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#22C55E] text-[#0A0D0C] font-mono text-[10px] uppercase font-bold">
                        <Star className="w-3 h-3 fill-[#0A0D0C]" />
                        {tx('Destacado · 1.ª Página', 'Featured · Page 1')}
                      </span>
                      <span className="text-[11px] font-mono text-[#22C55E]">
                        {dirLabels[activeDirectory].path}
                      </span>
                    </div>
                    <div>
                      <div className="text-base font-bold text-[#ECEAE4]">
                        {myContext.profile.fullName}
                      </div>
                      <div className="text-xs text-[#A0A8A3]">
                        {myContext.profile.primaryPosition} · {myContext.profile.city},{' '}
                        {myContext.profile.country}
                      </div>
                    </div>
                    {myContext.profile.isFeatured && myContext.profile.featuredUntil && (
                      <div className="p-2.5 bg-[#16211B] border border-[#22C55E]/30 text-[11px] font-mono text-[#22C55E]">
                        {tx('★ Ya estás en 1.ª página hasta el', '★ Currently on Page 1 until')}{' '}
                        {new Date(myContext.profile.featuredUntil).toLocaleDateString('es-AR')}.{' '}
                        {tx('Si contratás de nuevo, se suman los días.', 'Renewing extends your days.')}
                      </div>
                    )}
                  </div>
                )}

                <ul className="space-y-2 text-xs text-[#A0A8A3] pt-2">
                  <li className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                    {tx(
                      'Aparecés arriba de los perfiles gratuitos recién agregados en la Página 1.',
                      'Appear above newly registered free listings on Page 1.'
                    )}
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                    {tx(
                      'Cupo limitado a 15 plazas reales para garantizar que nunca salgas de la primera página.',
                      'Capped at 15 slots per section so you never drop off Page 1.'
                    )}
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                    {tx(
                      'Activación automática en el acto al confirmarse Mercado Pago.',
                      'Instant automatic activation once Mercado Pago confirms payment.'
                    )}
                  </li>
                </ul>
              </div>
            </div>

            {/* Columna Derecha (2 cols): Selección de Plan y Pago */}
            <div className="lg:col-span-2 bg-[#121715] border border-white/[0.1] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-[11px] font-mono uppercase text-[#8A948E]">
                  {tx('2. Elegí duración y aboná con Mercado Pago', '2. Select duration & checkout')}
                </div>

                <div className="space-y-3">
                  {plans.map((p) => {
                    const isSelected = p.planId === selectedPlan;
                    return (
                      <button
                        key={p.planId}
                        type="button"
                        onClick={() => setSelectedPlan(p.planId)}
                        className={`w-full p-4 border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#16211B] border-[#22C55E]'
                            : 'bg-[#0A0D0C] border-white/[0.12] hover:border-white/[0.28]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#ECEAE4]">{p.label}</span>
                          {p.badge && (
                            <span className="px-2 py-0.5 bg-[#22C55E] text-[#0A0D0C] font-mono text-[10px] uppercase font-bold">
                              {p.badge}
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 text-xl font-bold text-[#22C55E] tabular-nums">
                          ${p.amountArs.toLocaleString('es-AR')} ARS
                        </div>
                        <div className="text-[11px] text-[#8A948E] mt-0.5">
                          {tx('Pago único · Sin renovación automática', 'One-time payment · No auto-renewal')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/[0.08]">
                {activeSlotInfo && activeSlotInfo.availableSlots <= 0 && !targetAlreadyFeatured ? (
                  <div className="p-3 bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200">
                    {tx(
                      'Las 15 plazas de esta sección están ocupadas hoy.',
                      'All 15 slots in this section are currently occupied.'
                    )}
                    {activeSlotInfo.nextAvailableAt && (
                      <span className="block mt-1 font-mono text-[11px]">
                        {tx('Próxima plaza libre:', 'Next slot opens:')}{' '}
                        {new Date(activeSlotInfo.nextAvailableAt).toLocaleDateString('es-AR')}
                      </span>
                    )}
                  </div>
                ) : null}

                <button
                  type="button"
                  disabled={!canPurchase || submitting}
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-5 bg-[#22C55E] hover:bg-[#ECEAE4] disabled:opacity-40 disabled:cursor-not-allowed text-[#0A0D0C] font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  {submitting
                    ? tx('Redirigiendo a Mercado Pago...', 'Redirecting to Mercado Pago...')
                    : activePlanObj
                    ? tx(
                        `Pagar $${activePlanObj.amountArs.toLocaleString('es-AR')} ARS con Mercado Pago`,
                        `Pay $${activePlanObj.amountArs.toLocaleString('es-AR')} ARS with Mercado Pago`
                      )
                    : tx('Pagar con Mercado Pago', 'Pay with Mercado Pago')}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <p className="text-[11px] text-[#6D7671] text-center">
                  {tx(
                    'Procesado de forma segura por Mercado Pago (tarjetas, dinero en cuenta o transferencia).',
                    'Securely processed by Mercado Pago.'
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Historial del usuario */}
        {isAuthenticated && myOrders.length > 0 && (
          <section className="bg-[#121715] border border-white/[0.1] p-5 space-y-3">
            <h2 className="text-xs font-mono uppercase text-[#8A948E]">
              {tx('Mis contrataciones de posicionamiento', 'My positioning orders')}
            </h2>
            <div className="divide-y divide-white/[0.06] text-xs">
              {myOrders.map((o) => (
                <div
                  key={o.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-mono font-bold text-[#22C55E] mr-2">
                      {o.accessCode}
                    </span>
                    <span className="font-semibold text-[#ECEAE4]">{o.targetLabel}</span>
                    <span className="text-[#8A948E] ml-2">
                      ({o.durationDays}d · ${o.amountArs.toLocaleString('es-AR')} ARS)
                    </span>
                  </div>
                  <div className="font-mono text-[11px]">
                    {o.paymentStatus === 'approved' || o.paymentStatus === 'manual' ? (
                      <span className="text-[#22C55E]">
                        {tx('Activo hasta', 'Active until')}{' '}
                        {o.expiresAt
                          ? new Date(o.expiresAt).toLocaleDateString('es-AR')
                          : '---'}
                      </span>
                    ) : (
                      <span className="text-amber-300">
                        {tx('Pendiente de pago', 'Pending payment')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function DestacarPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center font-mono text-xs text-[#6D7671]">
          Cargando posicionamiento destacado...
        </div>
      }
    >
      <DestacarContent />
    </Suspense>
  );
}
