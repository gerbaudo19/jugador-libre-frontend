'use client';

import React, { useState } from 'react';
import { X, Check, Copy, Share2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition } from '@/i18n/football-taxonomy';

interface JobShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: {
    id: string;
    title: string;
    positionSought: string;
    minAge: number;
    maxAge: number;
    locationCity: string;
    locationCountry: string;
    scout?: {
      organizationName: string;
    };
  };
  isPostCreation?: boolean;
}

export function JobShareModal({ isOpen, onClose, job, isPostCreation = false }: JobShareModalProps) {
  const [copied, setCopied] = useState(false);
  const { locale, tx } = useLanguage();

  if (!isOpen) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://jugadorlibre.com';
  const shareUrl = `${origin}/empleos/${job.id}`;
  const orgName = job.scout?.organizationName || tx('Institución Oficial', 'Official Club');
  const posTranslated = translatePosition(job.positionSought, locale);

  const shareMessage = tx(
    `Convocatoria deportiva abierta: ${orgName} busca ${job.positionSought} (${job.minAge} a ${job.maxAge} años). Lugar: ${job.locationCity}, ${job.locationCountry}. Postulación en Jugador Libre: ${shareUrl}`,
    `Open football opportunity: ${orgName} is recruiting ${posTranslated} (ages ${job.minAge} to ${job.maxAge}). Location: ${job.locationCity}, ${job.locationCountry}. Apply on Jugador Libre: ${shareUrl}`
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
  };

  const handleWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleTwitter = () => {
    const tweet = tx(
      `Convocatoria: ${orgName} busca ${job.positionSought} (${job.minAge}-${job.maxAge} años). ${job.locationCity}, ${job.locationCountry}`,
      `Football Trial / Vacancy: ${orgName} seeks ${posTranslated} (ages ${job.minAge}-${job.maxAge}). ${job.locationCity}, ${job.locationCountry}`
    );
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: tx(`Convocatoria: ${job.title}`, `Football Opportunity: ${job.title}`),
          text: shareMessage,
          url: shareUrl,
        });
      } catch {
        // User cancelled or unsupported
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#121715] border border-white/[0.12] text-[#ECEAE4] rounded-none p-6 sm:p-7 space-y-6 max-h-[92dvh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#6D7671] hover:text-[#ECEAE4] rounded-none hover:bg-[#161D1A] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="pr-8">
          <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
            {tx('Difusión directa', 'Direct Sharing')}
          </span>
          <h2 className="jl-display text-xl sm:text-2xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {isPostCreation
              ? tx('Comparte tu convocatoria', 'Share your listing')
              : tx('Compartir oportunidad deportiva', 'Share football opportunity')}
          </h2>
          <p className="text-xs sm:text-sm text-[#A0A8A3] mt-1">
            {tx(
              'Difunde este anuncio para recibir postulaciones de futbolistas calificados.',
              'Share this listing across your channels to receive applications from qualified candidates.'
            )}
          </p>
        </div>

        {/* Message preview card */}
        <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.09] text-xs text-[#A0A8A3] font-mono whitespace-pre-line leading-relaxed">
          {shareMessage}
        </div>

        {/* Social Buttons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <button
            onClick={handleWhatsApp}
            className="py-2.5 px-3.5 rounded-none border border-[#22C55E]/40 bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <img
              src="/images/icons/whatsapp.svg"
              alt="WhatsApp"
              className="w-4 h-4 object-contain"
            />
            <span>WhatsApp</span>
          </button>

          <button
            onClick={handleTwitter}
            className="py-2.5 px-3.5 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <img
              src="/images/icons/x-twitter.svg"
              alt="X"
              className="w-4 h-4 object-contain"
            />
            <span>{tx('Publicar en X', 'Post on X')}</span>
          </button>

          <button
            onClick={handleFacebook}
            className="py-2.5 px-3.5 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs flex items-center justify-center gap-2 col-span-2 sm:col-span-1 transition-colors"
          >
            <img
              src="/images/icons/facebook.svg"
              alt="Facebook"
              className="w-4 h-4 object-contain"
            />
            <span>Facebook</span>
          </button>
        </div>

        {/* Copy Link Input Section */}
        <div className="pt-3 border-t border-white/[0.08] space-y-2">
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6D7671] font-bold">
            {tx('Enlace directo', 'Direct link')}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs font-mono py-2.5 truncate"
            />
            <button
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors shrink-0 inline-flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{tx('¡Copiado!', 'Copied!')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{tx('Copiar', 'Copy')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
          <button
            onClick={handleNativeShare}
            className="text-xs text-[#A0A8A3] hover:text-[#ECEAE4] font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{tx('Compartir en el dispositivo', 'Share on device')}</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs transition-colors"
          >
            {tx('Cerrar', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}
