'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  adsApi,
  AdPlacementTier,
  AdPlanDurationId,
  AdTargetSection,
  DirectAdCampaignItem,
  SectionSlotAvailability,
} from '@/lib/api';
import { AdLivePreview } from '@/components/ads/AdLivePreview';
import {
  AlertTriangle,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  LayoutTemplate,
  Lock,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';

type PublicitarTab = 'contratar' | 'estadisticas' | 'panel';

const SECTION_LABELS: Record<AdTargetSection, string> = {
  empleos: 'Convocatorias y Pruebas',
  jugadores: 'Directorio de Futbolistas',
  profesionales: 'Cuerpo Técnico y Staff',
  articulos: 'Editorial y Guías',
  all: 'Las 4 Secciones Juntas',
};

const DEFAULT_FEED_ALL_PRICES: Record<AdPlanDurationId, number> = {
  '30d': 25000,
  '90d': 65000,
  '180d': 115000,
  '365d': 200000,
};

function resolvePlanPrice(
  plan:
    | {
        planId: AdPlanDurationId;
        pricesArs?: { feed_native?: number; feed_native_all?: number; banner_premium?: number };
      }
    | undefined,
  tier: AdPlacementTier,
  section: AdTargetSection
): number {
  if (!plan?.pricesArs) return 0;
  if (tier === 'banner_premium') return Number(plan.pricesArs.banner_premium || 0);
  if (section === 'all') {
    return Number(
      plan.pricesArs.feed_native_all ??
        DEFAULT_FEED_ALL_PRICES[plan.planId] ??
        plan.pricesArs.feed_native ??
        0
    );
  }
  return Number(plan.pricesArs.feed_native || 0);
}

function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudieron leer las dimensiones del archivo seleccionado.'));
    };
    img.src = url;
  });
}

function PublicitarSuiteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isLoading: authLoading, login, register } = useAuth();

  const urlTab = searchParams.get('tab');
  const urlTier = searchParams.get('tier');
  const urlSection = searchParams.get('section');
  const urlFrom = searchParams.get('from');
  const mpPaymentId = searchParams.get('payment_id') || searchParams.get('collection_id') || '';
  const mpCampaignId = searchParams.get('campaign_id') || '';
  const mpStatus = searchParams.get('mp_status') || '';

  const [activeTab, setActiveTab] = useState<PublicitarTab>(
    urlTab === 'estadisticas' || urlTab === 'panel' ? urlTab : 'contratar'
  );

  const [placementTier, setPlacementTier] = useState<AdPlacementTier>(
    urlTier === 'banner_premium' ? 'banner_premium' : 'feed_native'
  );
  const [targetSection, setTargetSection] = useState<AdTargetSection>(() => {
    if (
      urlSection === 'empleos' ||
      urlSection === 'jugadores' ||
      urlSection === 'profesionales' ||
      urlSection === 'articulos' ||
      urlSection === 'all'
    ) {
      return urlSection;
    }
    return 'empleos';
  });
  const [planId, setPlanId] = useState<AdPlanDurationId>('90d');

  // Datos de carga general (/ads/plans)
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [plansError, setPlansError] = useState<string | null>(null);
  const [plansData, setPlansData] = useState<{
    isCheckoutEnabled: boolean;
    plans: Array<{
      planId: AdPlanDurationId;
      durationDays: 30 | 90 | 180 | 365;
      label: string;
      discountBadge?: string;
      pricesArs: {
        feed_native: number;
        feed_native_all: number;
        banner_premium: number;
      };
    }>;
    sections: Record<
      AdTargetSection,
      { id: AdTargetSection; label: string; shortLabel: string; audienceHint: string }
    >;
    placements: {
      banner_premium: {
        id: 'banner_premium';
        title: string;
        description: string;
        maxSlots: number;
        occupiedSlots: number;
        availableSlots: number;
        nextAvailableAt: string | null;
      };
      feed_native: {
        id: 'feed_native';
        title: string;
        description: string;
        maxSlots: number;
        occupiedSlots: number;
        availableSlots: number;
        nextAvailableAt: string | null;
        bySection?: Record<AdTargetSection, SectionSlotAvailability>;
      };
    };
    audienceStats: {
      totalUsers?: number;
      totalPlayers: number;
      totalClubsAndScouts: number;
      activeOpportunities: number;
      totalApplications?: number;
      totalProfileViews: number;
      totalAdImpressions?: number;
      activeSponsorCampaigns?: number;
    };
    ga4Stats?: {
      propertyId: string;
      periodLabel: string;
      activeUsers30d: number;
      sessions30d: number;
      pageViews30d: number;
      sectionViews30d: {
        empleos: number;
        jugadores: number;
        profesionales: number;
        articulos: number;
      };
      dailySeries14d?: Array<{
        date: string;
        label: string;
        activeUsers: number;
        pageViews: number;
      }>;
      updatedAt: string;
    } | null;
  } | null>(null);

  // Estado de Simulador en Pestaña 1
  const [brandName, setBrandName] = useState('');
  const [simTitle, setSimTitle] = useState('');
  const [simDesc, setSimDesc] = useState('');
  const [simCta, setSimCta] = useState('Conocer propuesta');
  const [simDesktopPreview, setSimDesktopPreview] = useState<string | null>(null);
  const [simMobilePreview, setSimMobilePreview] = useState<string | null>(null);

  // Registro / Login embebido para anunciantes
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authOrgName, setAuthOrgName] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Checkout
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Pestaña 3: Mi Panel Publicitario
  const [myCampaigns, setMyCampaigns] = useState<DirectAdCampaignItem[]>([]);
  const [mySummary, setMySummary] = useState({
    totalImpressions: 0,
    totalClicks: 0,
    ctr: 0,
    activeCount: 0,
    totalCampaigns: 0,
  });
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [loadingMyPanel, setLoadingMyPanel] = useState(false);
  const [panelError, setPanelError] = useState<string | null>(null);
  const [panelSuccess, setPanelSuccess] = useState<string | null>(null);

  // Editor en Pestaña 3
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCta, setEditCta] = useState('Conocer más');
  const [editUrl, setEditUrl] = useState('');
  const [editDesktopFile, setEditDesktopFile] = useState<File | null>(null);
  const [editMobileFile, setEditMobileFile] = useState<File | null>(null);
  const [editDesktopPreview, setEditDesktopPreview] = useState<string | null>(null);
  const [editMobilePreview, setEditMobilePreview] = useState<string | null>(null);
  const [savingCreative, setSavingCreative] = useState(false);

  // Sincronizar query params al cambiar desde afuera
  useEffect(() => {
    if (urlTab === 'contratar' || urlTab === 'estadisticas' || urlTab === 'panel') {
      setActiveTab(urlTab);
    }
    if (urlTier === 'banner_premium' || urlTier === 'feed_native') {
      setPlacementTier(urlTier);
    }
    if (
      urlSection === 'empleos' ||
      urlSection === 'jugadores' ||
      urlSection === 'profesionales' ||
      urlSection === 'articulos' ||
      urlSection === 'all'
    ) {
      setTargetSection(urlSection);
    }
  }, [urlTab, urlTier, urlSection]);

  useEffect(() => {
    if (user?.organization_name && !brandName) {
      setBrandName(user.organization_name);
    } else if (user?.first_name && !brandName) {
      setBrandName(`${user.first_name} ${user.last_name || ''}`.trim());
    }
  }, [user, brandName]);

  useEffect(() => {
    adsApi
      .getPlans()
      .then((res) => {
        if (res.data) setPlansData(res.data);
      })
      .catch((err) => setPlansError(err?.message || 'No se pudieron cargar las tarifas.'))
      .finally(() => setLoadingPlans(false));
  }, []);

  const loadMyCampaigns = async (verifyPayment?: string, verifyId?: string) => {
    if (!isAuthenticated) return;
    setLoadingMyPanel(true);
    setPanelError(null);
    try {
      const res = await adsApi.getMyCampaigns({
        paymentId: verifyPayment || undefined,
        campaignId: verifyId || undefined,
      });
      if (res.data) {
        setMyCampaigns(res.data.campaigns);
        setMySummary(res.data.summary);
        const target =
          (verifyId && res.data.campaigns.find((c) => c.id === verifyId)) ||
          res.data.campaigns.find((c) => c.id === selectedCampaignId) ||
          res.data.campaigns[0] ||
          null;
        if (target) {
          selectCampaignForEdit(target);
        }
      }
    } catch (err: any) {
      setPanelError(err?.message || 'Error cargando tus campañas.');
    } finally {
      setLoadingMyPanel(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && (activeTab === 'panel' || mpPaymentId || mpCampaignId)) {
      loadMyCampaigns(mpPaymentId, mpCampaignId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, activeTab, mpPaymentId, mpCampaignId]);

  const selectCampaignForEdit = (c: DirectAdCampaignItem) => {
    setSelectedCampaignId(c.id);
    setEditTitle(c.adTitle || c.advertiserName || '');
    setEditDesc(c.adDescription || '');
    setEditCta(c.adCtaLabel || 'Conocer más');
    setEditUrl(c.adTargetUrl || '');
    setEditDesktopFile(null);
    setEditMobileFile(null);
    setEditDesktopPreview(c.adImageDesktopUrl);
    setEditMobilePreview(c.adImageMobileUrl);
  };

  const selectedCampaign = useMemo(
    () => myCampaigns.find((c) => c.id === selectedCampaignId) || null,
    [myCampaigns, selectedCampaignId]
  );

  const selectedPlan = plansData?.plans.find((p) => p.planId === planId);
  const selectedPrice = useMemo(
    () => resolvePlanPrice(selectedPlan, placementTier, targetSection),
    [selectedPlan, placementTier, targetSection]
  );

  const switchTab = (tab: PublicitarTab) => {
    setActiveTab(tab);
    const qs = new URLSearchParams(searchParams.toString());
    qs.set('tab', tab);
    router.replace(`/publicitar?${qs.toString()}`, { scroll: false });
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      if (authMode === 'register') {
        const org = authOrgName.trim() || brandName.trim();
        await register({
          role: 'advertiser',
          email: authEmail.trim(),
          password: authPassword,
          organizationName: org,
        });
        if (org && !brandName) setBrandName(org);
      } else {
        await login(authEmail.trim(), authPassword);
      }
    } catch (err: any) {
      setAuthError(err?.message || 'No se pudo autenticar la cuenta.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    setCheckoutSubmitting(true);
    try {
      const res = await adsApi.createCheckout({
        advertiserName: brandName.trim(),
        placementTier,
        targetSection: placementTier === 'banner_premium' ? 'all' : targetSection,
        planId,
      });
      if (res.data?.init_point) {
        window.location.href = res.data.init_point;
      } else {
        setCheckoutError('Mercado Pago no devolvió la URL de pago.');
      }
    } catch (err: any) {
      setCheckoutError(err?.message || 'No se pudo iniciar el pago con Mercado Pago.');
    } finally {
      setCheckoutSubmitting(false);
    }
  };

  const handleSaveCreative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign) return;
    setPanelError(null);
    setPanelSuccess(null);
    setSavingCreative(true);

    try {
      if (editDesktopFile) {
        const dims = await readImageDimensions(editDesktopFile);
        if (selectedCampaign.placementTier === 'banner_premium') {
          const ok =
            (Math.abs(dims.width - 728) <= 2 && Math.abs(dims.height - 90) <= 2) ||
            (Math.abs(dims.width - 1456) <= 2 && Math.abs(dims.height - 180) <= 2);
          if (!ok) {
            throw new Error(
              `La imagen Desktop debe medir exactamente 728 x 90 px (o 1456 x 180 px). Tu archivo mide ${dims.width} x ${dims.height} px.`
            );
          }
        } else {
          const ok =
            (Math.abs(dims.width - 300) <= 2 && Math.abs(dims.height - 250) <= 2) ||
            (Math.abs(dims.width - 600) <= 2 && Math.abs(dims.height - 500) <= 2);
          if (!ok) {
            throw new Error(
              `La imagen debe medir exactamente 300 x 250 px (o 600 x 500 px). Tu archivo mide ${dims.width} x ${dims.height} px.`
            );
          }
        }
      }

      if (editMobileFile && selectedCampaign.placementTier === 'banner_premium') {
        const dims = await readImageDimensions(editMobileFile);
        const ok =
          (Math.abs(dims.width - 320) <= 2 && Math.abs(dims.height - 100) <= 2) ||
          (Math.abs(dims.width - 640) <= 2 && Math.abs(dims.height - 200) <= 2);
        if (!ok) {
          throw new Error(
            `La imagen Mobile debe medir exactamente 320 x 100 px (o 640 x 200 px). Tu archivo mide ${dims.width} x ${dims.height} px.`
          );
        }
      }

      const fd = new FormData();
      fd.append('adTitle', editTitle.trim());
      fd.append('adDescription', editDesc.trim());
      fd.append('adCtaLabel', editCta.trim());
      fd.append('adTargetUrl', editUrl.trim());
      if (editDesktopFile) fd.append('imageDesktop', editDesktopFile);
      if (editMobileFile) fd.append('imageMobile', editMobileFile);

      const res = await adsApi.uploadMyCreative(selectedCampaign.id, fd);
      if (res.data) {
        setPanelSuccess(
          'Anuncio enviado a revisión manual. Apenas el administrador lo apruebe comenzarán a correr tus días contratados.'
        );
        await loadMyCampaigns();
      }
    } catch (err: any) {
      setPanelError(err?.message || 'Error subiendo la creatividad.');
    } finally {
      setSavingCreative(false);
    }
  };

  const contextualBannerMessage = useMemo(() => {
    if (urlTier === 'banner_premium') {
      const originLabel =
        urlFrom && SECTION_LABELS[urlFrom as AdTargetSection] && urlFrom !== 'all'
          ? ` desde ${SECTION_LABELS[urlFrom as AdTargetSection]}`
          : '';
      return `Elegiste la Cartelera Principal + Pie${originLabel}. Ya dejamos seleccionadas las opciones correspondientes abajo.`;
    }
    if (urlTier === 'feed_native' && urlSection && SECTION_LABELS[urlSection as AdTargetSection]) {
      return `Elegiste el espacio nativo dentro de ${SECTION_LABELS[urlSection as AdTargetSection]}. Podés simular tu anuncio y contratarlo directo abajo.`;
    }
    return null;
  }, [urlTier, urlSection, urlFrom]);

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Cabecera Principal */}
        <header className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#22C55E]">
                <Megaphone className="w-4 h-4" />
                <span>Publicidad Directa · Jugador Libre</span>
              </div>
              <h1 className="jl-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#ECEAE4]">
                Mostrá tu marca donde deciden jugadores y clubes
              </h1>
              <p className="text-sm text-[#A0A8A3] leading-relaxed">
                Contratá espacios fijos por 30, 90, 180 o 365 días mediante pago único con Mercado Pago.
                Simulá tu diseño antes de abonar y seguí cada impresión y clic desde tu propio panel.
              </p>
            </div>

            {isAuthenticated && (
              <div className="px-4 py-2.5 bg-[#121715] border border-white/[0.12] text-xs">
                <span className="text-[#8A948E] block">Sesión de anunciante activa</span>
                <strong className="text-[#ECEAE4] font-semibold">{user?.email}</strong>
              </div>
            )}
          </div>

          {/* Barra de 3 Pestañas bien separadas */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border border-white/[0.12] bg-[#121715]">
            <button
              type="button"
              onClick={() => switchTab('contratar')}
              className={`p-4 text-left border-b sm:border-b-0 sm:border-r border-white/[0.1] transition-colors cursor-pointer flex items-center gap-3 ${
                activeTab === 'contratar'
                  ? 'bg-[#17231D] border-l-4 border-l-[#22C55E] text-[#ECEAE4]'
                  : 'text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
              }`}
            >
              <LayoutTemplate className={`w-5 h-5 shrink-0 ${activeTab === 'contratar' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
              <div>
                <div className="text-sm font-bold">Contratar y Simular</div>
                <div className="text-[11px] text-[#8A948E]">Elegí sección, probá tu banner y aboná</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => switchTab('estadisticas')}
              className={`p-4 text-left border-b sm:border-b-0 sm:border-r border-white/[0.1] transition-colors cursor-pointer flex items-center gap-3 ${
                activeTab === 'estadisticas'
                  ? 'bg-[#17231D] border-l-4 border-l-[#22C55E] text-[#ECEAE4]'
                  : 'text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
              }`}
            >
              <BarChart3 className={`w-5 h-5 shrink-0 ${activeTab === 'estadisticas' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
              <div>
                <div className="text-sm font-bold">Estadísticas y Alcance</div>
                <div className="text-[11px] text-[#8A948E]">Tráfico real, audiencia y medidas</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => switchTab('panel')}
              className={`p-4 text-left transition-colors cursor-pointer flex items-center gap-3 ${
                activeTab === 'panel'
                  ? 'bg-[#17231D] border-l-4 border-l-[#22C55E] text-[#ECEAE4]'
                  : 'text-[#A0A8A3] hover:bg-[#161D1A] hover:text-[#ECEAE4]'
              }`}
            >
              <Sparkles className={`w-5 h-5 shrink-0 ${activeTab === 'panel' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
              <div>
                <div className="text-sm font-bold">Mi Panel Publicitario</div>
                <div className="text-[11px] text-[#8A948E]">Subir creatividad y medir mis clics</div>
              </div>
            </button>
          </div>
        </header>

        {plansError && (
          <div className="p-4 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs">
            {plansError}
          </div>
        )}

        {/* =================================================================
            PESTAÑA 1: CONTRATAR ESPACIO + SIMULADOR EN VIVO + REGISTRO
           ================================================================= */}
        {activeTab === 'contratar' && (
          <div className="space-y-6">
            {contextualBannerMessage && (
              <div className="p-4 bg-[#15221B] border border-[#22C55E]/50 text-xs text-[#ECEAE4] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                <span>{contextualBannerMessage}</span>
              </div>
            )}

            {loadingPlans ? (
              <div className="py-16 text-center text-xs text-[#8A948E]">
                Cargando espacios y tarifas actualizadas...
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Columna Izquierda (8 cols): Configuración + Simulador en Vivo */}
                <div className="lg:col-span-8 space-y-8">
                  {/* 1. Ubicación visual */}
                  <section className="space-y-3">
                    <h2 className="text-sm font-bold text-[#ECEAE4]">
                      1. Seleccioná el formato dentro del sitio
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Pack B: Listados cada 6 */}
                      <button
                        type="button"
                        onClick={() => setPlacementTier('feed_native')}
                        className={`p-5 border text-left transition-colors cursor-pointer space-y-4 ${
                          placementTier === 'feed_native'
                            ? 'border-[#22C55E] bg-[#16201B]'
                            : 'border-white/[0.1] bg-[#121715] hover:bg-[#161D1A]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          {/* Miniatura gráfica */}
                          <div className="w-20 h-14 p-1.5 bg-[#0A0D0C] border border-white/[0.12] grid grid-cols-2 gap-1 shrink-0">
                            <div className="bg-white/[0.08]" />
                            <div className="bg-white/[0.08]" />
                            <div className="col-span-2 bg-[#22C55E]" />
                          </div>
                          <span className="px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.12] text-[11px] font-mono text-[#22C55E]">
                            300 × 250 px
                          </span>
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#ECEAE4]">
                            Tarjetas Nativas cada 6 resultados
                          </h3>
                          <p className="text-xs text-[#A0A8A3] mt-1 leading-relaxed">
                            Integrado en medio del listado de Convocatorias, Jugadores, Cuerpo Técnico o Editorial.
                          </p>
                        </div>
                        <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs">
                          <span className="text-[#8A948E]">Desde $15.000 ARS (1 sección)</span>
                          <span className="font-semibold text-[#22C55E]">Elegir sección</span>
                        </div>
                      </button>

                      {/* Pack A: Cartelera Arriba + Pie */}
                      <button
                        type="button"
                        onClick={() => setPlacementTier('banner_premium')}
                        className={`p-5 border text-left transition-colors cursor-pointer space-y-4 ${
                          placementTier === 'banner_premium'
                            ? 'border-[#22C55E] bg-[#16201B]'
                            : 'border-white/[0.1] bg-[#121715] hover:bg-[#161D1A]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          {/* Miniatura gráfica */}
                          <div className="w-20 h-14 p-1.5 bg-[#0A0D0C] border border-white/[0.12] flex flex-col justify-between shrink-0">
                            <div className="h-2.5 bg-[#22C55E]" />
                            <div className="h-3 bg-white/[0.08]" />
                            <div className="h-2 bg-[#22C55E]/85" />
                          </div>
                          <span className="px-2 py-0.5 bg-[#0A0D0C] border border-white/[0.12] text-[11px] font-mono text-[#22C55E]">
                            728×90 + 320×100
                          </span>
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#ECEAE4]">
                            Cartelera Principal (Arriba + Pie juntos)
                          </h3>
                          <p className="text-xs text-[#A0A8A3] mt-1 leading-relaxed">
                            Máxima jerarquía visual: aparece simultáneamente arriba de todo y al pie en toda la plataforma.
                          </p>
                        </div>
                        <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs">
                          <span className="text-[#8A948E]">Desde $35.000 ARS</span>
                          <span className="font-mono text-[#22C55E]">Disponible</span>
                        </div>
                      </button>
                    </div>
                  </section>

                  {/* 2. Selector de Sección (solo cuando elige Pack B) */}
                  {placementTier === 'feed_native' && (
                    <section className="space-y-3 bg-[#121715] border border-white/[0.1] p-5">
                      <div>
                        <h2 className="text-sm font-bold text-[#ECEAE4]">
                          2. ¿En qué sección querés aparecer?
                        </h2>
                        <p className="text-xs text-[#8A948E] mt-0.5">
                          Contratá una sección puntual o llevate las 4 secciones juntas con tarifa bonificada.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(['empleos', 'jugadores', 'profesionales', 'articulos', 'all'] as AdTargetSection[]).map(
                          (sec) => {
                            const secMeta = plansData?.sections?.[sec];
                            const secSlot = plansData?.placements.feed_native.bySection?.[sec];
                            const isSelected = targetSection === sec;
                            return (
                              <button
                                type="button"
                                key={sec}
                                onClick={() => setTargetSection(sec)}
                                className={`p-3.5 border text-left cursor-pointer transition-colors ${
                                  sec === 'all' ? 'sm:col-span-2' : ''
                                } ${
                                  isSelected
                                    ? 'border-[#22C55E] bg-[#17241D]'
                                    : 'border-white/[0.09] bg-[#0E1311] hover:bg-[#151C19]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#ECEAE4]">
                                    {secMeta?.label || SECTION_LABELS[sec]}
                                  </span>
                                  {secSlot && (
                                    <span className="text-[11px] font-mono text-[#22C55E]">
                                      {secSlot.occupiedSlots > 0
                                        ? `${secSlot.occupiedSlots} activos`
                                        : 'Disponible'}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#8A948E] mt-1">{secMeta?.audienceHint}</p>
                              </button>
                            );
                          }
                        )}
                      </div>
                    </section>
                  )}

                  {/* 3. Duración */}
                  <section className="space-y-3">
                    <h2 className="text-sm font-bold text-[#ECEAE4]">
                      {placementTier === 'feed_native' ? '3.' : '2.'} Elegí el plazo de publicación (pago único)
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {plansData?.plans.map((p) => {
                        const active = planId === p.planId;
                        const price = resolvePlanPrice(p, placementTier, targetSection);
                        return (
                          <button
                            type="button"
                            key={p.planId}
                            onClick={() => setPlanId(p.planId)}
                            className={`p-4 border text-left cursor-pointer transition-colors ${
                              active
                                ? 'border-[#22C55E] bg-[#16201B]'
                                : 'border-white/[0.1] bg-[#121715] hover:bg-[#161D1A]'
                            }`}
                          >
                            <div className="text-xs font-bold text-[#ECEAE4]">{p.label}</div>
                            <div className="h-4 mt-0.5">
                              {p.discountBadge && (
                                <span className="text-[10px] font-bold text-[#22C55E]">
                                  {p.discountBadge}
                                </span>
                              )}
                            </div>
                            <div className="text-lg font-bold text-[#ECEAE4] mt-1.5 tabular-nums">
                              ${Number(price || 0).toLocaleString('es-AR')}
                            </div>
                            <div className="text-[10px] text-[#8A948E]">ARS final</div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* 4. Simulador interactivo antes de pagar */}
                  <section className="space-y-4 bg-[#121715] border border-white/[0.1] p-5">
                    <div>
                      <h2 className="text-sm font-bold text-[#ECEAE4]">
                        Probá cómo se verá tu publicidad antes de contratar
                      </h2>
                      <p className="text-xs text-[#8A948E] mt-0.5">
                        Cargá un boceto opcional desde tu dispositivo para ver tu anuncio real en computadora y celular.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={simTitle}
                        onChange={(e) => setSimTitle(e.target.value)}
                        placeholder="Título de prueba (ej: Botines Profesionales 20% OFF)"
                        className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
                      />
                      <input
                        type="text"
                        value={simCta}
                        onChange={(e) => setSimCta(e.target.value)}
                        placeholder="Texto del botón (ej: Ver tienda)"
                        className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
                      />
                      <input
                        type="text"
                        value={simDesc}
                        onChange={(e) => setSimDesc(e.target.value)}
                        placeholder="Descripción corta de prueba..."
                        className="sm:col-span-2 form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-xs text-[#ECEAE4]"
                      />
                      <div>
                        <label className="block text-[11px] text-[#A0A8A3] mb-1">
                          {placementTier === 'banner_premium'
                            ? 'Probar imagen Desktop (728×90)'
                            : 'Probar imagen (300×250)'}
                        </label>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            setSimDesktopPreview(f ? URL.createObjectURL(f) : null);
                          }}
                          className="block w-full text-xs text-[#A0A8A3] file:mr-2 file:py-1.5 file:px-2.5 file:border-0 file:text-xs file:font-semibold file:bg-[#22C55E] file:text-[#0A0D0C] bg-[#0A0D0C] border border-white/[0.12] p-1"
                        />
                      </div>
                      {placementTier === 'banner_premium' && (
                        <div>
                          <label className="block text-[11px] text-[#A0A8A3] mb-1">
                            Probar imagen Móvil (320×100)
                          </label>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              setSimMobilePreview(f ? URL.createObjectURL(f) : null);
                            }}
                            className="block w-full text-xs text-[#A0A8A3] file:mr-2 file:py-1.5 file:px-2.5 file:border-0 file:text-xs file:font-semibold file:bg-[#22C55E] file:text-[#0A0D0C] bg-[#0A0D0C] border border-white/[0.12] p-1"
                          />
                        </div>
                      )}
                    </div>

                    <AdLivePreview
                      placementTier={placementTier}
                      targetSection={placementTier === 'banner_premium' ? 'all' : targetSection}
                      advertiserName={brandName || authOrgName}
                      adTitle={simTitle}
                      adDescription={simDesc}
                      adCtaLabel={simCta}
                      desktopImageUrl={simDesktopPreview}
                      mobileImageUrl={simMobilePreview}
                    />
                  </section>
                </div>

                {/* Columna Derecha (4 cols): Registro Obligatorio + Resumen Mercado Pago */}
                <div className="lg:col-span-4 bg-gradient-to-b from-[#0D1A26] via-[#0F1821] to-[#0C131A] border border-[#009EE3]/55 p-6 space-y-5 sticky top-6 shadow-[0_0_30px_rgba(0,158,227,0.12)]">
                  <div className="border-b border-[#009EE3]/25 pb-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#38BDF8]">Resumen de tu espacio</span>
                      <span className="px-2 py-0.5 bg-[#009EE3]/20 border border-[#009EE3]/50 text-[#38BDF8] text-[10px] font-bold tracking-wide">
                        Mercado Pago
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white">
                      {placementTier === 'banner_premium'
                        ? 'Cartelera Principal + Pie'
                        : `Tarjetas cada 6 · ${SECTION_LABELS[targetSection]}`}
                    </h3>
                    <p className="text-xs text-[#94B8CE]">
                      Duración: {selectedPlan?.label} · Pago único
                    </p>
                    <div className="pt-2 text-3xl font-bold text-white tabular-nums">
                      ${Number(selectedPrice || 0).toLocaleString('es-AR')}{' '}
                      <span className="text-xs font-normal text-[#7DD3FC]">ARS</span>
                    </div>
                  </div>

                  {!authLoading && !isAuthenticated ? (
                    <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-white">
                        <Lock className="w-3.5 h-3.5 text-[#009EE3]" />
                        <span>Cuenta de anunciante requerida</span>
                      </div>
                      <p className="text-xs text-[#94B8CE] leading-relaxed">
                        Registrate o iniciá sesión para asociar tu compra, subir tus diseños y ver tus métricas en cualquier momento.
                      </p>

                      <div className="grid grid-cols-2 border border-[#009EE3]/35 bg-[#081018]">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('register');
                            setAuthError(null);
                          }}
                          className={`py-2 text-xs font-bold cursor-pointer transition-colors ${
                            authMode === 'register'
                              ? 'bg-[#009EE3] text-white'
                              : 'text-[#94B8CE] hover:text-white'
                          }`}
                        >
                          Crear cuenta
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('login');
                            setAuthError(null);
                          }}
                          className={`py-2 text-xs font-bold cursor-pointer transition-colors ${
                            authMode === 'login'
                              ? 'bg-[#009EE3] text-white'
                              : 'text-[#94B8CE] hover:text-white'
                          }`}
                        >
                          Ya tengo cuenta
                        </button>
                      </div>

                      {authError && (
                        <div className="p-2.5 bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs">
                          {authError}
                        </div>
                      )}

                      {authMode === 'register' && (
                        <div>
                          <label className="block text-xs text-[#A0A8A3] mb-1">
                            Nombre de tu marca o empresa *
                          </label>
                          <input
                            type="text"
                            required
                            minLength={2}
                            value={authOrgName}
                            onChange={(e) => setAuthOrgName(e.target.value)}
                            placeholder="Ej: Botines Sur"
                            className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-sm text-[#ECEAE4]"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs text-[#A0A8A3] mb-1">Correo electrónico *</label>
                        <input
                          type="email"
                          required
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="marketing@tumarca.com"
                          className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-sm text-[#ECEAE4]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#A0A8A3] mb-1">
                          Contraseña {authMode === 'register' ? '(mín. 8, 1 mayúscula y 1 número)' : ''} *
                        </label>
                        <input
                          type="password"
                          required
                          minLength={authMode === 'register' ? 8 : 1}
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-sm text-[#ECEAE4]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="w-full py-3 bg-[#009EE3] hover:bg-[#00B1EA] text-white font-bold text-xs transition-colors cursor-pointer"
                      >
                        {authSubmitting
                          ? 'Procesando...'
                          : authMode === 'register'
                          ? 'Crear cuenta y habilitar pago'
                          : 'Iniciar sesión para continuar'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleCheckout} className="space-y-4">
                      {checkoutError && (
                        <div className="p-3 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs">
                          {checkoutError}
                        </div>
                      )}

                      <div>
                        <label className="block text-xs text-[#94B8CE] mb-1">
                          Nombre comercial a mostrar *
                        </label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          maxLength={120}
                          value={brandName}
                          onChange={(e) => setBrandName(e.target.value)}
                          placeholder="Ej: Botines Sur Oficial"
                          className="form-control rounded-none bg-[#081018] border-[#009EE3]/35 focus:border-[#009EE3] text-sm text-white"
                        />
                      </div>

                      <div className="space-y-1.5 text-xs text-[#B8D4E6]">
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                          <span>Tus días corren recién desde que se aprueba el banner</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                          <span>Estadísticas de impresiones y clics en vivo</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#009EE3] shrink-0" />
                          <span className="text-white font-medium">Cobro seguro procesado por Mercado Pago</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={checkoutSubmitting || !plansData?.isCheckoutEnabled}
                        className="w-full py-3.5 px-4 bg-[#009EE3] hover:bg-[#00B1EA] text-white font-bold text-sm transition-colors disabled:opacity-50 cursor-pointer shadow-[0_0_20px_rgba(0,158,227,0.3)]"
                      >
                        {!plansData?.isCheckoutEnabled
                          ? 'Checkout en mantenimiento'
                          : checkoutSubmitting
                          ? 'Redirigiendo a Mercado Pago...'
                          : 'Pagar con Mercado Pago'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =================================================================
            PESTAÑA 2: PANEL DE ESTADÍSTICAS REALES Y ESPECIFICACIONES
           ================================================================= */}
        {activeTab === 'estadisticas' && (
          <div className="space-y-8">
            {/* Tráfico verificado por Google Analytics (GA4) arriba de todo */}
            {plansData?.ga4Stats && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-[#ECEAE4]">
                      Tráfico web verificado por Google Analytics
                    </h2>
                    <p className="text-xs text-[#8A948E]">
                      Medición oficial de {plansData.ga4Stats.periodLabel.toLowerCase()} en jugadorlibre.com
                    </p>
                  </div>
                  <span className="px-2.5 py-1 bg-[#15221B] border border-[#22C55E]/40 text-[#22C55E] text-[11px] font-mono">
                    GA4 · {plansData.ga4Stats.periodLabel}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#22C55E]/30 bg-[#121715] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
                  <div className="p-6 space-y-1">
                    <span className="text-xs text-[#8A948E] block">Usuarios únicos (30 días)</span>
                    <span className="jl-display text-3xl font-bold tabular-nums text-[#22C55E]">
                      {plansData.ga4Stats.activeUsers30d.toLocaleString('es-AR')}
                    </span>
                  </div>
                  <div className="p-6 space-y-1">
                    <span className="text-xs text-[#8A948E] block">Sesiones totales (30 días)</span>
                    <span className="jl-display text-3xl font-bold tabular-nums text-[#ECEAE4]">
                      {plansData.ga4Stats.sessions30d.toLocaleString('es-AR')}
                    </span>
                  </div>
                  <div className="p-6 space-y-1">
                    <span className="text-xs text-[#8A948E] block">Páginas vistas (30 días)</span>
                    <span className="jl-display text-3xl font-bold tabular-nums text-[#ECEAE4]">
                      {plansData.ga4Stats.pageViews30d.toLocaleString('es-AR')}
                    </span>
                  </div>
                </div>

                {/* Gráficos visuales de tráfico GA4 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Gráfico 1: Evolución diaria últimos 14 días */}
                  {plansData.ga4Stats.dailySeries14d && plansData.ga4Stats.dailySeries14d.length > 0 && (
                    <div className="bg-[#121715] border border-white/[0.1] p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-[#ECEAE4]">
                            Evolución diaria (últimos 14 días)
                          </h3>
                          <p className="text-[11px] text-[#8A948E]">
                            Páginas vistas y usuarios por día en el sitio
                          </p>
                        </div>
                        <span className="text-[11px] font-mono text-[#22C55E]">GA4 Live</span>
                      </div>

                      {(() => {
                        const series = plansData.ga4Stats!.dailySeries14d!;
                        const maxViews = Math.max(1, ...series.map((d) => d.pageViews));
                        return (
                          <div className="space-y-2">
                            <div className="h-44 flex items-end gap-1.5 pt-4 border-b border-white/[0.1] pb-1">
                              {series.map((pt) => {
                                const heightPct = Math.max(6, Math.round((pt.pageViews / maxViews) * 100));
                                return (
                                  <div
                                    key={pt.date}
                                    title={`${pt.label}: ${pt.pageViews} vistas · ${pt.activeUsers} usuarios`}
                                    className="flex-1 h-full flex flex-col justify-end items-center group"
                                  >
                                    <span className="text-[9px] font-mono text-[#22C55E] opacity-0 group-hover:opacity-100 transition-opacity mb-1 tabular-nums">
                                      {pt.pageViews}
                                    </span>
                                    <div
                                      style={{ height: `${heightPct}%` }}
                                      className="w-full bg-[#22C55E]/75 group-hover:bg-[#22C55E] transition-colors"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-mono text-[#6D7671]">
                              <span>{series[0]?.label}</span>
                              <span>{series[Math.floor(series.length / 2)]?.label}</span>
                              <span>{series[series.length - 1]?.label}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Gráfico 2: Distribución de vistas por sección */}
                  <div className="bg-[#121715] border border-white/[0.1] p-5 space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#ECEAE4]">
                        Distribución de vistas por sección (30d)
                      </h3>
                      <p className="text-[11px] text-[#8A948E]">
                        Comparativa real para elegir dónde concentrar tu pauta
                      </p>
                    </div>

                    {(() => {
                      const sv = plansData.ga4Stats!.sectionViews30d;
                      const rows = [
                        { id: 'empleos', label: 'Convocatorias y Pruebas', value: sv.empleos },
                        { id: 'jugadores', label: 'Directorio de Futbolistas', value: sv.jugadores },
                        { id: 'articulos', label: 'Editorial y Guías', value: sv.articulos },
                        { id: 'profesionales', label: 'Cuerpo Técnico y Staff', value: sv.profesionales },
                      ];
                      const maxSec = Math.max(1, ...rows.map((r) => r.value));
                      const totalSec = Math.max(
                        1,
                        rows.reduce((sum, r) => sum + r.value, 0)
                      );
                      return (
                        <div className="space-y-3 pt-1">
                          {rows.map((r) => {
                            const widthPct = Math.max(4, Math.round((r.value / maxSec) * 100));
                            const sharePct = Math.round((r.value / totalSec) * 100);
                            return (
                              <div key={r.id} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-[#ECEAE4] font-medium">{r.label}</span>
                                  <span className="font-mono text-[#22C55E] tabular-nums">
                                    {r.value.toLocaleString('es-AR')} ({sharePct}%)
                                  </span>
                                </div>
                                <div className="h-2.5 w-full bg-[#0A0D0C] border border-white/[0.08]">
                                  <div
                                    style={{ width: `${widthPct}%` }}
                                    className="h-full bg-[#22C55E]"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </section>
            )}

            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#ECEAE4]">
                  Base activa en Jugador Libre
                </h2>
                <p className="text-xs text-[#8A948E]">
                  Datos consultados en tiempo real sobre nuestra comunidad de futbolistas, clubes y convocatorias.
                </p>
              </div>

              {(() => {
                const st = plansData?.audienceStats;
                const cards: Array<{ label: string; value: number; icon: React.ReactNode; highlight?: boolean }> = [
                  {
                    label: 'Futbolistas con ficha digital',
                    value: st?.totalPlayers || 0,
                    icon: <Users className="w-4 h-4 text-[#22C55E]" />,
                  },
                  {
                    label: 'Convocatorias activas hoy',
                    value: st?.activeOpportunities || 0,
                    icon: <Briefcase className="w-4 h-4 text-[#22C55E]" />,
                    highlight: true,
                  },
                  {
                    label: 'Clubes, academias y scouts',
                    value: st?.totalClubsAndScouts || 0,
                    icon: <Trophy className="w-4 h-4 text-[#22C55E]" />,
                  },
                ];

                if ((st?.totalUsers || 0) > 0) {
                  cards.push({
                    label: 'Cuentas registradas en la comunidad',
                    value: st!.totalUsers!,
                    icon: <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />,
                  });
                }
                if ((st?.totalApplications || 0) > 0) {
                  cards.push({
                    label: 'Postulaciones enviadas a clubes',
                    value: st!.totalApplications!,
                    icon: <Sparkles className="w-4 h-4 text-[#22C55E]" />,
                  });
                }
                if ((st?.totalProfileViews || 0) > 0) {
                  cards.push({
                    label: 'Aperturas registradas de fichas',
                    value: st!.totalProfileViews!,
                    icon: <Eye className="w-4 h-4 text-[#22C55E]" />,
                  });
                }
                if ((st?.totalAdImpressions || 0) > 0) {
                  cards.push({
                    label: 'Impresiones servidas a sponsors',
                    value: st!.totalAdImpressions!,
                    icon: <BarChart3 className="w-4 h-4 text-[#22C55E]" />,
                  });
                }

                if (cards.length < 6) {
                  cards.push({
                    label: 'Secciones activas para anunciar',
                    value: 4,
                    icon: <LayoutTemplate className="w-4 h-4 text-[#22C55E]" />,
                  });
                }

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {cards.map((card) => (
                      <div
                        key={card.label}
                        className="p-6 space-y-1 bg-[#121715] border border-white/[0.12]"
                      >
                        <div className="flex items-center gap-2 text-xs text-[#8A948E]">
                          {card.icon} {card.label}
                        </div>
                        <div
                          className={`jl-display text-3xl font-bold tabular-nums ${
                            card.highlight ? 'text-[#22C55E]' : 'text-[#ECEAE4]'
                          }`}
                        >
                          {card.value.toLocaleString('es-AR')}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </section>

            {/* Desglose por sección */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[#ECEAE4]">
                ¿Qué público visita cada sección?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(['empleos', 'jugadores', 'profesionales', 'articulos'] as AdTargetSection[]).map(
                  (sec) => {
                    const meta = plansData?.sections?.[sec];
                    const gaViews =
                      sec !== 'all' ? plansData?.ga4Stats?.sectionViews30d?.[sec] : undefined;
                    return (
                      <div
                        key={sec}
                        className="bg-[#121715] border border-white/[0.1] p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base font-bold text-[#ECEAE4]">
                              {meta?.label || SECTION_LABELS[sec]}
                            </h3>
                            {typeof gaViews === 'number' && gaViews > 0 && (
                              <span className="text-xs font-mono text-[#22C55E]">
                                {gaViews.toLocaleString('es-AR')} vistas / 30d
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#A0A8A3] leading-relaxed">
                            {meta?.audienceHint}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPlacementTier('feed_native');
                            setTargetSection(sec);
                            switchTab('contratar');
                          }}
                          className="self-start px-3.5 py-2 bg-[#16201B] hover:bg-[#22C55E] border border-[#22C55E]/40 text-[#22C55E] hover:text-[#0A0D0C] text-xs font-bold transition-colors cursor-pointer"
                        >
                          Elegir esta sección
                        </button>
                      </div>
                    );
                  }
                )}
              </div>
            </section>

            {/* Guía gráfica de medidas exactas */}
            <section className="bg-[#121715] border border-white/[0.1] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#ECEAE4]">
                Medidas exactas de los archivos (JPG, PNG o WebP hasta 5 MB)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-[#0A0D0C] border border-white/[0.1] space-y-2">
                  <div className="font-mono font-bold text-[#22C55E]">728 × 90 px (o 1456 × 180 px)</div>
                  <div className="font-semibold text-[#ECEAE4]">Cartelera Desktop (Pack A)</div>
                  <div className="h-8 w-full bg-[#16221C] border border-[#22C55E]/40 flex items-center justify-center text-[10px] font-mono text-[#A0A8A3]">
                    Proporción horizontal 8 : 1
                  </div>
                </div>
                <div className="p-4 bg-[#0A0D0C] border border-white/[0.1] space-y-2">
                  <div className="font-mono font-bold text-[#22C55E]">320 × 100 px (o 640 × 200 px)</div>
                  <div className="font-semibold text-[#ECEAE4]">Cartelera Celular (Pack A)</div>
                  <div className="h-10 w-36 bg-[#16221C] border border-[#22C55E]/40 flex items-center justify-center text-[10px] font-mono text-[#A0A8A3]">
                    Móvil 16 : 5
                  </div>
                </div>
                <div className="p-4 bg-[#0A0D0C] border border-white/[0.1] space-y-2">
                  <div className="font-mono font-bold text-[#22C55E]">300 × 250 px (o 600 × 500 px)</div>
                  <div className="font-semibold text-[#ECEAE4]">Tarjeta Nativa cada 6 (Pack B)</div>
                  <div className="h-16 w-20 bg-[#16221C] border border-[#22C55E]/40 flex items-center justify-center text-[10px] font-mono text-[#A0A8A3]">
                    6 : 5
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* =================================================================
            PESTAÑA 3: MI PANEL DE ANUNCIANTE (ESTADÍSTICAS + SUBIDA + PREVIEW)
           ================================================================= */}
        {activeTab === 'panel' && (
          <div className="space-y-6">
            {mpStatus === 'approved' && (
              <div className="p-4 bg-[#15221B] border border-[#22C55E] text-xs text-[#ECEAE4] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                <span>
                  ¡Pago recibido correctamente! Seleccioná tu campaña abajo para subir las imágenes con medidas exactas y enviarla a aprobación.
                </span>
              </div>
            )}

            {!authLoading && !isAuthenticated ? (
              <div className="max-w-md mx-auto bg-[#121715] border border-white/[0.12] p-6 space-y-4">
                <h2 className="text-base font-bold text-[#ECEAE4]">
                  Iniciá sesión para acceder a tu panel publicitario
                </h2>
                <form onSubmit={handleAuthSubmit} className="space-y-3">
                  {authError && (
                    <div className="p-2.5 bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs">
                      {authError}
                    </div>
                  )}
                  <div>
                    <label className="block text-xs text-[#A0A8A3] mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-sm text-[#ECEAE4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A0A8A3] mb-1">Contraseña</label>
                    <input
                      type="password"
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-sm text-[#ECEAE4]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    onClick={() => setAuthMode('login')}
                    className="w-full py-3 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs cursor-pointer"
                  >
                    {authSubmitting ? 'Ingresando...' : 'Entrar a mi panel'}
                  </button>
                </form>
              </div>
            ) : loadingMyPanel ? (
              <div className="py-16 text-center text-xs text-[#8A948E]">
                Sincronizando tus campañas y estadísticas...
              </div>
            ) : myCampaigns.length === 0 ? (
              <div className="bg-[#121715] border border-white/[0.1] p-8 text-center space-y-3">
                <h3 className="text-base font-bold text-[#ECEAE4]">
                  Todavía no tenés campañas contratadas en esta cuenta
                </h3>
                <p className="text-xs text-[#8A948E] max-w-md mx-auto">
                  Elegí un espacio en la pestaña de contratación para habilitar tu primer banner.
                </p>
                <button
                  type="button"
                  onClick={() => switchTab('contratar')}
                  className="px-5 py-2.5 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold cursor-pointer"
                >
                  Ir a contratar un espacio
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Sub-panel separado de Estadísticas consolidadas del anunciante */}
                <section className="grid grid-cols-2 lg:grid-cols-4 border border-white/[0.12] bg-[#121715] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
                  <div className="p-5">
                    <span className="text-xs text-[#8A948E] block">Impresiones totales</span>
                    <span className="jl-display text-3xl font-bold tabular-nums mt-1 block">
                      {mySummary.totalImpressions.toLocaleString('es-AR')}
                    </span>
                  </div>
                  <div className="p-5">
                    <span className="text-xs text-[#8A948E] block">Clics al enlace</span>
                    <span className="jl-display text-3xl font-bold tabular-nums mt-1 block text-[#22C55E]">
                      {mySummary.totalClicks.toLocaleString('es-AR')}
                    </span>
                  </div>
                  <div className="p-5">
                    <span className="text-xs text-[#8A948E] block">CTR promedio</span>
                    <span className="jl-display text-3xl font-bold tabular-nums mt-1 block">
                      {mySummary.ctr}%
                    </span>
                  </div>
                  <div className="p-5">
                    <span className="text-xs text-[#8A948E] block">Campañas activas</span>
                    <span className="jl-display text-3xl font-bold tabular-nums mt-1 block">
                      {mySummary.activeCount} / {mySummary.totalCampaigns}
                    </span>
                  </div>
                </section>

                {/* Selector de campañas compradas */}
                <section className="space-y-3">
                  <h2 className="text-sm font-bold text-[#ECEAE4]">Tus espacios adquiridos</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {myCampaigns.map((c) => {
                      const isSel = c.id === selectedCampaignId;
                      const daysLeft = c.expiresAt
                        ? Math.max(
                            0,
                            Math.ceil((new Date(c.expiresAt).getTime() - Date.now()) / 86_400_000)
                          )
                        : c.durationDays;
                      return (
                        <button
                          type="button"
                          key={c.id}
                          onClick={() => selectCampaignForEdit(c)}
                          className={`p-4 border text-left cursor-pointer transition-colors space-y-2 ${
                            isSel
                              ? 'border-[#22C55E] bg-[#16211B]'
                              : 'border-white/[0.1] bg-[#121715] hover:bg-[#161D1A]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono font-bold text-[#22C55E]">{c.accessCode}</span>
                            <span className="inline-flex items-center gap-1 text-[#ECEAE4] font-semibold">
                              <Clock className="w-3.5 h-3.5 text-[#22C55E]" />
                              {c.status === 'pending_payment' && 'Pago pendiente'}
                              {c.status === 'awaiting_creative' && 'Listo para subir diseño'}
                              {c.status === 'pending_approval' && 'En revisión de soporte'}
                              {c.status === 'active' && `Publicado (${daysLeft}d restantes)`}
                              {c.status === 'rejected' && 'Observado · Corregir'}
                              {c.status === 'paused' && 'Pausado'}
                              {c.status === 'expired' && 'Finalizado'}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-[#ECEAE4]">
                            {c.placementTier === 'banner_premium'
                              ? 'Cartelera Principal + Pie'
                              : `Tarjetas cada 6 · ${SECTION_LABELS[c.targetSection || 'all']}`}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-[#8A948E]">
                            <span>Plan {c.durationDays} días</span>
                            <span>
                              {c.impressionsCount} imp. · {c.clicksCount} clics
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {panelError && (
                  <div className="p-4 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{panelError}</span>
                  </div>
                )}

                {panelSuccess && (
                  <div className="p-4 bg-[#15221B] border border-[#22C55E]/50 text-[#22C55E] text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{panelSuccess}</span>
                  </div>
                )}

                {/* Editor + Vista Previa lado a lado */}
                {selectedCampaign && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <form
                      onSubmit={handleSaveCreative}
                      className="lg:col-span-6 bg-[#121715] border border-white/[0.12] p-6 space-y-4"
                    >
                      <div className="border-b border-white/[0.08] pb-3">
                        <h3 className="text-base font-bold text-[#ECEAE4]">
                          Configurar diseño ({selectedCampaign.accessCode})
                        </h3>
                        <p className="text-xs text-[#8A948E] mt-0.5">
                          {selectedCampaign.placementTier === 'banner_premium'
                            ? 'Subí ambos archivos exactos: 728×90 px (PC) y 320×100 px (Celular).'
                            : 'Subí tu archivo exacto de 300×250 px (o 600×500 px).'}
                        </p>
                      </div>

                      {selectedCampaign.moderationNote && (
                        <div className="p-3 bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs">
                          <strong>Motivo de revisión:</strong> {selectedCampaign.moderationNote}
                        </div>
                      )}

                      {selectedCampaign.paymentStatus !== 'approved' &&
                      selectedCampaign.paymentStatus !== 'manual' ? (
                        <div className="p-4 bg-[#0A0D0C] border border-white/[0.1] text-xs text-[#A0A8A3]">
                          Esta campaña aún aguarda confirmación de pago por parte de Mercado Pago.
                        </div>
                      ) : (
                        <>
                          <div>
                            <label className="block text-xs text-[#A0A8A3] mb-1">
                              Título del anuncio (máx. 80) *
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={80}
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-sm text-[#ECEAE4]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs text-[#A0A8A3] mb-1">
                              Descripción corta (máx. 160) *
                            </label>
                            <textarea
                              required
                              rows={2}
                              maxLength={160}
                              value={editDesc}
                              onChange={(e) => setEditDesc(e.target.value)}
                              className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-sm text-[#ECEAE4]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs text-[#A0A8A3] mb-1">
                                Texto del botón *
                              </label>
                              <input
                                type="text"
                                required
                                maxLength={32}
                                value={editCta}
                                onChange={(e) => setEditCta(e.target.value)}
                                className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-sm text-[#ECEAE4]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-[#A0A8A3] mb-1">
                                Enlace destino (https://) *
                              </label>
                              <input
                                type="url"
                                required
                                value={editUrl}
                                onChange={(e) => setEditUrl(e.target.value)}
                                placeholder="https://..."
                                className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-sm text-[#ECEAE4]"
                              />
                            </div>
                          </div>

                          <div className="space-y-3 pt-2 border-t border-white/[0.08]">
                            <div>
                              <label className="block text-xs text-[#A0A8A3] mb-1">
                                {selectedCampaign.placementTier === 'banner_premium'
                                  ? 'Imagen Desktop exacta: 728 × 90 px (o 1456 × 180 px) *'
                                  : 'Imagen exacta: 300 × 250 px (o 600 × 500 px) *'}
                              </label>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) => {
                                  const f = e.target.files?.[0] || null;
                                  setEditDesktopFile(f);
                                  setEditDesktopPreview(
                                    f ? URL.createObjectURL(f) : selectedCampaign.adImageDesktopUrl
                                  );
                                }}
                                className="block w-full text-xs text-[#A0A8A3] file:mr-3 file:py-2 file:px-3 file:border-0 file:text-xs file:font-bold file:bg-[#22C55E] file:text-[#0A0D0C] bg-[#0A0D0C] border border-white/[0.14] p-1.5 cursor-pointer"
                              />
                            </div>

                            {selectedCampaign.placementTier === 'banner_premium' && (
                              <div>
                                <label className="block text-xs text-[#A0A8A3] mb-1">
                                  Imagen Celular exacta: 320 × 100 px (o 640 × 200 px) *
                                </label>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0] || null;
                                    setEditMobileFile(f);
                                    setEditMobilePreview(
                                      f ? URL.createObjectURL(f) : selectedCampaign.adImageMobileUrl
                                    );
                                  }}
                                  className="block w-full text-xs text-[#A0A8A3] file:mr-3 file:py-2 file:px-3 file:border-0 file:text-xs file:font-bold file:bg-[#22C55E] file:text-[#0A0D0C] bg-[#0A0D0C] border border-white/[0.14] p-1.5 cursor-pointer"
                                />
                              </div>
                            )}
                          </div>

                          <button
                            type="submit"
                            disabled={savingCreative}
                            className="w-full py-3 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Upload className="w-4 h-4" />
                            <span>
                              {savingCreative
                                ? 'Verificando medidas y guardando...'
                                : 'Guardar y enviar a aprobación'}
                            </span>
                          </button>
                        </>
                      )}
                    </form>

                    {/* Vista Previa en Vivo del anuncio que está editando */}
                    <div className="lg:col-span-6">
                      <AdLivePreview
                        placementTier={selectedCampaign.placementTier}
                        targetSection={selectedCampaign.targetSection || 'all'}
                        advertiserName={selectedCampaign.advertiserName}
                        adTitle={editTitle}
                        adDescription={editDesc}
                        adCtaLabel={editCta}
                        desktopImageUrl={editDesktopPreview}
                        mobileImageUrl={editMobilePreview}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PublicitarPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs text-[#8A948E]">
          Cargando plataforma publicitaria...
        </div>
      }
    >
      <PublicitarSuiteContent />
    </Suspense>
  );
}
