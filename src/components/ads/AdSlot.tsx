'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import {
  buildAdsterraScriptSrc,
  getAdsenseConfig,
  getAdsterraConfig,
  isAdAllowedOnPathname,
  resolveActiveAdProvider,
} from '@/lib/adsense';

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
  const insRef = useRef<HTMLModElement | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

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
    if (!shouldRenderAdsterra || typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [shouldRenderAdsterra]);

  useEffect(() => {
    if (!shouldRenderAdsense || typeof window === 'undefined') return;
    const el = insRef.current;
    if (!el) return;

    // Evita doble inicialización en React 18 StrictMode o navegaciones rápidas
    if (el.getAttribute('data-adsbygoogle-status')) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Silencia bloqueadores de anuncios del navegador sin afectar la experiencia
    }
  }, [shouldRenderAdsense, resolvedSlotId, pathname]);

  if (!shouldRenderAdsense && !shouldRenderAdsterra) {
    return null;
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
