'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Download, Share2, X, Smartphone, Check, Loader2 } from 'lucide-react';
import { CompletePlayerProfile } from '../../types/player';
import { generateDeterministicQrMatrix } from './QrCodeBadge';
import { cleanDisplayCity } from '../../utils/date';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateFoot } from '@/i18n/football-taxonomy';

interface StoryImageGeneratorModalProps {
  player: CompletePlayerProfile;
  url: string;
  isOpen: boolean;
  onClose: () => void;
}

export function StoryImageGeneratorModal({
  player,
  url,
  isOpen,
  onClose,
}: StoryImageGeneratorModalProps) {
  const { locale, tx } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const drawCard = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsGenerating(true);

    const width = 1080;
    const height = 1920;
    canvas.width = width;
    canvas.height = height;

    // 1. Fondo Editorial Deportivo (Obsidian #0A0D0C)
    ctx.fillStyle = '#0A0D0C';
    ctx.fillRect(0, 0, width, height);

    // Retícula arquitectónica sutil
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 2;
    for (let x = 90; x < width; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 120; y < height; y += 240) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Cabecera Institucional Editorial
    ctx.save();
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(width / 2 - 200, 100, 400, 48);

    ctx.fillStyle = '#0A0D0C';
    ctx.font = 'bold 21px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tx('FICHA DE SCOUTING', 'SCOUTING PROFILE'), width / 2, 132);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#ECEAE4';
    ctx.font = '900 62px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '3px';
    ctx.fillText('JUGADOR LIBRE', width / 2, 224);

    ctx.fillStyle = '#A0A8A3';
    ctx.font = '500 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      tx(
        'PLATAFORMA DE BÚSQUEDA DE CLUBES & TALENTO',
        'OPEN TRIALS, CLUB OFFERS & TALENT SCOUTING'
      ),
      width / 2,
      264
    );
    ctx.restore();

    // 3. Marco de Foto del Jugador (Cuadrado arquitectónico)
    const photoBoxY = 320;
    const photoBoxSize = 540;
    const photoBoxX = (width - photoBoxSize) / 2;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 4;
    ctx.strokeRect(photoBoxX - 2, photoBoxY - 2, photoBoxSize + 4, photoBoxSize + 4);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(photoBoxX, photoBoxY, photoBoxSize, photoBoxSize);
    ctx.clip();

    ctx.fillStyle = '#121715';
    ctx.fillRect(photoBoxX, photoBoxY, photoBoxSize, photoBoxSize);

    let imageLoaded = false;
    if (player.avatar_url) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise((resolve, reject) => {
          img.onload = () => resolve(true);
          img.onerror = () => reject();
          img.src = player.avatar_url!;
        });
        ctx.drawImage(img, photoBoxX, photoBoxY, photoBoxSize, photoBoxSize);
        imageLoaded = true;
      } catch {
        imageLoaded = false;
      }
    }

    if (!imageLoaded) {
      const initials = `${player.first_name?.[0] || 'J'}${player.last_name?.[0] || 'L'}`.toUpperCase();
      ctx.fillStyle = '#121715';
      ctx.fillRect(photoBoxX, photoBoxY, photoBoxSize, photoBoxSize);

      ctx.fillStyle = '#ECEAE4';
      ctx.font = 'bold 160px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, photoBoxX + photoBoxSize / 2, photoBoxY + photoBoxSize / 2);
    }
    ctx.restore();

    // 4. Nombre y Posición del Jugador
    const infoStartY = photoBoxY + photoBoxSize + 75;

    ctx.save();
    ctx.fillStyle = '#ECEAE4';
    ctx.font = '900 58px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    const fullName = `${player.first_name} ${player.last_name}`.toUpperCase();
    ctx.fillText(fullName, width / 2, infoStartY);

    ctx.fillStyle = '#22C55E';
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    const primaryPosLabel = player.primary_position
      ? translatePosition(player.primary_position, locale)
      : tx('FUTBOLISTA', 'FOOTBALL PLAYER');
    const secondaryPosLabel = player.secondary_position
      ? translatePosition(player.secondary_position, locale)
      : '';
    const positionText = `${primaryPosLabel}${
      secondaryPosLabel ? ` · ${secondaryPosLabel}` : ''
    }`.toUpperCase();
    ctx.fillText(positionText, width / 2, infoStartY + 50);

    ctx.fillStyle = '#A0A8A3';
    ctx.font = '500 26px system-ui, -apple-system, sans-serif';
    const cleanCity = cleanDisplayCity(player.current_city);
    const locationText = `${cleanCity ? `${cleanCity}, ` : ''}${
      player.current_state ? `${player.current_state}, ` : ''
    }${player.current_country || player.nationality || 'Argentina'}`.toUpperCase();
    ctx.fillText(locationText, width / 2, infoStartY + 95);
    ctx.restore();

    // 5. Grilla de Métricas Biométricas y Técnicas (4 columnas planas)
    const metricsY = infoStartY + 140;
    const metricsBoxWidth = 880;
    const metricsBoxHeight = 160;
    const metricsBoxX = (width - metricsBoxWidth) / 2;

    ctx.save();
    ctx.fillStyle = '#121715';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.fillRect(metricsBoxX, metricsY, metricsBoxWidth, metricsBoxHeight);
    ctx.strokeRect(metricsBoxX, metricsY, metricsBoxWidth, metricsBoxHeight);

    const cols = [
      {
        label: tx('EDAD', 'AGE'),
        value: player.age ? tx(`${player.age} AÑOS`, `${player.age} YRS`) : tx('N/D', 'N/A'),
      },
      {
        label: tx('PIE HÁBIL', 'FOOT'),
        value: translateFoot(player.preferred_foot || 'Derecha', locale).toUpperCase(),
      },
      {
        label: tx('ALTURA', 'HEIGHT'),
        value: player.height_cm ? `${player.height_cm} CM` : tx('N/D', 'N/A'),
      },
      {
        label: tx('PESO', 'WEIGHT'),
        value: player.weight_kg ? `${player.weight_kg} KG` : tx('N/D', 'N/A'),
      },
    ];

    const colWidth = metricsBoxWidth / cols.length;
    cols.forEach((col, idx) => {
      const colCenterX = metricsBoxX + colWidth * idx + colWidth / 2;

      if (idx > 0) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.beginPath();
        ctx.moveTo(metricsBoxX + colWidth * idx, metricsY + 24);
        ctx.lineTo(metricsBoxX + colWidth * idx, metricsY + metricsBoxHeight - 24);
        ctx.stroke();
      }

      ctx.fillStyle = '#6D7671';
      ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(col.label, colCenterX, metricsY + 58);

      ctx.fillStyle = '#ECEAE4';
      ctx.font = '900 30px system-ui, -apple-system, sans-serif';
      ctx.fillText(col.value, colCenterX, metricsY + 112);
    });
    ctx.restore();

    // 6. Área Inferior: Código QR
    const qrSectionY = metricsY + metricsBoxHeight + 60;
    const qrBoxSize = 250;
    const qrBoxX = (width - qrBoxSize) / 2;

    const qrMatrix = generateDeterministicQrMatrix(url);
    const qrGridSize = qrMatrix.length;
    const moduleSize = qrBoxSize / (qrGridSize + 4);

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrBoxX - 16, qrSectionY - 16, qrBoxSize + 32, qrBoxSize + 32);
    ctx.restore();

    ctx.fillStyle = '#000000';
    qrMatrix.forEach((row, rIdx) => {
      row.forEach((cell, cIdx) => {
        if (cell) {
          ctx.fillRect(
            qrBoxX + (cIdx + 2) * moduleSize,
            qrSectionY + (rIdx + 2) * moduleSize,
            Math.ceil(moduleSize),
            Math.ceil(moduleSize)
          );
        }
      });
    });

    ctx.save();
    ctx.fillStyle = '#22C55E';
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      tx(
        'ESCANEÁ EL QR PARA VER VIDEO Y CV COMPLETO',
        'SCAN QR FOR HIGHLIGHT REEL & FULL CV'
      ),
      width / 2,
      qrSectionY + qrBoxSize + 55
    );

    ctx.fillStyle = '#6D7671';
    ctx.font = '600 21px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      tx(
        'jugadorlibre.com · Conectando futbolistas y clubes',
        'jugadorlibre.com · Connecting players & clubs'
      ),
      width / 2,
      qrSectionY + qrBoxSize + 90
    );
    ctx.restore();

    setIsGenerating(false);
    setPreviewUrl(canvas.toDataURL('image/png'));
  }, [player, url, locale, tx]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        drawCard();
      }, 50);
    }
  }, [isOpen, drawCard]);

  if (!isOpen) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const safeName = `${player.first_name}_${player.last_name}`.replace(/\s+/g, '_');
    link.download = `Story_JugadorLibre_${safeName}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], `Story_${player.first_name}.png`, { type: 'image/png' });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: tx(
              `Ficha de ${player.first_name} ${player.last_name}`,
              `${player.first_name} ${player.last_name} — Player Profile`
            ),
            text: tx(
              `¡Mirá mi ficha deportiva en Jugador Libre! Busco club para competir. ${url}`,
              `Check out my football player profile on Jugador Libre! Free agent seeking a club. ${url}`
            ),
          });
        } else {
          navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }
      }, 'image/png');
    } catch {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6">
      <div className="bg-[#121715] text-[#ECEAE4] border border-white/[0.12] rounded-none w-full max-w-lg flex flex-col max-h-[94dvh] overflow-hidden">
        {/* Cabecera */}
        <div className="p-4 sm:p-5 border-b border-white/[0.09] bg-[#0E1311] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-4 h-4 text-[#A0A8A3]" />
            <div>
              <h3 className="jl-display text-sm sm:text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
                {tx(
                  'Generador de story deportiva (1080×1920)',
                  'Player Story Card Generator (1080×1920)'
                )}
              </h3>
              <p className="text-xs text-[#A0A8A3]">
                {tx(
                  'Lista para compartir en Instagram Stories y estados de WhatsApp',
                  'Ready to share on Instagram Stories & WhatsApp Status'
                )}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-[#6D7671] hover:text-[#ECEAE4] rounded-none hover:bg-[#161D1A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Previsualización del lienzo en pantalla */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col items-center justify-center bg-[#0A0D0C]">
          <canvas ref={canvasRef} className="hidden" />

          <div className="relative w-[min(260px,68vw)] aspect-[9/16] max-h-[54dvh] rounded-none border border-white/[0.18] bg-[#0A0D0C] overflow-hidden flex items-center justify-center">
            {isGenerating || !previewUrl ? (
              <div className="flex flex-col items-center gap-2 text-[#A0A8A3]">
                <Loader2 className="w-6 h-6 animate-spin text-[#22C55E]" />
                <span className="text-xs font-mono uppercase tracking-wider">
                  {tx('Renderizando...', 'Rendering...')}
                </span>
              </div>
            ) : (
              <img
                src={previewUrl}
                alt="Story Preview"
                className="w-full h-full object-contain"
              />
            )}
          </div>
          <span className="text-[11px] font-mono text-[#6D7671] mt-3 tabular-nums">
            {tx(
              'Resolución original: 1080 × 1920 px (HD)',
              'Original resolution: 1080 × 1920 px (HD)'
            )}
          </span>
        </div>

        {/* Botones de acción */}
        <div className="p-4 border-t border-white/[0.09] bg-[#0E1311] flex flex-col sm:flex-row items-center gap-2.5">
          <button
            onClick={handleDownload}
            disabled={isGenerating || !previewUrl}
            className="w-full py-3 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            <span>{tx('Descargar story (PNG)', 'Download Story (PNG)')}</span>
          </button>

          <button
            onClick={handleShare}
            disabled={isGenerating || !previewUrl}
            className="w-full sm:w-auto px-4 py-3 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs inline-flex items-center justify-center gap-2 shrink-0 transition-colors disabled:opacity-40"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#22C55E]" />
                <span>{tx('¡Enlace copiado!', 'Link copied!')}</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>{tx('Compartir', 'Share')}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
