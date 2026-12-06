'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { API_BASE_URL, PublicServeAdItem } from '@/lib/api';
import {
  buildAdsterraScriptSrc,
  getAdsenseConfig,
  getAdsterraConfig,
  isAdAllowedOnPathname,
  resolveActiveAdProvider,
} from '@/lib/adsense';

let cachedServePromise: Promise<{ banner_premium: PublicServeAdItem[]; feed_native: PublicServeAdItem[] }> | null = null;
let cachedServeAt = 0;

function getDirectAdsCached(): Promise<{ banner_premium: PublicServeAdItem[]; feed_native: PublicServeAdItem[] }> {
  const now = Date.now();
  if (cachedServePromise && now - cachedServeAt < 60_000) {
    return cachedServePromise;
  }
  cachedServeAt = now;
  cachedServePromise = fetch(`${API_BASE_URL}/ads/serve`)
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => ({
      banner_premium: Array.isArray(json?.data?.banner_premium) ? json.data.banner_premium : [],
      feed_native: Array.isArray(json?.data?.feed_native) ? json.data.feed_native : [],
    }))
    .catch(() => ({ banner_premium: [], feed_native: [] }));
  return cachedServePromise;
}

export type AdSlotFormat = 'in-article' | 'in-feed' | 'horizontal';

