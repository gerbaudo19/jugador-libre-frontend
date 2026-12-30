'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { AlertTriangle, ArrowRight } from 'lucide-react';

export function LoginClientView() {
  const router = useRouter();
  const { login } = useAuth();
  const { tx } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError(tx('Por favor, ingresa tu correo y contraseña.', 'Please enter your email and password.'));
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await login(email, password);
      // Redirección exitosa según rol
      router.push(response.redirectTo || '/');
    } catch (err: any) {
      // CA 1.2.2: Mensaje genérico sin filtrar existencia de correo
      setError(err.message || tx('Credenciales incorrectas', 'Invalid credentials'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 min-h-[calc(100dvh-4rem)] bg-[#0A0D0C] text-[#ECEAE4] flex items-stretch">
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 border-x border-white/10">
        {/* Columna Editorial Izquierda */}
        <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden border-r border-white/10 bg-[#0E1311] flex-col justify-between p-12">
          <img
            src="/images/editorial/cancha-potrero.jpg"
            alt={tx('Fútbol formativo y profesional en Argentina', 'Youth and professional football in Argentina')}
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-[#0A0D0C]/55" />

          <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-5 text-xs font-mono text-[#ECEAE4]/80">
            <span>{tx('JUGADOR LIBRE / ACCESO', 'JUGADOR LIBRE / SIGN IN')}</span>
            <span>{tx('RED ABIERTA DE FÚTBOL', 'OPEN FOOTBALL NETWORK')}</span>
          </div>

          <div className="relative z-10 max-w-md space-y-5 pt-24">
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9AA39E]">
              {tx('Plataforma deportiva directa', 'Direct football recruitment platform')}
            </p>
            <h2 className="jl-display text-4xl xl:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
              {tx(
                'Tu trayectoria, tus videos y tu próximo club en un solo lugar.',
                'Your career history, highlight reels, and next club in one place.'
              )}
            </h2>
            <p className="text-base text-[#ECEAE4]/80 leading-relaxed">
              {tx(
                'Ingreso unificado para futbolistas libres, integrantes de cuerpo técnico, clubes y secretarías de captación.',
                'Unified sign-in for free-agent players, coaching staff, clubs, and scouting departments.'
              )}
            </p>
          </div>

          <div className="relative z-10 pt-8 border-t border-white/15 flex items-center justify-between text-xs text-[#9AA39E]">
            <span>{tx('Sin intermediación comercial', 'Zero commercial intermediaries')}</span>
            <span>{tx('100% gratuito para futbolistas', '100% free for players')}</span>
          </div>
        </div>

        {/* Columna Formulario Derecha */}
        <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-[#0A0D0C]">
          <div className="w-full max-w-md bg-[#121715] border border-white/10 rounded-none p-7 sm:p-10 text-[#ECEAE4]">
            <div className="mb-8 pb-6 border-b border-white/10">
              <p className="text-xs font-mono uppercase tracking-[0.12em] text-[#9AA39E] mb-2">
                {tx('Credenciales de acceso', 'Sign-in credentials')}
              </p>
              <h1 className="jl-display text-3xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
                {tx('Iniciar sesión', 'Sign in')}
              </h1>
              <p className="text-[15px] text-[#9AA39E] mt-2 leading-relaxed">
                {tx(
                  'Acceso unificado para futbolistas, cuerpo técnico y clubes registrados.',
                  'Unified access for players, coaching staff, and registered clubs.'
                )}
              </p>
            </div>

            {error && (
              <div
                data-testid="login-error-message"
                className="mb-6 p-4 rounded-none bg-[#241114] border border-rose-500/40 text-rose-200 text-sm flex items-start gap-3"
              >
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-400 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
                  {tx('Correo electrónico', 'Email address')}
                </label>
                <input
                  type="email"
                  required
                  placeholder={tx('tu@email.com', 'you@email.com')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-medium text-[#ECEAE4]">
                    {tx('Contraseña', 'Password')}
                  </label>
                  <Link
                    href="/recuperar-contrasena"
                    className="text-xs text-[#9AA39E] hover:text-[#ECEAE4] underline underline-offset-4 transition-colors"
                  >
                    {tx('¿Olvidaste tu contraseña?', 'Forgot your password?')}
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  placeholder={tx('Contraseña', 'Password')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="jl-btn jl-btn--pitch w-full py-3.5 px-5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none mt-2"
              >
                {isSubmitting ? (
                  <span className="font-mono text-xs">
                    {tx('Validando credenciales...', 'Verifying credentials...')}
                  </span>
                ) : (
                  <>
                    <span>{tx('Entrar al sistema', 'Sign in')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-sm text-[#9AA39E]">
              <span>{tx('¿Aún no tienes cuenta?', "Don't have an account yet?")}</span>
              <Link
                href="/registro"
                className="text-[#ECEAE4] hover:text-[#22C55E] underline underline-offset-4 font-medium transition-colors"
              >
                {tx('Crear cuenta gratis', 'Create free account')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
