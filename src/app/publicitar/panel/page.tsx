'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { adsApi, DirectAdCampaignItem } from '@/lib/api';
import { BarChart3, CheckCircle2, Clock, Upload, AlertTriangle, ArrowLeft } from 'lucide-react';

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
      reject(new Error('No se pudo leer las dimensiones de la imagen.'));
    };
    img.src = url;
  });
}

function PanelContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') || '';
  const initialEmail = searchParams.get('email') || '';
  const mpPaymentId = searchParams.get('payment_id') || searchParams.get('collection_id') || '';

  const [code, setCode] = useState(initialCode);
  const [email, setEmail] = useState(initialEmail);
  const [campaign, setCampaign] = useState<DirectAdCampaignItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [adTitle, setAdTitle] = useState('');
  const [adDescription, setAdDescription] = useState('');
  const [adCtaLabel, setAdCtaLabel] = useState('Ver más');
  const [adTargetUrl, setAdTargetUrl] = useState('');
  const [desktopFile, setDesktopFile] = useState<File | null>(null);
  const [mobileFile, setMobileFile] = useState<File | null>(null);

  const syncFormFromCampaign = (c: DirectAdCampaignItem) => {
    setCampaign(c);
    setAdTitle(c.adTitle || c.advertiserName || '');
    setAdDescription(c.adDescription || '');
    setAdCtaLabel(c.adCtaLabel || 'Ver más');
    setAdTargetUrl(c.adTargetUrl || '');
  };

  useEffect(() => {
    if (!initialCode || !initialEmail) return;
    setLoading(true);
    const run = mpPaymentId
      ? adsApi.verifyPayment({ code: initialCode, email: initialEmail, paymentId: mpPaymentId })
      : adsApi.getPortal(initialCode, initialEmail).then((r) => ({ ...r, data: r.data?.campaign }));

    run
      .then((res) => {
        if (res.data) syncFormFromCampaign(res.data);
      })
      .catch((err) => setError(err?.message || 'No se pudo cargar tu campaña.'))
      .finally(() => setLoading(false));
  }, [initialCode, initialEmail, mpPaymentId]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await adsApi.getPortal(code.trim(), email.trim());
      if (res.data?.campaign) {
        syncFormFromCampaign(res.data.campaign);
      }
    } catch (err: any) {
      setError(err?.message || 'Código o email incorrectos.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCreative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaign) return;
    setError(null);
    setSuccessMsg(null);
    setSaving(true);

    try {
      // Validación previa de medidas exactas en el navegador
      if (desktopFile) {
        const dims = await readImageDimensions(desktopFile);
        if (campaign.placementTier === 'banner_premium') {
          const ok =
            (Math.abs(dims.width - 728) <= 2 && Math.abs(dims.height - 90) <= 2) ||
            (Math.abs(dims.width - 1456) <= 2 && Math.abs(dims.height - 180) <= 2);
          if (!ok) {
            throw new Error(
              `La imagen Desktop debe medir exactamente 728 x 90 px (o 1456 x 180 px). Tu imagen mide ${dims.width} x ${dims.height} px.`
            );
          }
        } else {
          const ok =
            (Math.abs(dims.width - 300) <= 2 && Math.abs(dims.height - 250) <= 2) ||
            (Math.abs(dims.width - 600) <= 2 && Math.abs(dims.height - 500) <= 2);
          if (!ok) {
            throw new Error(
              `La imagen debe medir exactamente 300 x 250 px (o 600 x 500 px). Tu imagen mide ${dims.width} x ${dims.height} px.`
            );
          }
        }
      }

      if (mobileFile && campaign.placementTier === 'banner_premium') {
        const dims = await readImageDimensions(mobileFile);
        const ok =
          (Math.abs(dims.width - 320) <= 2 && Math.abs(dims.height - 100) <= 2) ||
          (Math.abs(dims.width - 640) <= 2 && Math.abs(dims.height - 200) <= 2);
        if (!ok) {
          throw new Error(
            `La imagen Mobile debe medir exactamente 320 x 100 px (o 640 x 200 px). Tu imagen mide ${dims.width} x ${dims.height} px.`
          );
        }
      }

      const fd = new FormData();
      fd.append('code', campaign.accessCode);
      fd.append('email', campaign.advertiserEmail);
      fd.append('adTitle', adTitle.trim());
      fd.append('adDescription', adDescription.trim());
      fd.append('adCtaLabel', adCtaLabel.trim());
      fd.append('adTargetUrl', adTargetUrl.trim());
      if (desktopFile) fd.append('imageDesktop', desktopFile);
      if (mobileFile) fd.append('imageMobile', mobileFile);

      const res = await adsApi.uploadCreative(fd);
      if (res.data) {
        syncFormFromCampaign(res.data);
        setDesktopFile(null);
        setMobileFile(null);
        setSuccessMsg(
          '¡Creatividad guardada! Tu anuncio pasó a revisión manual del administrador y al aprobarse comenzará tu período.'
        );
      }
    } catch (err: any) {
      setError(err?.message || 'Error guardando la creatividad.');
    } finally {
      setSaving(false);
    }
  };

  const ctr =
    campaign && campaign.impressionsCount > 0
      ? ((campaign.clicksCount / campaign.impressionsCount) * 100).toFixed(2)
      : '0.00';

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <Link
              href="/publicitar"
              className="inline-flex items-center gap-1.5 text-xs text-[#A0A8A3] hover:text-[#22C55E] mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Volver a planes
            </Link>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4]">
              Panel del Anunciante
            </h1>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-[#161D1A] border border-[#22C55E]/50 text-[#22C55E] text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {!campaign ? (
          <form
            onSubmit={handleLogin}
            className="bg-[#121715] border border-white/[0.12] p-6 max-w-md mx-auto space-y-4"
          >
            <h2 className="text-base font-bold text-[#ECEAE4]">Ingresá con tu código de campaña</h2>
            <p className="text-xs text-[#A0A8A3]">
              Lo recibiste por email y al finalizar tu pago en Mercado Pago (ej: <code className="text-[#ECEAE4]">JL-AD-8F4K2M</code>).
            </p>
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A0A8A3] mb-1">
                Código de Campaña *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="JL-AD-XXXXXX"
                className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-[#ECEAE4] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#A0A8A3] mb-1">
                Email de compra *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contacto@tumarca.com"
                className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-[#ECEAE4] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs cursor-pointer"
            >
              {loading ? 'Buscando campaña...' : 'Acceder a mi campaña'}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            {/* Estado y Métricas */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/[0.1] bg-[#121715] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
              <div className="p-4">
                <span className="text-[10px] font-mono uppercase text-[#6D7671] block">Código</span>
                <span className="font-mono text-sm font-bold text-[#22C55E]">{campaign.accessCode}</span>
              </div>
              <div className="p-4">
                <span className="text-[10px] font-mono uppercase text-[#6D7671] block">Estado</span>
                <span className="text-xs font-bold text-[#ECEAE4] inline-flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-[#22C55E]" />
                  {campaign.status === 'pending_payment' && 'Esperando confirmación de pago'}
                  {campaign.status === 'awaiting_creative' && 'Listo para subir banner'}
                  {campaign.status === 'pending_approval' && 'Pendiente de aprobación'}
                  {campaign.status === 'active' && 'Activo y visible'}
                  {campaign.status === 'paused' && 'Pausado'}
                  {campaign.status === 'rejected' && 'Requiere cambios'}
                  {campaign.status === 'expired' && 'Finalizado'}
                </span>
              </div>
              <div className="p-4">
                <span className="text-[10px] font-mono uppercase text-[#6D7671] block">Impresiones</span>
                <span className="text-xl font-bold tabular-nums">{campaign.impressionsCount}</span>
              </div>
              <div className="p-4">
                <span className="text-[10px] font-mono uppercase text-[#6D7671] block">
                  Clics / CTR
                </span>
                <span className="text-xl font-bold tabular-nums inline-flex items-center gap-1.5">
                  {campaign.clicksCount}
                  <span className="text-xs font-mono text-[#22C55E]">({ctr}%)</span>
                </span>
              </div>
            </div>

            {campaign.moderationNote && (
              <div className="p-4 bg-amber-950/30 border border-amber-500/40 text-amber-200 text-xs">
                <strong>Nota de moderación:</strong> {campaign.moderationNote}
              </div>
            )}

            {campaign.paymentStatus !== 'approved' && campaign.paymentStatus !== 'manual' ? (
              <div className="p-6 bg-[#121715] border border-white/[0.1] text-sm text-[#A0A8A3]">
                Tu pago todavía figura como pendiente en Mercado Pago. Si acabás de abonar por Rapipago/Pago Fácil o transferencia, aguardá unos minutos y recargá esta página.
              </div>
            ) : (
              <form
                onSubmit={handleSaveCreative}
                className="bg-[#121715] border border-white/[0.12] p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-[#ECEAE4] flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#22C55E]" />
                      Configurar creatividad ({campaign.durationDays} días)
                    </h2>
                    <p className="text-xs text-[#A0A8A3] mt-0.5">
                      {campaign.placementTier === 'banner_premium'
                        ? 'Pack A (Banner Principal + Pie): requiere medidas exactas 728x90 px (Desktop) y 320x100 px (Mobile).'
                        : 'Pack B (Listados cada 6 en 4 secciones): requiere medida exacta 300x250 px (o 600x500 px).'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#A0A8A3] mb-1">
                      Título del anuncio (máx. 80) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={adTitle}
                      onChange={(e) => setAdTitle(e.target.value)}
                      className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-[#ECEAE4] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#A0A8A3] mb-1">
                      Texto del botón (CTA) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={32}
                      value={adCtaLabel}
                      onChange={(e) => setAdCtaLabel(e.target.value)}
                      placeholder="Ej: Ver catálogo / Escribir por WhatsApp"
                      className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-[#ECEAE4] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#A0A8A3] mb-1">
                    Descripción breve (máx. 160) *
                  </label>
                  <textarea
                    required
                    rows={2}
                    maxLength={160}
                    value={adDescription}
                    onChange={(e) => setAdDescription(e.target.value)}
                    placeholder="Contale a los jugadores o clubes qué ofrecés..."
                    className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-[#ECEAE4] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#A0A8A3] mb-1">
                    Enlace de destino (https://) *
                  </label>
                  <input
                    type="url"
                    required
                    value={adTargetUrl}
                    onChange={(e) => setAdTargetUrl(e.target.value)}
                    placeholder="https://tumarca.com o https://wa.me/549..."
                    className="form-control rounded-none bg-[#0A0D0C] border-white/[0.14] text-[#ECEAE4] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.08]">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-[#A0A8A3] mb-1.5">
                      {campaign.placementTier === 'banner_premium'
                        ? 'Imagen Desktop exacta (728x90 px o 1456x180 px) *'
                        : 'Imagen exacta (300x250 px o 600x500 px) *'}
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setDesktopFile(e.target.files?.[0] || null)}
                      className="block w-full text-xs text-[#A0A8A3] file:mr-3 file:py-2 file:px-3 file:border-0 file:text-xs file:font-bold file:bg-[#22C55E] file:text-[#0A0D0C] bg-[#0A0D0C] border border-white/[0.14] p-1.5 cursor-pointer"
                    />
                    {campaign.adImageDesktopUrl && (
                      <img
                        src={campaign.adImageDesktopUrl}
                        alt="Banner Desktop"
                        className="mt-2 max-h-24 border border-white/[0.1]"
                      />
                    )}
                  </div>

                  {campaign.placementTier === 'banner_premium' && (
                    <div>
                      <label className="block text-[11px] font-mono uppercase text-[#A0A8A3] mb-1.5">
                        Imagen Mobile exacta (320x100 px o 640x200 px) *
                      </label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => setMobileFile(e.target.files?.[0] || null)}
                        className="block w-full text-xs text-[#A0A8A3] file:mr-3 file:py-2 file:px-3 file:border-0 file:text-xs file:font-bold file:bg-[#22C55E] file:text-[#0A0D0C] bg-[#0A0D0C] border border-white/[0.14] p-1.5 cursor-pointer"
                      />
                      {campaign.adImageMobileUrl && (
                        <img
                          src={campaign.adImageMobileUrl}
                          alt="Banner Mobile"
                          className="mt-2 max-h-24 border border-white/[0.1]"
                        />
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>{saving ? 'Validando medidas y subiendo...' : 'Enviar anuncio a aprobación'}</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PublicitarPanelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-xs font-mono text-[#6D7671]">
          Cargando panel de anunciante...
        </div>
      }
    >
      <PanelContent />
    </Suspense>
  );
}
