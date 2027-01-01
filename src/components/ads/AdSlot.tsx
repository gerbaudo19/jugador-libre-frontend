'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { API_BASE_URL, AdTargetSection, PublicServeAdItem } from '@/lib/api';
import { stripLocaleFromPathname } from '@/i18n/types';
import {
  buildAdsterraScriptSrc,
  getAdsenseConfig,
  getAdsterraConfig,
  isAdAllowedOnPathname,
  resolveActiveAdProvider,
} from '@/lib/adsense';

const cachedServeBySection = new Map<
  string,
  { at: number; promise: Promise<{ banner_premium: PublicServeAdItem[]; feed_native: PublicServeAdItem[] }> }
>();

function resolveSectionFromPathname(pathname?: string | null): {
  section: AdTargetSection;
  labelEs: string;
  labelEn: string;
} {
  if (!pathname) return { section: 'all', labelEs: 'Toda la plataforma', labelEn: 'Platform-wide' };
  const { pathname: clean } = stripLocaleFromPathname(pathname);
  if (clean.startsWith('/empleos')) {
    return { section: 'empleos', labelEs: 'Convocatorias y Pruebas', labelEn: 'Trials & Listings' };
  }
  if (clean.startsWith('/jugadores')) {
    return { section: 'jugadores', labelEs: 'Directorio de Futbolistas', labelEn: 'Player Directory' };
  }
  if (clean.startsWith('/profesionales')) {
    return { section: 'profesionales', labelEs: 'Cuerpo Técnico y Staff', labelEn: 'Coaching Staff' };
  }
  if (clean.startsWith('/articulos')) {
    return { section: 'articulos', labelEs: 'Editorial y Guías', labelEn: 'Editorial & Guides' };
  }
  return { section: 'all', labelEs: 'Jugador Libre', labelEn: 'Jugador Libre' };
}

