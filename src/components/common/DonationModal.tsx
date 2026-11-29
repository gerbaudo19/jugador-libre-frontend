'use client';

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import {
  Heart,
  ShieldCheck,
  X,
  Loader2,
} from 'lucide-react';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUGGESTED_AMOUNTS = [1000, 2500, 5000, 10000];

export function DonationModal({ isOpen, onClose }: DonationModalProps) {
  const { locale, tx } = useLanguage();
  const [selectedAmount, setSelectedAmount] = useState<number>(2500);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const finalAmount = isCustom ? Number(customAmount) || 0 : selectedAmount;
  const formatLocale = locale === 'en' ? 'en-US' : 'es-AR';

  const handleMercadoPagoPayment = async () => {
    setErrorMsg('');
    if (finalAmount < 100) {
      setErrorMsg(
        tx('El monto mínimo para donar es de $100 ARS', 'Minimum donation amount is $100 ARS')
      );
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        typeof window !== 'undefined' && window.location.hostname.includes('jugadorlibre.com')
          ? 'https://api.jugadorlibre.com/api/donations/create-preference'
          : 'http://localhost:4000/api/donations/create-preference';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: finalAmount,
          title: tx(
            `Donación a Jugador Libre ($${finalAmount.toLocaleString('es-AR')})`,
            `Jugador Libre Donation ($${finalAmount.toLocaleString('en-US')} ARS)`
          ),
        }),
      });

      const data = await res.json();
      if (data.success && data.init_point) {
        window.location.href = data.init_point;
      } else {
        setErrorMsg(
          data.message ||
            tx(
              'No se pudo abrir Mercado Pago en este momento.',
              'Could not open Mercado Pago right now.'
            )
        );
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          tx('Error de conexión. Intente nuevamente.', 'Connection error. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-none bg-[#121715] text-[#ECEAE4] border border-white/15 flex flex-col">
        {/* Cabecera */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#0A0D0C]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-none bg-[#121715] text-[#22C55E] border border-white/15 flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </div>
            <div>
              <h3 className="jl-display text-lg font-bold tracking-[-0.02em] text-[#ECEAE4]">
                {tx('Apoyar a Jugador Libre', 'Support Jugador Libre')}
              </h3>
              <p className="text-xs text-[#9AA39E]">
                {tx('Aporte voluntario de servidores', 'Voluntary server hosting contribution')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-none text-[#9AA39E] hover:text-[#ECEAE4] hover:bg-white/[0.06] transition-colors"
            aria-label={tx('Cerrar', 'Close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="p-6 space-y-5">
          <label className="block text-xs font-mono uppercase tracking-[0.1em] text-[#9AA39E]">
            {tx('Selecciona un monto ($ ARS):', 'Select an amount ($ ARS):')}
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            {SUGGESTED_AMOUNTS.map((val) => {
              const selected = !isCustom && selectedAmount === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setIsCustom(false);
                    setSelectedAmount(val);
                    setErrorMsg('');
                  }}
                  className={`py-3 px-3 rounded-none text-sm font-semibold border transition-colors text-center ${
                    selected
                      ? 'border-[#22C55E] bg-[#22C55E] text-[#0A0D0C]'
                      : 'border-white/10 bg-[#0A0D0C] text-[#ECEAE4] hover:border-white/30'
                  }`}
                >
                  ${val.toLocaleString(formatLocale)}
                </button>
              );
            })}
          </div>

          <div>
            <input
              type="number"
              min="100"
              step="100"
              placeholder={tx('Otro monto ($ ARS)', 'Custom amount ($ ARS)')}
              value={customAmount}
              onChange={(e) => {
                setIsCustom(true);
                setCustomAmount(e.target.value);
                setErrorMsg('');
              }}
              onFocus={() => setIsCustom(true)}
              className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4] text-sm"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-300 bg-[#241114] border border-rose-500/40 p-3 rounded-none text-center font-medium">
              {errorMsg}
            </p>
          )}

          {/* Botón Principal Mercado Pago */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleMercadoPagoPayment}
              disabled={loading || finalAmount < 100}
              className="jl-btn jl-btn--pitch w-full py-3.5 px-4 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] disabled:opacity-50 text-[#0A0D0C] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{tx('Conectando con Mercado Pago...', 'Connecting to Mercado Pago...')}</span>
                </>
              ) : (
                <span>
                  {tx(
                    `Donar $${finalAmount.toLocaleString('es-AR')} con Mercado Pago`,
                    `Donate $${finalAmount.toLocaleString('en-US')} ARS via Mercado Pago`
                  )}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-[#9AA39E] pt-1">
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
            <span>
              {tx(
                'Pago seguro procesado por Mercado Pago Argentina',
                'Secure payment processed via Mercado Pago Argentina'
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
