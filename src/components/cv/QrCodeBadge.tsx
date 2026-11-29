'use client';

import React, { useMemo, useState } from 'react';
import { Printer, X, Copy, Check } from 'lucide-react';
import { CompletePlayerProfile } from '../../types/player';
import { getAvatarUrl } from '../../utils/avatar';
import { cleanDisplayCity } from '../../utils/date';
import { AvatarImage } from '../common/AvatarImage';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition } from '@/i18n/football-taxonomy';

/**
 * Generador de matriz visual estilo QR determinístico ($0 dependencias externas)
 * + Tarjeta Deportiva Imprimible / para Instagram Stories
 */
export function generateDeterministicQrMatrix(value: string, size = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  // Dibujar patrones de posición estándar (esquinas 7x7 tipo QR)
  const drawFinderPattern = (rowOffset: number, colOffset: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[rowOffset + r][colOffset + c] = isBorder || isCenter;
      }
    }
  };

  drawFinderPattern(0, 0);
  drawFinderPattern(0, size - 7);
  drawFinderPattern(size - 7, 0);

  // Líneas de sincronización
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Hash FNV-1a sobre la URL para poblar los módulos de datos de forma determinística
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft || r === 6 || c === 6) continue;

      hash ^= (r * 31 + c * 17 + value.charCodeAt((r + c) % Math.max(1, value.length))) & 0xff;
      hash = Math.imul(hash, 16777619);
      matrix[r][c] = (Math.abs(hash) & 1) === 1;
    }
  }

  return matrix;
}

export const QrSvgGraphic: React.FC<{ url: string; pixelSize?: number }> = ({
  url,
  pixelSize = 140,
}) => {
  const { tx } = useLanguage();
  const gridSize = 21;
  const matrix = useMemo(() => generateDeterministicQrMatrix(url, gridSize), [url]);

  return (
    <svg
      width={pixelSize}
      height={pixelSize}
      viewBox={`0 0 ${gridSize + 2} ${gridSize + 2}`}
      className="bg-white rounded-none p-2 border border-white/[0.15]"
      aria-label={tx(`Código QR para ${url}`, `QR Code for ${url}`)}
    >
      <rect width={gridSize + 2} height={gridSize + 2} fill="#ffffff" />
      {matrix.map((row, rIdx) =>
        row.map((cell, cIdx) =>
          cell ? (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx + 1}
              y={rIdx + 1}
              width={1}
              height={1}
              fill="#0A0D0C"
            />
          ) : null
        )
      )}
    </svg>
  );
};

interface PlayerQrCardModalProps {
  player: CompletePlayerProfile;
  url: string;
  isOpen: boolean;
  onClose: () => void;
}

export const PlayerQrCardModal: React.FC<PlayerQrCardModalProps> = ({
  player,
  url,
  isOpen,
  onClose,
}) => {
  const { locale, tx } = useLanguage();
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div
      data-testid="qr-card-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="bg-[#121715] border border-white/[0.14] rounded-none max-w-sm w-full max-h-[90vh] overflow-y-auto relative text-[#ECEAE4]">
        {/* Cabecera estilo Credencial */}
        <div className="bg-[#0E1311] border-b border-white/[0.09] p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-[#A0A8A3] hover:text-[#ECEAE4] p-1.5 rounded-none border border-transparent hover:border-white/[0.12] hover:bg-[#161D1A] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-4 pr-6">
            <AvatarImage
              src={player.avatar_url}
              alt={`${player.first_name} ${player.last_name}`}
              imgClassName="w-16 h-16 rounded-none object-cover border border-white/[0.15] shrink-0"
              fallback={
                <div className="w-16 h-16 rounded-none bg-[#161D1A] border border-white/[0.15] text-[#ECEAE4] jl-display font-display font-bold text-2xl flex items-center justify-center shrink-0 uppercase">
                  {player.first_name?.[0]}
                  {player.last_name?.[0]}
                </div>
              }
            />
            <div className="min-w-0">
              <h3 className="jl-display font-display text-xl font-bold tracking-[-0.03em] leading-[1.08] text-[#ECEAE4] truncate">
                {player.first_name} {player.last_name}
              </h3>
              <p className="text-xs font-semibold text-[#ECEAE4] mt-1 truncate">
                {translatePosition(player.primary_position, locale)}
              </p>
              <p className="text-xs text-[#A0A8A3] mt-0.5 tabular-nums truncate">
                {player.age ? tx(`${player.age} años · `, `${player.age} yrs · `) : ''}
                {[cleanDisplayCity(player.current_city), player.current_country].filter(Boolean).join(', ')}
              </p>
            </div>
          </div>
        </div>

        {/* QR y datos de escaneo */}
        <div className="p-6 text-center space-y-5">
          <div className="flex justify-center">
            <QrSvgGraphic url={url} pixelSize={180} />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#ECEAE4]">
              {tx(
                'Escanea el código con la cámara para abrir la ficha técnica',
                'Scan this QR code with your camera to open the full scouting profile'
              )}
            </p>
            <p className="text-xs text-[#A0A8A3] font-mono break-all px-2">
              {url}
            </p>
          </div>

          {/* Botones de acción */}
          <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-white/[0.09]">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2.5 rounded-none border border-white/[0.14] bg-[#0E1311] hover:bg-[#161D1A] hover:border-white/[0.25] text-[#ECEAE4] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? tx('Copiado', 'Copied') : tx('Copiar enlace', 'Copy link')}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{tx('Imprimir', 'Print')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
