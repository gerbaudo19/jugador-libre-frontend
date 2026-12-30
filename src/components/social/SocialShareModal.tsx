'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Share2, Check, Copy, X } from 'lucide-react';

interface SocialShareModalProps {
  title: string;
  text: string;
  url: string;
  buttonLabel?: string;
  className?: string;
}

export const SocialShareModal: React.FC<SocialShareModalProps> = ({
  title,
  text,
  url,
  buttonLabel,
  className = '',
}) => {
  const { isEn, tx } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedStory, setCopiedStory] = useState(false);

  const resolvedButtonLabel = (() => {
    if (!buttonLabel) return tx('Compartir Perfil', 'Share Profile');
    if (isEn) {
      if (buttonLabel === 'Compartir Perfil' || buttonLabel === 'Compartir Ficha') {
        return 'Share Profile';
      }
      if (buttonLabel === 'Compartir Convocatoria' || buttonLabel === 'Compartir Oferta') {
        return 'Share Listing';
      }
    }
    return buttonLabel;
  })();

  const copyStoryText = async () => {
    try {
      const formatted = tx(
        `${text}\n\nMirá mi ficha y videos acá:\n${url}\n\n#JugadorLibre #FutbolistaLibre #ScoutingDeportivo @jugadorlibre.arg`,
        `${text}\n\nCheck out my player profile & highlight videos here:\n${url}\n\n#JugadorLibre #FreeAgentFootball #FootballScouting @jugadorlibre.arg`
      );
      await navigator.clipboard.writeText(formatted);
      setCopiedStory(true);
      setTimeout(() => setCopiedStory(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  const handleShareClick = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: `${text}\n${url}`,
          url,
        });
        return;
      } catch (err) {
        // Fallback modal si el usuario cancela o no soporta
      }
    }
    setIsOpen(true);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Error al copiar al portapapeles', err);
    }
  };

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${text}\n\n`);
  const hashtags = tx('JugadorLibre,PruebasDeFutbol', 'JugadorLibre,FreeAgentFootball');

  return (
    <>
      <button
        type="button"
        data-testid="share-profile-btn"
        onClick={handleShareClick}
        className={`jl-btn jl-btn--pitch px-4 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-xs transition-colors inline-flex items-center justify-center gap-2 ${className}`}
      >
        <Share2 className="w-4 h-4" />
        <span>{resolvedButtonLabel}</span>
      </button>

      {isOpen && (
        <div
          data-testid="share-modal-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div className="bg-[#121715] border border-white/15 rounded-none max-w-md w-full max-h-[92dvh] overflow-y-auto p-6 sm:p-8 text-[#ECEAE4] relative">
            <div className="flex justify-between items-center pb-4 mb-5 border-b border-white/10">
              <h3 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                {tx('Difundir ficha deportiva', 'Share sports profile')}
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[#9AA39E] hover:text-[#ECEAE4] p-1.5 rounded-none hover:bg-white/[0.06] transition-colors"
                aria-label={tx('Cerrar', 'Close')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#9AA39E] mb-6 leading-relaxed">
              {tx(
                'Comparte tu perfil y videos de jugadas directamente con directores técnicos, visores y en tus redes:',
                'Share your profile and highlight reels directly with head coaches, scouts, and across your social networks:'
              )}
            </p>

            {/* Botón para Historias de Instagram / Estados */}
            <div className="mb-5">
              <button
                type="button"
                onClick={copyStoryText}
                className="jl-btn jl-btn--pitch w-full py-3 px-4 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedStory && <Check className="w-4 h-4" />}
                <span>
                  {copiedStory
                    ? tx('¡Texto para historias copiado!', 'Story caption copied!')
                    : tx(
                        'Copiar formato para historias de Instagram',
                        'Copy caption for Instagram Stories'
                      )}
                </span>
              </button>
              {copiedStory && (
                <p className="text-xs text-[#ECEAE4] bg-[#0A0D0C] border border-[#22C55E]/40 rounded-none p-3 mt-2.5 text-center leading-relaxed">
                  {tx(
                    'Texto y enlace copiados. Pégalo en tu historia de Instagram o estado de WhatsApp.',
                    'Caption and link copied. Paste it into your Instagram Story or WhatsApp Status.'
                  )}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-6">
              {/* WhatsApp */}
              <a
                href={`https://api.whatsapp.com/send?text=${encodedText}${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="share-whatsapp-link"
                className="py-3 px-3 rounded-none border border-white/15 bg-[#0A0D0C] hover:border-[#22C55E] text-[#ECEAE4] font-medium text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <img
                  src="/images/icons/whatsapp.svg"
                  alt="WhatsApp"
                  className="w-4 h-4 object-contain"
                />
                <span>WhatsApp</span>
              </a>

              {/* X / Twitter */}
              <a
                href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}&hashtags=${hashtags}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="share-twitter-link"
                className="py-3 px-3 rounded-none border border-white/15 bg-[#0A0D0C] hover:border-white/40 text-[#ECEAE4] font-medium text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <img
                  src="/images/icons/x-twitter.svg"
                  alt="X"
                  className="w-4 h-4 object-contain"
                />
                <span>X (Twitter)</span>
              </a>

              {/* Facebook */}
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-3 rounded-none border border-white/15 bg-[#0A0D0C] hover:border-white/40 text-[#ECEAE4] font-medium text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <img
                  src="/images/icons/facebook.svg"
                  alt="Facebook"
                  className="w-4 h-4 object-contain"
                />
                <span>Facebook</span>
              </a>

              {/* LinkedIn */}
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-3 rounded-none border border-white/15 bg-[#0A0D0C] hover:border-white/40 text-[#ECEAE4] font-medium text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <img
                  src="/images/icons/linkedin.svg"
                  alt="LinkedIn"
                  className="w-4 h-4 object-contain"
                />
                <span>LinkedIn</span>
              </a>
            </div>

            {/* Copiar Enlace Directo */}
            <div className="space-y-2 pt-4 border-t border-white/10">
              <label className="block text-xs font-mono uppercase tracking-[0.08em] text-[#9AA39E]">
                {tx('Enlace directo a tu ficha', 'Direct link to your profile')}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={url}
                  className="form-control !rounded-none !bg-[#0E1311] !border-white/15 !text-[#ECEAE4] text-xs font-mono flex-1"
                />
                <button
                  type="button"
                  data-testid="copy-link-btn"
                  onClick={copyToClipboard}
                  className={`px-4 py-2 rounded-none text-xs font-semibold transition-colors ${
                    copied
                      ? 'bg-[#22C55E] text-[#0A0D0C]'
                      : 'border border-white/15 bg-[#0A0D0C] hover:border-white/40 text-[#ECEAE4]'
                  } flex items-center gap-1.5`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{tx('Copiado', 'Copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{tx('Copiar', 'Copy')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