export interface AdSlotProps {
  format: AdSlotFormat;
  slotId?: string;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

function resolveDefaultSlot(format: AdSlotFormat): string {
  const { slots } = getAdsenseConfig();
  switch (format) {
    case 'in-article':
      return slots.article;
    case 'in-feed':
      return slots.inFeed;
    case 'horizontal':
      return slots.horizontal;
  }
}

interface AdsterraUnit {
  key: string;
  width: number;
  height: number;
}

function resolveAdsterraUnit(
  format: AdSlotFormat,
  isDesktop: boolean
): AdsterraUnit | null {
  const { key728x90, key320x50, key300x250 } = getAdsterraConfig();

  if (format === 'horizontal') {
    if (isDesktop) {
      if (key728x90) return { key: key728x90, width: 728, height: 90 };
      if (key320x50) return { key: key320x50, width: 320, height: 50 };
      if (key300x250) return { key: key300x250, width: 300, height: 250 };
      return null;
    }
    if (key320x50) return { key: key320x50, width: 320, height: 50 };
    if (key300x250) return { key: key300x250, width: 300, height: 250 };
    return null;
  }

  // in-feed / in-article: 300x250 se adapta limpio tanto en móvil como en desktop
  if (key300x250) return { key: key300x250, width: 300, height: 250 };
  if (isDesktop && key728x90) return { key: key728x90, width: 728, height: 90 };
  if (key320x50) return { key: key320x50, width: 320, height: 50 };
  return null;
}

const AdsterraNativeIframe = React.memo(function AdsterraNativeIframe({
  nativeKey,
  nativeHost,
  title,
}: {
  nativeKey: string;
  nativeHost: string;
  title: string;
}) {
  const scriptSrc = buildAdsterraScriptSrc(nativeKey, nativeHost);
  const srcDoc = `<!DOCTYPE html><html><head><meta charset="utf-8" /><base target="_blank" /></head><body style="margin:0;padding:0;background:transparent;color:#ECEAE4;font-family:system-ui,-apple-system,sans-serif;"><div id="container-${nativeKey}"></div><script async fetchpriority="high" data-cfasync="false" src="${scriptSrc}"></script></body></html>`;

  return (
    <iframe
      title={title}
      srcDoc={srcDoc}
      scrolling="no"
      frameBorder={0}
      loading="lazy"
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-same-origin"
      style={{
        border: 0,
        width: '100%',
        minHeight: '220px',
        display: 'block',
      }}
    />
  );
});

const AdsterraIframe = React.memo(function AdsterraIframe({
  adKey,
  width,
  height,
  scriptHost,
  title,
}: {
  adKey: string;
  width: number;
  height: number;
  scriptHost: string;
  title: string;
}) {
  const scriptSrc = buildAdsterraScriptSrc(adKey, scriptHost);
  const srcDoc = `<!DOCTYPE html><html><head><meta charset="utf-8" /><base target="_blank" /></head><body style="margin:0;padding:0;overflow:hidden;background:transparent;display:flex;justify-content:center;align-items:center;"><script type="text/javascript">atOptions={'key':'${adKey}','format':'iframe','height':${height},'width':${width},'params':{}};</script><script data-cfasync="false" type="text/javascript" src="${scriptSrc}"></script></body></html>`;

  return (
    <iframe
      title={title}
      srcDoc={srcDoc}
      width={width}
      height={height}
      scrolling="no"
      frameBorder={0}
      loading="lazy"
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-same-origin"
      style={{
        border: 0,
        overflow: 'hidden',
        width: `${width}px`,
        height: `${height}px`,
        maxWidth: '100%',
        display: 'block',
      }}
    />
  );
});

/**
 * Bloque publicitario nativo y discreto para Jugador Libre (Google AdSense + fallback Adsterra).
 * - Retorna `null` si la ruta está protegida o si no hay proveedor publicitario configurado.
 * - Bloquea automáticamente su renderizado en la Home (`/`), fichas QR (`/perfil/*`, `/club/*`) y rutas privadas.
 * - Reserva altura mínima fija (`min-h`) y contención CSS (`contain: layout style`) para garantizar CLS = 0.
 * - Para Adsterra aísla cada bloque en un iframe `srcDoc` evitando colisiones de `atOptions` en navegación SPA.
 */
export function AdSlot({ format, slotId, className = '' }: AdSlotProps) {
  const pathname = usePathname();
  const { tx } = useLanguage();
  const reactId = useId();
  const insRef = useRef<HTMLModElement | null>(null);
  const directBoxRef = useRef<HTMLElement | null>(null);
  const impressionTrackedRef = useRef<string | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [directAd, setDirectAd] = useState<PublicServeAdItem | null>(null);
  const [directAdsLoaded, setDirectAdsLoaded] = useState(false);

  const isRouteAllowed = isAdAllowedOnPathname(pathname);
  const provider = isRouteAllowed ? resolveActiveAdProvider() : null;

  const { clientId } = getAdsenseConfig();
  const resolvedSlotId = (slotId ?? resolveDefaultSlot(format)).trim();
  const isSlotValid = /^\d{6,20}$/.test(resolvedSlotId);
  const shouldRenderAdsense = Boolean(
    provider === 'adsense' && clientId && isSlotValid && isRouteAllowed
  );
  const shouldRenderAdsterra = Boolean(provider === 'adsterra' && isRouteAllowed);

  useEffect(() => {
    if (!isRouteAllowed || typeof window === 'undefined') return;
    let mounted = true;
    getDirectAdsCached().then((pool) => {
      if (!mounted) return;
      const list = format === 'horizontal' ? pool.banner_premium : pool.feed_native;
      if (list.length > 0) {
        const hash = Array.from(reactId).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        setDirectAd(list[hash % list.length]);
      } else {
        setDirectAd(null);
      }
      setDirectAdsLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, [isRouteAllowed, format, reactId]);

  useEffect(() => {
    if (!directAd || typeof window === 'undefined') return;
    const el = directBoxRef.current;
    if (!el || impressionTrackedRef.current === directAd.id) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          impressionTrackedRef.current = directAd.id;
          fetch(`${API_BASE_URL}/ads/${directAd.id}/impression`, {
            method: 'POST',
            keepalive: true,
          }).catch(() => {});
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [directAd]);

  useEffect(() => {
    if (!shouldRenderAdsterra || typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [shouldRenderAdsterra]);

  useEffect(() => {
    if (directAd || !shouldRenderAdsense || typeof window === 'undefined') return;
    const el = insRef.current;
    if (!el) return;

    // Evita doble inicialización en React 18 StrictMode o navegaciones rápidas
    if (el.getAttribute('data-adsbygoogle-status')) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Silencia bloqueadores de anuncios del navegador sin afectar la experiencia
    }
  }, [directAd, shouldRenderAdsense, resolvedSlotId, pathname]);

  if (!isRouteAllowed) {
    return null;
  }

  const handleDirectAdClick = (adId: string) => {
    fetch(`${API_BASE_URL}/ads/${adId}/click`, {
      method: 'POST',
      keepalive: true,
    }).catch(() => {});
  };

  if (directAd) {
    if (format === 'horizontal') {
      return (
        <aside
          ref={directBoxRef}
          aria-label={tx('Espacio publicitario', 'Advertisement')}
          data-testid="ad-slot-horizontal"
          data-ad-provider="direct"
          className={`mt-6 bg-[#121715] border border-white/[0.12] rounded-none p-3 sm:p-4 [contain:layout_style] ${className}`.trim()}
        >
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/[0.06] text-[10px] font-mono uppercase tracking-[0.12em] text-[#8A948E]">
            <span>{tx('Patrocinado', 'Sponsored')} · {directAd.advertiserName}</span>
            <Link href="/publicitar" className="text-[#22C55E] hover:underline">
              {tx('Publicitá acá', 'Advertise here')}
            </Link>
          </div>
          <a
            href={directAd.adTargetUrl || '/publicitar'}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => handleDirectAdClick(directAd.id)}
            className="block group"
          >
            {directAd.adImageDesktopUrl && (
              <img
                src={directAd.adImageDesktopUrl}
                alt={directAd.adTitle || directAd.advertiserName}
                className="hidden sm:block w-full max-w-[728px] h-[90px] object-cover mx-auto border border-white/[0.08]"
              />
            )}
            {(directAd.adImageMobileUrl || directAd.adImageDesktopUrl) && (
              <img
                src={directAd.adImageMobileUrl || directAd.adImageDesktopUrl || ''}
                alt={directAd.adTitle || directAd.advertiserName}
                className="sm:hidden w-full max-w-[320px] h-[100px] object-cover mx-auto border border-white/[0.08]"
              />
            )}
          </a>
        </aside>
      );
    }

    return (
      <aside
        ref={directBoxRef}
        aria-label={tx('Espacio publicitario', 'Advertisement')}
        data-testid={format === 'in-feed' ? 'ad-slot-in-feed' : 'ad-slot-in-article'}
        data-ad-provider="direct"
        className={`bg-[#121715] text-[#ECEAE4] border border-white/[0.12] rounded-none p-5 sm:p-6 flex flex-col justify-between min-h-[260px] [contain:layout_style] ${className}`.trim()}
      >
        <div className="flex items-center justify-between text-[10px] font-mono border-b border-white/[0.08] pb-2.5 text-[#8A948E]">
          <span className="uppercase tracking-[0.12em]">
            {tx('Patrocinado', 'Sponsored')} · {directAd.advertiserName}
          </span>
          <Link href="/publicitar" className="text-[#22C55E] hover:underline uppercase">
            {tx('Publicitar', 'Advertise')}
          </Link>
        </div>

        <a
          href={directAd.adTargetUrl || '/publicitar'}
          target="_blank"
          rel="sponsored noopener noreferrer"
          onClick={() => handleDirectAdClick(directAd.id)}
          className="mt-3 flex flex-col sm:flex-row items-center gap-4 group"
        >
          {directAd.adImageDesktopUrl && (
            <img
              src={directAd.adImageDesktopUrl}
              alt={directAd.adTitle || directAd.advertiserName}
              className="w-[300px] max-w-full h-[250px] object-cover border border-white/[0.08] shrink-0"
            />
          )}
          <div className="space-y-2 text-left flex-1">
            <h3 className="text-base font-bold text-[#ECEAE4] group-hover:text-[#22C55E] transition-colors">
              {directAd.adTitle}
            </h3>
            <p className="text-xs text-[#A0A8A3] leading-relaxed">{directAd.adDescription}</p>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#22C55E] text-[#0A0D0C] text-xs font-bold">
              {directAd.adCtaLabel || tx('Ver más', 'Learn more')} →
            </span>
          </div>
        </a>
      </aside>
    );
  }

  if (!shouldRenderAdsense && !shouldRenderAdsterra) {
    if (!directAdsLoaded) return null;
    if (format === 'horizontal') {
      return (
        <aside
          aria-label={tx('Espacio publicitario disponible', 'Available ad space')}
          data-testid="ad-slot-horizontal"
          data-ad-provider="self-promo"
          className={`mt-6 bg-[#121715] border border-dashed border-white/[0.14] rounded-none p-4 flex flex-col sm:flex-row items-center justify-between gap-3 [contain:layout_style] ${className}`.trim()}
        >
          <div className="text-center sm:text-left">
            <span className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#22C55E]">
              {tx('Espacio publicitario disponible · Pack Banner Principal + Pie', 'Ad space available · Top & Footer Banner')}
            </span>
            <p className="text-xs text-[#A0A8A3] mt-0.5">
              {tx(
                'Promocioná tu marca, academia, indumentaria o servicio frente a miles de futbolistas y clubes.',
                'Promote your brand, academy or football service in front of thousands of players and clubs.'
              )}
            </p>
          </div>
          <Link
            href="/publicitar"
            className="px-4 py-2 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] text-xs font-bold whitespace-nowrap transition-colors"
          >
            {tx('Publicitar desde 30 días →', 'Advertise from 30 days →')}
          </Link>
        </aside>
      );
    }

    return (
      <aside
        aria-label={tx('Espacio publicitario disponible', 'Available ad space')}
        data-testid={format === 'in-feed' ? 'ad-slot-in-feed' : 'ad-slot-in-article'}
        data-ad-provider="self-promo"
        className={`bg-[#121715] text-[#ECEAE4] border border-dashed border-white/[0.14] rounded-none p-6 flex flex-col justify-between min-h-[220px] [contain:layout_style] ${className}`.trim()}
      >
        <div className="flex items-center justify-between text-[10px] font-mono border-b border-white/[0.08] pb-2.5 text-[#8A948E]">
          <span className="uppercase tracking-[0.12em]">
            {tx('Espacio publicitario disponible', 'Ad space available')}
          </span>
          <span className="text-[#22C55E] uppercase">Jugador Libre Ads</span>
        </div>
        <div className="my-auto py-4 space-y-2">
          <h3 className="text-sm font-bold text-[#ECEAE4]">
            {tx('¿Querés anunciar tu negocio acá?', 'Want to advertise your business here?')}
          </h3>
          <p className="text-xs text-[#A0A8A3] leading-relaxed">
            {tx(
              'Mostrá tu banner (300x250) entre convocatorias y perfiles por 30, 90, 180 o 365 días con pago único vía Mercado Pago.',
              'Display your banner (300x250) across trials and profiles for 30, 90, 180 or 365 days.'
            )}
          </p>
        </div>
        <Link
          href="/publicitar"
          className="inline-flex items-center justify-center px-4 py-2.5 bg-[#161D1A] hover:bg-[#22C55E] border border-[#22C55E]/40 text-[#22C55E] hover:text-[#0A0D0C] text-xs font-bold transition-colors"
        >
          {tx('Contratar espacio con Mercado Pago →', 'Book this space →')}
        </Link>
      </aside>
    );
  }

  if (shouldRenderAdsterra) {
    const { scriptHost, nativeKey, nativeHost } = getAdsterraConfig();
    const useNative = (format === 'in-feed' || format === 'in-article') && Boolean(nativeKey);
    const unit =
      !useNative && isDesktop !== null ? resolveAdsterraUnit(format, isDesktop) : null;
    if (!useNative && isDesktop !== null && !unit) {
      return null;
    }

    if (format === 'in-feed') {
      return (
        <aside
          aria-label={tx('Espacio publicitario', 'Advertisement')}
          data-testid="ad-slot-in-feed"
          data-ad-provider="adsterra"
          className={`bg-[#121715] text-[#ECEAE4] border border-white/[0.09] rounded-none p-5 sm:p-6 flex flex-col justify-between min-h-[260px] [contain:layout_style] ${className}`.trim()}
        >
          <div className="flex items-center justify-between text-[11px] font-mono border-b border-white/[0.08] pb-2.5 text-[#8A948E]">
            <span className="uppercase tracking-[0.12em]">
              {tx('Espacio publicitario', 'Advertisement')}
            </span>
            <span className="text-[10px] uppercase tracking-[0.08em] text-[#8A948E]/70">
              {tx('Patrocinado', 'Sponsored')}
            </span>
          </div>

          <div className="my-auto py-3 w-full overflow-hidden min-h-[250px] flex items-center justify-center">
            {useNative && nativeKey ? (
              <AdsterraNativeIframe
                nativeKey={nativeKey}
                nativeHost={nativeHost}
                title={tx('Anuncio patrocinado', 'Sponsored advertisement')}
              />
            ) : (
              unit && (
                <AdsterraIframe
                  adKey={unit.key}
                  width={unit.width}
                  height={unit.height}
                  scriptHost={scriptHost}
                  title={tx('Anuncio patrocinado', 'Sponsored advertisement')}
                />
              )
            )}
          </div>
        </aside>
      );
    }

    if (format === 'in-article') {
      return (
        <aside
          aria-label={tx('Espacio publicitario', 'Advertisement')}
          data-testid="ad-slot-in-article"
          data-ad-provider="adsterra"
          className={`my-10 bg-[#0E1311] border border-white/[0.09] rounded-none p-4 sm:p-5 [contain:layout_style] ${className}`.trim()}
        >
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.06]">
            <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8A948E]">
              {tx('Espacio publicitario', 'Advertisement')}
            </span>
          </div>
          <div className="w-full overflow-hidden min-h-[250px] flex items-center justify-center">
            {useNative && nativeKey ? (
              <AdsterraNativeIframe
                nativeKey={nativeKey}
                nativeHost={nativeHost}
                title={tx('Anuncio en artículo', 'In-article advertisement')}
              />
            ) : (
              unit && (
                <AdsterraIframe
                  adKey={unit.key}
                  width={unit.width}
                  height={unit.height}
                  scriptHost={scriptHost}
                  title={tx('Anuncio en artículo', 'In-article advertisement')}
                />
              )
            )}
          </div>
        </aside>
      );
    }

    // format === 'horizontal'
    return (
      <aside
        aria-label={tx('Espacio publicitario', 'Advertisement')}
        data-testid="ad-slot-horizontal"
        data-ad-provider="adsterra"
        className={`bg-[#121715] border border-white/[0.09] rounded-none p-3 sm:p-4 [contain:layout_style] ${className}`.trim()}
      >
        <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/[0.06]">
          <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8A948E]">
            {tx('Espacio publicitario', 'Advertisement')}
          </span>
        </div>
        <div className="w-full overflow-hidden min-h-[100px] sm:min-h-[120px] flex items-center justify-center">
          {unit && (
            <AdsterraIframe
              adKey={unit.key}
              width={unit.width}
              height={unit.height}
              scriptHost={scriptHost}
              title={tx('Banner publicitario', 'Banner advertisement')}
            />
          )}
        </div>
      </aside>
    );
  }

  // Renderizado Google AdSense
  if (!clientId) return null;

  if (format === 'in-feed') {
    return (
      <aside
        aria-label={tx('Espacio publicitario', 'Advertisement')}
        data-testid="ad-slot-in-feed"
        data-ad-provider="adsense"
        className={`bg-[#121715] text-[#ECEAE4] rounded-none p-7 sm:p-8 flex flex-col justify-between min-h-[260px] [contain:layout_style] ${className}`.trim()}
      >
        <div className="flex items-center justify-between text-[11px] font-mono border-b border-white/[0.08] pb-3 text-[#8A948E]">
          <span className="uppercase tracking-[0.12em]">
            {tx('Espacio publicitario', 'Advertisement')}
          </span>
          <span className="text-[10px] uppercase tracking-[0.08em] text-[#8A948E]/80">
            AdSense
          </span>
        </div>

        <div className="my-auto py-4 w-full overflow-hidden min-h-[180px] flex items-center justify-center">
          <ins
            ref={insRef}
            className="adsbygoogle block w-full"
            style={{ display: 'block', minHeight: '180px' }}
            data-ad-client={clientId}
            data-ad-slot={resolvedSlotId}
            data-ad-format="fluid"
            data-ad-layout-key={
              process.env.NEXT_PUBLIC_ADSENSE_INFEED_LAYOUT_KEY || '-6t+ed+2i-1n-4w'
            }
          />
        </div>
      </aside>
    );
  }

  if (format === 'in-article') {
    return (
      <aside
        aria-label={tx('Espacio publicitario', 'Advertisement')}
        data-testid="ad-slot-in-article"
        data-ad-provider="adsense"
        className={`my-10 bg-[#0E1311] border border-white/[0.09] rounded-none p-4 sm:p-5 [contain:layout_style] ${className}`.trim()}
      >
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.06]">
          <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8A948E]">
            {tx('Espacio publicitario', 'Advertisement')}
          </span>
        </div>
        <div className="w-full overflow-hidden min-h-[250px] flex items-center justify-center">
          <ins
            ref={insRef}
            className="adsbygoogle block w-full text-center"
            style={{ display: 'block', textAlign: 'center', minHeight: '250px' }}
            data-ad-client={clientId}
            data-ad-slot={resolvedSlotId}
            data-ad-layout="in-article"
            data-ad-format="fluid"
          />
        </div>
      </aside>
    );
  }

  // format === 'horizontal'
  return (
    <aside
      aria-label={tx('Espacio publicitario', 'Advertisement')}
      data-testid="ad-slot-horizontal"
      data-ad-provider="adsense"
      className={`mt-6 bg-[#121715] border border-white/[0.09] rounded-none p-4 sm:p-5 [contain:layout_style] ${className}`.trim()}
    >
      <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/[0.06]">
        <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#8A948E]">
          {tx('Espacio publicitario', 'Advertisement')}
        </span>
      </div>
      <div className="w-full overflow-hidden min-h-[100px] sm:min-h-[120px] flex items-center justify-center">
        <ins
          ref={insRef}
          className="adsbygoogle block w-full"
          style={{ display: 'block', minHeight: '100px' }}
          data-ad-client={clientId}
          data-ad-slot={resolvedSlotId}
          data-ad-format="horizontal"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
