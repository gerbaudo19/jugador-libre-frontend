'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { Heart, Loader2, ShieldCheck } from 'lucide-react';

const AMOUNTS = [1000, 2500, 5000, 10000];

function DonarFormContent() {
  const searchParams = useSearchParams();
  const { locale, tx } = useLanguage();
  const status = searchParams.get('status');

  const [amount, setAmount] = useState<number>(2500);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const finalAmount = isCustom ? Number(customAmount) || 0 : amount;
  const formatLocale = locale === 'en' ? 'en-US' : 'es-AR';

  const handlePagar = async () => {
    setErrorMsg('');
    if (finalAmount < 100) {
      setErrorMsg(tx('El monto mínimo es de $100', 'Minimum donation amount is $100 ARS'));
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
            `Donación Jugador Libre ($${finalAmount})`,
            `Jugador Libre Donation ($${finalAmount} ARS)`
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
          tx(
            'Error de conexión con el servidor. Intente nuevamente.',
            'Server connection error. Please try again.'
          )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center py-12 sm:py-14 px-4 sm:px-6">
      <div className="w-full max-w-lg bg-[#121715] text-[#ECEAE4] border border-white/10 rounded-none p-7 sm:p-10 space-y-7">
        {status === 'success' && (
          <div className="p-5 rounded-none bg-[#0A0D0C] border border-[#22C55E]/40 text-[#ECEAE4] text-sm space-y-2">
            <p className="font-semibold text-[#22C55E]">
              {tx('¡Donación recibida correctamente!', 'Donation received! Thank you!')}
            </p>
            <p className="text-[#9AA39E] leading-relaxed">
              {tx(
                'Gracias por colaborar con la infraestructura abierta y gratuita de Jugador Libre.',
                'Thank you for supporting the free and open infrastructure of Jugador Libre.'
              )}
            </p>
            <Link
              href="/"
              className="inline-block font-medium underline underline-offset-4 text-[#ECEAE4] hover:text-[#22C55E] transition-colors pt-1"
            >
              {tx('Volver al inicio', 'Back to home')}
            </Link>
          </div>
        )}

        {/* Encabezado arquitectónico */}
        <div className="space-y-3 pb-6 border-b border-white/10">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.12em] text-[#22C55E]">
            <Heart className="w-4 h-4" />
            <span>{tx('Sostenimiento comunitario', 'Community-funded platform')}</span>
          </div>
          <h1 className="jl-display text-3xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
            {tx('Apoyar a Jugador Libre', 'Support Jugador Libre')}
          </h1>
          <p className="text-[15px] text-[#9AA39E] leading-relaxed">
            {tx(
              'Aporte voluntario destinado íntegramente a mantener servidores, verificación de convocatorias y el acceso gratuito para futbolistas de todo el país.',
              'Voluntary contribution dedicated entirely to server hosting, manual trial verification, and keeping the platform 100% free for players everywhere.'
            )}
          </p>
        </div>

        {/* Selector de montos */}
        <div className="space-y-4">
          <label className="block text-xs font-mono uppercase tracking-[0.1em] text-[#9AA39E]">
            {tx('Monto a donar ($ ARS)', 'Donation amount ($ ARS)')}
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            {AMOUNTS.map((val) => {
              const selected = !isCustom && amount === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setIsCustom(false);
                    setAmount(val);
                    setErrorMsg('');
                  }}
                  className={`py-3.5 px-4 rounded-none text-sm font-semibold border transition-colors text-center outline-none cursor-pointer ${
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
              className={`w-full px-4 py-3 text-[15px] rounded-none border outline-none transition-colors ${
                isCustom
                  ? 'border-[#22C55E] bg-[#0E1311] text-[#ECEAE4]'
                  : 'border-white/15 bg-[#0E1311] text-[#ECEAE4] placeholder:text-[#9AA39E] hover:border-white/30'
              }`}
            />
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-300 bg-[#241114] border border-rose-500/40 p-3 rounded-none text-center font-medium">
            {errorMsg}
          </p>
        )}

        {/* Botón Principal Mercado Pago */}
        <div className="pt-2 space-y-3">
          <button
            type="button"
            onClick={handlePagar}
            disabled={loading || finalAmount < 100}
            className="jl-btn jl-btn--pitch w-full py-3.5 px-5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] disabled:opacity-50 text-[#0A0D0C] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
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

          <div className="flex items-center justify-center gap-2 text-xs text-[#9AA39E] pt-1">
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
            <span>
              {tx(
                'Pago seguro procesado a través de Mercado Pago Argentina',
                'Secure payment processed via Mercado Pago Argentina'
              )}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}

export function DonarClientView() {
  const { tx } = useLanguage();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center text-sm text-[#A0A8A3]">
          {tx('Cargando opciones de apoyo...', 'Loading support options...')}
        </div>
      }
    >
      <DonarFormContent />
    </Suspense>
  );
}
