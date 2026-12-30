'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { authApi } from '../../lib/api';
import { useLanguage } from '@/context/LanguageContext';
import { Mail, Check, AlertTriangle, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const { tx } = useLanguage();
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError(tx('Ingresa tu correo electrónico registrado.', 'Please enter your registered email address.'));
      return;
    }

    setIsSubmitting(true);

    try {
      await authApi.forgotPassword({ email });
      setIsSubmitted(true);
    } catch (err: any) {
      setError(err.message || tx('Error al procesar la solicitud.', 'Error processing the request.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 min-h-[calc(100dvh-4rem)] bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center p-4 sm:p-6 py-12 sm:py-16">
      <div className="w-full max-w-md bg-[#121715] border border-white/10 rounded-none p-7 sm:p-10 text-[#ECEAE4]">
        <div className="mb-8 pb-6 border-b border-white/10">
          <p className="text-xs font-mono uppercase tracking-[0.12em] text-[#9AA39E] mb-2">
            {tx('Seguridad de cuenta', 'Account security')}
          </p>
          <h1 className="jl-display text-3xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
            {tx('Recuperar contraseña', 'Reset password')}
          </h1>
          <p className="text-[15px] text-[#9AA39E] mt-2 leading-relaxed">
            {tx(
              'Te enviaremos un enlace temporal con vigencia estricta de 30 minutos.',
              'We will send you a temporary reset link valid for 30 minutes.'
            )}
          </p>
        </div>

        {isSubmitted ? (
          <div className="space-y-6">
            <div className="p-5 rounded-none bg-[#0A0D0C] border border-[#22C55E]/40 text-[#ECEAE4] text-sm flex items-start gap-3">
              <Check className="w-5 h-5 flex-shrink-0 mt-0.5 text-[#22C55E]" />
              <div className="space-y-1.5">
                <p className="font-semibold text-[#ECEAE4]">
                  {tx('Solicitud en proceso', 'Request submitted')}
                </p>
                <p className="text-sm text-[#9AA39E] leading-relaxed">
                  {tx('Si la dirección ', 'If ')}
                  <strong className="text-[#ECEAE4]">{email}</strong>
                  {tx(
                    ' corresponde a una cuenta activa, recibirás un enlace de restablecimiento con ',
                    ' belongs to an active account, you will receive a password reset link '
                  )}
                  <strong className="text-[#ECEAE4]">
                    {tx('validez de 30 minutos', 'valid for 30 minutes')}
                  </strong>
                  .
                </p>
              </div>
            </div>

            <p className="text-xs text-[#9AA39E] leading-relaxed">
              {tx(
                'Verifica tu bandeja de entrada o carpeta de correo no deseado.',
                'Check your inbox or spam/junk folder.'
              )}
            </p>

            <div className="pt-2">
              <Link
                href="/login"
                className="jl-btn jl-btn--pitch w-full py-3.5 px-5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{tx('Volver al inicio de sesión', 'Back to sign in')}</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-6 p-4 rounded-none bg-[#241114] border border-rose-500/40 text-rose-200 text-sm flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-400 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
                  {tx('Correo electrónico registrado', 'Registered email address')}
                </label>
                <input
                  type="email"
                  required
                  placeholder={tx('correo@ejemplo.com', 'email@example.com')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="jl-btn jl-btn--pitch w-full py-3.5 px-5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
              >
                {isSubmitting ? (
                  <span className="font-mono text-xs">
                    {tx('Enviando enlace...', 'Sending link...')}
                  </span>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>{tx('Enviar enlace de recuperación', 'Send recovery link')}</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/10 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-xs text-[#9AA39E] hover:text-[#ECEAE4] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{tx('Volver al inicio de sesión', 'Back to sign in')}</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
