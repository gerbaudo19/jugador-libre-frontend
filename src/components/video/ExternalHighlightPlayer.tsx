'use client';

import React, { useState } from 'react';
import { parseVideoUrl } from '../../lib/videoParser';
import { useLanguage } from '@/context/LanguageContext';
import { AlertTriangle, ExternalLink, Play, RefreshCw } from 'lucide-react';

interface ExternalHighlightPlayerProps {
  url: string;
  title?: string;
  className?: string;
}

export const ExternalHighlightPlayer: React.FC<ExternalHighlightPlayerProps> = ({
  url,
  title,
  className = '',
}) => {
  const { tx } = useLanguage();
  const resolvedTitle = title || tx('Video de Jugadas', 'Highlight Reel');
  const { provider, embedUrl } = parseVideoUrl(url);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  if (!embedUrl || provider === 'unknown' || hasLoadError) {
    return (
      <div className={`p-6 rounded-none bg-[#0E1311] border border-white/[0.09] text-center text-[#A0A8A3] ${className}`}>
        <div className="w-10 h-10 rounded-none bg-[#121715] border border-white/[0.12] flex items-center justify-center text-[#ECEAE4] mx-auto mb-3">
          {hasLoadError ? <AlertTriangle className="w-5 h-5 text-amber-400" /> : <Play className="w-5 h-5 text-[#22C55E]" />}
        </div>
        <p className="font-semibold text-[#ECEAE4] text-sm">
          {hasLoadError
            ? tx(
                'El video externo no pudo cargarse en el reproductor',
                'External video could not be loaded in the embedded player'
              )
            : tx('Reproducción externa requerida', 'External playback required')}
        </p>
        <p className="text-xs text-[#A0A8A3] mt-1 mb-4">
          {hasLoadError
            ? tx(
                'Es posible que el autor haya restringido la inserción o modificado los permisos del video.',
                'The video owner may have restricted embedding or updated privacy permissions.'
              )
            : tx(
                'Este enlace debe visualizarse en el sitio de origen.',
                'This link must be watched directly on the source platform.'
              )}
        </p>
        <div className="inline-flex items-center justify-center gap-2 flex-wrap">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-none border border-white/[0.14] bg-[#121715] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            <span>
              {tx(
                `Abrir enlace en ${provider === 'unknown' ? 'origen' : provider.replace('_', ' ')}`,
                `Open link on ${provider === 'unknown' ? 'source site' : provider.replace('_', ' ')}`
              )}
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          {hasLoadError && (
            <button
              type="button"
              onClick={() => {
                setHasLoadError(false);
                setIframeKey((k) => k + 1);
              }}
              className="px-4 py-2 rounded-none border border-white/[0.14] bg-[#121715] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{tx('Reintentar', 'Retry')}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full overflow-hidden rounded-none bg-[#0A0D0C] border border-white/[0.09] ${className}`}>
      <div className="relative aspect-video w-full">
        <iframe
          key={iframeKey}
          src={embedUrl}
          title={resolvedTitle}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          onError={() => setHasLoadError(true)}
          className="absolute top-0 left-0 w-full h-full border-0"
        />
      </div>
      <div className="px-4 py-2.5 bg-[#0E1311] border-t border-white/[0.09] flex items-center justify-between text-xs text-[#A0A8A3]">
        <span className="font-mono text-xs text-[#ECEAE4] font-medium">
          {tx('Fuente:', 'Source:')} {provider.replace('_', ' ')}
        </span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#ECEAE4] transition-colors flex items-center gap-1.5"
        >
          <span>{tx('Abrir pestaña externa', 'Open in new tab')}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