function getDirectAdsCached(
  section: AdTargetSection
): Promise<{ banner_premium: PublicServeAdItem[]; feed_native: PublicServeAdItem[] }> {
  const key = section || 'all';
  const now = Date.now();
  const entry = cachedServeBySection.get(key);
  if (entry && now - entry.at < 60_000) {
    return entry.promise;
  }
  const promise = fetch(`${API_BASE_URL}/ads/serve?section=${encodeURIComponent(key)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => ({
      banner_premium: Array.isArray(json?.data?.banner_premium) ? json.data.banner_premium : [],
      feed_native: Array.isArray(json?.data?.feed_native) ? json.data.feed_native : [],
    }))
    .catch(() => ({ banner_premium: [], feed_native: [] }));
  cachedServeBySection.set(key, { at: now, promise });
  return promise;
}

export type AdSlotFormat = 'in-article' | 'in-feed' | 'horizontal';

export interface AdSlotProps {
  format: AdSlotFormat;
  slotId?: string;
  className?: string;
  /**
   * Cuando se indica (0..3), renderiza una única tarjeta (anuncio o espacio libre)
   * en lugar de la grilla 4x1. Ideal para intercalar de a 1 anuncio en móvil.
   */
  singleSlotIndex?: number;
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
export function AdSlot({ format, slotId, className = '', singleSlotIndex }: AdSlotProps) {
  const pathname = usePathname();
  const { tx } = useLanguage();
  const reactId = useId();
  const insRef = useRef<HTMLModElement | null>(null);
  const directBoxRef = useRef<HTMLElement | null>(null);
  const impressionTrackedRef = useRef<string | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [directAd, setDirectAd] = useState<PublicServeAdItem | null>(null);
  const [feedAds, setFeedAds] = useState<PublicServeAdItem[]>([]);
  const [directAdsLoaded, setDirectAdsLoaded] = useState(false);

  const isRouteAllowed = isAdAllowedOnPathname(pathname);
  const sectionInfo = resolveSectionFromPathname(pathname);
  const contextualUrl =
    format === 'horizontal'
      ? `/publicitar?tier=banner_premium&from=${encodeURIComponent(sectionInfo.section)}`
      : `/publicitar?tier=feed_native&section=${encodeURIComponent(
          sectionInfo.section === 'all' ? 'empleos' : sectionInfo.section
        )}`;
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
    getDirectAdsCached(sectionInfo.section).then((pool) => {
      if (!mounted) return;
      const hash = Array.from(reactId).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      if (format === 'horizontal') {
        const list = pool.banner_premium;
        setDirectAd(list.length > 0 ? list[hash % list.length] : null);
        setFeedAds([]);
      } else {
        const list = pool.feed_native;
        if (list.length > 0) {
          // Mostrar hasta 4 anuncios juntos en formato 4x1 (rotando si hay más de 4)
          const rotated =
            list.length > 4
              ? Array.from({ length: 4 }, (_, idx) => list[(hash + idx) % list.length])
              : list.slice(0, 4);
          setFeedAds(rotated);
          setDirectAd(rotated[0] || null);
        } else {
          setFeedAds([]);
          setDirectAd(null);
        }
      }
      setDirectAdsLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, [isRouteAllowed, format, reactId, sectionInfo.section]);

  useEffect(() => {
    const activeIds =
      format === 'horizontal'
        ? directAd
          ? [directAd.id]
          : []
        : singleSlotIndex !== undefined
        ? feedAds[singleSlotIndex]
          ? [feedAds[singleSlotIndex].id]
          : []
        : feedAds.map((a) => a.id);

    if (activeIds.length === 0 || typeof window === 'undefined') return;
    const el = directBoxRef.current;
    const trackingKey = activeIds.join(',');
    if (!el || impressionTrackedRef.current === trackingKey) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (el.offsetParent === null) return;
        if (entries.some((e) => e.isIntersecting)) {
          impressionTrackedRef.current = trackingKey;
          for (const adId of activeIds) {
            fetch(`${API_BASE_URL}/ads/${adId}/impression`, {
              method: 'POST',
              keepalive: true,
            }).catch(() => {});
          }
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [directAd, feedAds, format, singleSlotIndex]);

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

  const handleAdLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    ad: PublicServeAdItem,
    href: string
  ) => {
    handleDirectAdClick(ad.id);
    if (!href.startsWith('mailto:')) return;

    const isMobileDevice =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    if (!isMobileDevice) {
      e.preventDefault();
      const rawEmail = href.slice(7).split('?')[0].trim();
      const subject = `Contacto desde Jugador Libre — ${ad.adTitle || ad.advertiserName}`;
      const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        rawEmail
      )}&su=${encodeURIComponent(subject)}`;
      window.open(gmailComposeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const renderNativeAdCard = (ad: PublicServeAdItem) => {
    const rawHref = ad.adTargetUrl || contextualUrl;
    const isMailto = rawHref.startsWith('mailto:');
    const emailOnly = isMailto ? rawHref.slice(7).split('?')[0].trim() : '';
    const href = isMailto
      ? `mailto:${emailOnly}?subject=${encodeURIComponent(
          `Contacto desde Jugador Libre — ${ad.adTitle || ad.advertiserName}`
        )}`
      : rawHref;
    const ctaText =
      isMailto &&
      (!ad.adCtaLabel ||
        ad.adCtaLabel === 'Conocer más' ||
        ad.adCtaLabel === 'Visitar sitio')
        ? tx('Enviar correo', 'Send email')
        : ad.adCtaLabel || tx('Conocer más', 'Learn more');

    return (
    <a
      key={ad.id}
      href={href}
      target={isMailto ? undefined : '_blank'}
      rel={isMailto ? 'sponsored' : 'sponsored noopener noreferrer'}
      onClick={(e) => handleAdLinkClick(e, ad, rawHref)}
      className="bg-[#0E1311] border border-white/[0.1] hover:border-[#22C55E]/60 p-3 flex flex-col justify-between gap-2.5 group transition-colors cursor-pointer"
    >
      <div className="space-y-2">
        {ad.adImageDesktopUrl && (
          <img
            src={ad.adImageDesktopUrl}
            alt={ad.adTitle || ad.advertiserName}
            className="w-full aspect-[6/5] object-contain bg-white p-2 border border-white/[0.08]"
          />
        )}
        <div className="text-[10px] font-mono text-[#8A948E] truncate">
          {ad.advertiserName}
        </div>
        <h3 className="text-xs sm:text-sm font-bold text-[#ECEAE4] group-hover:text-[#22C55E] transition-colors line-clamp-2">
          {ad.adTitle}
        </h3>
        <p className="text-[11px] text-[#A0A8A3] leading-snug line-clamp-2">
          {ad.adDescription}
        </p>
        {isMailto && emailOnly && (
          <div className="text-[10px] font-mono text-[#22C55E] truncate">
            ✉ {emailOnly}
          </div>
        )}
      </div>
      <span className="inline-flex items-center justify-center w-full py-2 px-3 bg-[#22C55E] text-[#0A0D0C] text-[11px] font-bold">
        {ctaText}
      </span>
    </a>
    );
  };

  const renderOpenSpotCard = (key: string, slotNumber: number) => (
    <Link
      key={key}
      href={contextualUrl}
      className="bg-[#16110D] border border-dashed border-[#F97316]/60 hover:border-[#FB923C] p-3 flex flex-col justify-between gap-2.5 group transition-colors min-h-[220px]"
    >
      <div className="w-full aspect-[6/5] bg-[#21150D] border border-[#F97316]/25 flex flex-col items-center justify-center text-center p-2">
        <span className="text-[10px] font-mono uppercase tracking-wider text-[#FDBA74] mb-1">
          {tx(`Espacio ${slotNumber} de 4`, `Slot ${slotNumber} of 4`)}
        </span>
        <span className="text-xs font-bold text-[#FB923C]">300 × 250 px</span>
        <span className="text-[10px] text-[#FDBA74]/85 mt-1">
          {tx('Disponible', 'Available')}
        </span>
      </div>
      <div className="space-y-1">
        <div className="text-xs font-bold text-[#ECEAE4] group-hover:text-[#FB923C]">
          {tx('Tu marca acá', 'Your brand here')}
        </div>
        <p className="text-[11px] text-[#A0A8A3] leading-snug">
          {tx(`Visible en ${sectionInfo.labelEs}`, `Shown in ${sectionInfo.labelEn}`)}
        </p>
      </div>
      <span className="inline-flex items-center justify-center w-full py-2 px-3 bg-[#F97316] group-hover:bg-[#FB923C] text-[#0A0D0C] text-[11px] font-bold transition-colors">
        {tx('Reservar espacio', 'Book spot')}
      </span>
    </Link>
  );

  // Modo tarjeta individual (móvil): muestra 1 solo anuncio o 1 espacio libre en la posición indicada
  if (format !== 'horizontal' && singleSlotIndex !== undefined) {
    const singleAd = feedAds[singleSlotIndex];
    if (singleAd) {
      return (
        <aside
          ref={directBoxRef}
          aria-label={tx('Espacio publicitario', 'Advertisement')}
          data-testid={format === 'in-feed' ? 'ad-slot-in-feed' : 'ad-slot-in-article'}
          data-ad-provider="direct"
          className={`bg-[#121715] text-[#ECEAE4] border border-white/[0.12] rounded-none p-4 flex flex-col justify-between min-h-[250px] [contain:layout_style] ${className}`.trim()}
        >
          <div className="flex items-center justify-between text-[11px] border-b border-white/[0.08] pb-2 mb-3 text-[#8A948E]">
            <span>{tx('Patrocinado', 'Sponsored')}</span>
            <Link href={contextualUrl} className="text-[#22C55E] hover:underline font-medium">
              {tx('Anunciar acá', 'Advertise here')}
            </Link>
          </div>
          {renderNativeAdCard(singleAd)}
        </aside>
      );
    }

    if (
      directAdsLoaded &&
      (feedAds.length > 0 || (!shouldRenderAdsense && !shouldRenderAdsterra))
    ) {
      return (
        <aside
          aria-label={tx('Espacio publicitario disponible', 'Available ad space')}
          data-testid={format === 'in-feed' ? 'ad-slot-in-feed' : 'ad-slot-in-article'}
          data-ad-provider="self-promo"
          className={`bg-[#17120F] text-[#ECEAE4] border border-[#F97316]/45 rounded-none p-4 flex flex-col justify-between min-h-[250px] [contain:layout_style] ${className}`.trim()}
        >
          <div className="flex items-center justify-between text-[11px] border-b border-[#F97316]/20 pb-2 mb-3 text-[#8A948E]">
            <span className="font-semibold text-[#FB923C]">
              {tx(
                `Espacio ${singleSlotIndex + 1}/4 en ${sectionInfo.labelEs}`,
                `Ad spot ${singleSlotIndex + 1}/4 in ${sectionInfo.labelEn}`
              )}
            </span>
            <span className="font-mono text-[#FDBA74]/80">300 × 250 px</span>
          </div>
          {renderOpenSpotCard(`single-open-${singleSlotIndex}`, singleSlotIndex + 1)}
        </aside>
      );
    }

    if (singleSlotIndex > 0) {
      return null;
    }
  }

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
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/[0.06] text-[11px] text-[#8A948E]">
            <span>{tx('Patrocinado por', 'Sponsored by')} <strong className="text-[#ECEAE4] font-semibold">{directAd.advertiserName}</strong></span>
            <Link href={contextualUrl} className="text-[#22C55E] hover:underline font-medium">
              {tx('Anunciar en esta cartelera', 'Book this banner')}
            </Link>
          </div>
          <a
            href={directAd.adTargetUrl || contextualUrl}
            target={(directAd.adTargetUrl || '').startsWith('mailto:') ? undefined : '_blank'}
            rel={(directAd.adTargetUrl || '').startsWith('mailto:') ? 'sponsored' : 'sponsored noopener noreferrer'}
            onClick={(e) => handleAdLinkClick(e, directAd, directAd.adTargetUrl || contextualUrl)}
            className="block group cursor-pointer"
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

    // Grilla 4x1 de anuncios nativos en listados y artículos (4 juntos en fila)
    const emptySlotsCount = Math.max(0, 4 - feedAds.length);
    return (
      <aside
        ref={directBoxRef}
        aria-label={tx('Espacio publicitario', 'Advertisement')}
        data-testid={format === 'in-feed' ? 'ad-slot-in-feed' : 'ad-slot-in-article'}
        data-ad-provider="direct"
        className={`bg-[#121715] text-[#ECEAE4] border border-white/[0.12] rounded-none p-4 sm:p-5 flex flex-col justify-between min-h-[260px] [contain:layout_style] ${className}`.trim()}
      >
        <div className="flex items-center justify-between text-[11px] border-b border-white/[0.08] pb-2.5 mb-3.5 text-[#8A948E]">
          <span>
            {tx(`Patrocinados en ${sectionInfo.labelEs}`, `Sponsored in ${sectionInfo.labelEn}`)}
          </span>
          <Link href={contextualUrl} className="text-[#22C55E] hover:underline font-medium">
            {tx('Anunciar en esta sección', 'Advertise in this section')}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {feedAds.map((ad) => renderNativeAdCard(ad))}
          {Array.from({ length: emptySlotsCount }).map((_, idx) =>
            renderOpenSpotCard(`open-${idx}`, feedAds.length + idx + 1)
          )}
        </div>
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
          className={`mt-6 bg-gradient-to-r from-[#1A120C] via-[#21150D] to-[#1A120C] border border-[#F97316]/45 rounded-none p-4 sm:p-5 [contain:layout_style] ${className}`.trim()}
        >
          <Link
            href={contextualUrl}
            className="flex flex-col md:flex-row items-center justify-between gap-4 group"
          >
            <div className="flex items-center gap-4 w-full md:w-auto">
              {/* Miniatura visual de Cartelera Superior + Pie */}
              <div
                aria-hidden="true"
                className="hidden sm:flex flex-col justify-between w-20 h-14 p-1.5 bg-[#0A0D0C] border border-[#F97316]/30 shrink-0"
              >
                <div className="h-2.5 w-full bg-[#F97316]" />
                <div className="grid grid-cols-3 gap-1 my-1">
                  <div className="h-3 bg-white/[0.08]" />
                  <div className="h-3 bg-white/[0.08]" />
                  <div className="h-3 bg-white/[0.08]" />
                </div>
                <div className="h-2 w-full bg-[#F97316]/80" />
              </div>

              <div className="space-y-1 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 bg-[#F97316]/15 border border-[#F97316]/50 text-[#FB923C] text-[11px] font-semibold">
                    {tx('Cartelera Principal + Pie', 'Top & Footer Billboard')}
                  </span>
                  <span className="text-[11px] font-mono text-[#FDBA74]/80">
                    728×90 PC · 320×100 Móvil
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#ECEAE4] group-hover:text-[#FB923C] transition-colors">
                  {tx(
                    `Destacá tu marca arriba y abajo en ${sectionInfo.labelEs}`,
                    `Feature your brand at the top & footer of ${sectionInfo.labelEn}`
                  )}
                </h3>
                <p className="text-xs text-[#A0A8A3]">
                  {tx(
                    'Doble ubicación simultánea · Pago único por 30, 90, 180 o 365 días con estadísticas en vivo.',
                    'Dual placement · One-time payment for 30, 90, 180 or 365 days with live analytics.'
                  )}
                </p>
              </div>
            </div>

            <span className="w-full md:w-auto text-center px-4 py-2.5 bg-[#F97316] group-hover:bg-[#FB923C] text-[#0A0D0C] text-xs font-bold whitespace-nowrap transition-colors shrink-0">
              {tx('Simular y reservar cartelera', 'Preview & book billboard')}
            </span>
          </Link>
        </aside>
      );
    }

    return (
      <aside
        aria-label={tx('Espacios publicitarios disponibles', 'Available ad spaces')}
        data-testid={format === 'in-feed' ? 'ad-slot-in-feed' : 'ad-slot-in-article'}
        data-ad-provider="self-promo"
        className={`bg-[#17120F] text-[#ECEAE4] border border-[#F97316]/45 rounded-none p-4 sm:p-5 flex flex-col justify-between min-h-[250px] [contain:layout_style] ${className}`.trim()}
      >
        <div className="flex items-center justify-between text-[11px] border-b border-[#F97316]/20 pb-2.5 mb-3.5">
          <span className="font-semibold text-[#FB923C]">
            {tx(
              `4 espacios disponibles en ${sectionInfo.labelEs}`,
              `4 available spots in ${sectionInfo.labelEn}`
            )}
          </span>
          <Link href={contextualUrl} className="text-[#FB923C] hover:underline font-medium">
            {tx('Anunciar en esta sección', 'Advertise in this section')}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, idx) =>
            renderOpenSpotCard(`self-open-${idx}`, idx + 1)
          )}
        </div>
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
