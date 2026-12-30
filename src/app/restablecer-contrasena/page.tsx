'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '../../lib/api';
import { useLanguage } from '@/context/LanguageContext';
import { Lock, Check, AlertTriangle, ArrowRight } from 'lucide-react';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const { tx } = useLanguage();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasNumber;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError(tx('Falta el token de recuperación en el enlace.', 'Missing recovery token in the link.'));
      return;
    }

    if (!isPasswordValid) {
      setError(
        tx(
          'La nueva contraseña debe cumplir con todos los requisitos de seguridad.',
          'The new password must meet all security requirements.'
        )
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(tx('Las contraseñas no coinciden.', 'Passwords do not match.'));
      return;
    }

    setIsSubmitting(true);

    try {
      await authApi.resetPassword({ token, password });
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || tx('Error al restablecer la contraseña.', 'Error resetting password.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-[#121715] border border-white/10 rounded-none p-7 sm:p-10 text-[#ECEAE4]">
      <div className="mb-8 pb-6 border-b border-white/10">
        <p className="text-xs font-mono uppercase tracking-[0.12em] text-[#9AA39E] mb-2">
          {tx('Actualización de clave', 'Password update')}
        </p>
        <h1 className="jl-display text-3xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
          {tx('Nueva contraseña', 'New password')}
        </h1>
        <p className="text-[15px] text-[#9AA39E] mt-2 leading-relaxed">
          {tx(
            'Define tu nueva clave de seguridad para ingresar a Jugador Libre.',
            'Set your new security password to sign in to Jugador Libre.'
          )}
        </p>
      </div>

      {isSuccess ? (
        <div className="space-y-6">
          <div className="p-5 rounded-none bg-[#0A0D0C] border border-[#22C55E]/40 text-[#ECEAE4] text-sm flex items-start gap-3">
            <Check className="w-5 h-5 flex-shrink-0 mt-0.5 text-[#22C55E]" />
            <div className="space-y-1.5">
              <p className="font-semibold text-[#ECEAE4]">
                {tx('Contraseña actualizada', 'Password updated')}
              </p>
              <p className="text-sm text-[#9AA39E] leading-relaxed">
                {tx(
                  'Tu clave ha sido redefinida exitosamente. Ya puedes iniciar sesión con tus nuevas credenciales.',
                  'Your password has been successfully updated. You can now sign in with your new credentials.'
                )}
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/login"
              className="jl-btn jl-btn--pitch w-full py-3.5 px-5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>{tx('Ingresar al sistema', 'Sign in')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {error && (
            <div
              data-testid="reset-error-message"
              className="mb-6 p-4 rounded-none bg-[#241114] border border-rose-500/40 text-rose-200 text-sm flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-400 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {!token && (
            <div className="mb-6 p-4 rounded-none bg-[#241D11] border border-amber-500/40 text-amber-200 text-sm flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" />
              <span className="leading-relaxed">
                {tx(
                  'No se detectó un código de recuperación válido. Solicita un nuevo enlace.',
                  'No valid recovery token was detected. Please request a new reset link.'
                )}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
                {tx('Nueva contraseña', 'New password')}
              </label>
              <input
                type="password"
                required
                placeholder={tx('Mínimo 8 caracteres', 'Minimum 8 characters')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
              />

              <div className="mt-3 p-3.5 bg-[#0A0D0C] border border-white/10 rounded-none space-y-1.5 text-xs">
                <div className={`flex items-center gap-2 ${hasMinLength ? 'text-[#22C55E] font-medium' : 'text-[#9AA39E]'}`}>
                  <Check className="w-3.5 h-3.5" />
                  <span>{tx('Mínimo 8 caracteres', 'Minimum 8 characters')}</span>
                </div>
                <div className={`flex items-center gap-2 ${hasUppercase ? 'text-[#22C55E] font-medium' : 'text-[#9AA39E]'}`}>
                  <Check className="w-3.5 h-3.5" />
                  <span>{tx('Al menos 1 letra mayúscula', 'At least 1 uppercase letter')}</span>
                </div>
                <div className={`flex items-center gap-2 ${hasNumber ? 'text-[#22C55E] font-medium' : 'text-[#9AA39E]'}`}>
                  <Check className="w-3.5 h-3.5" />
                  <span>{tx('Al menos 1 número', 'At least 1 number')}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
                {tx('Confirmar contraseña', 'Confirm password')}
              </label>
              <input
                type="password"
                required
                placeholder={tx('Repite la contraseña', 'Repeat password')}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !token}
              className="jl-btn jl-btn--pitch w-full py-3.5 px-5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
            >
              {isSubmitting ? (
                <span className="font-mono text-xs">{tx('Actualizando...', 'Updating...')}</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{tx('Restablecer contraseña', 'Reset password')}</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <Link
              href="/login"
              className="text-xs text-[#9AA39E] hover:text-[#ECEAE4] transition-colors"
            >
              {tx('Volver al inicio de sesión', 'Back to sign in')}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  const { tx } = useLanguage();
  return (
    <div className="flex-1 min-h-[calc(100dvh-4rem)] bg-[#0A0D0C] text-[#ECEAE4] flex items-center justify-center p-4 sm:p-6 py-12 sm:py-16">
      <Suspense
        fallback={
          <div className="text-center text-[#9AA39E] text-sm">
            {tx('Cargando formulario...', 'Loading form...')}
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
