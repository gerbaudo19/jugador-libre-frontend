'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Check, AlertTriangle, ShieldCheck, User, Building, Lock, Briefcase } from 'lucide-react';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useAuth();
  const { tx } = useLanguage();

  const [role, setRole] = useState<'player' | 'staff' | 'scout' | ''>('');
  const [accountType, setAccountType] = useState<'player' | 'staff' | 'scout' | ''>('');
  const [playerGender, setPlayerGender] = useState<'masculino' | 'femenino' | ''>('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Consentimientos granulares para el registro (Ley 25.326 / Convenio 108+ / Art. 53 CCyCN)
  const [consentDirectoryVisibility, setConsentDirectoryVisibility] = useState(true);
  const [consentClubNotifications, setConsentClubNotifications] = useState(true);
  const [consentDirectWhatsapp, setConsentDirectWhatsapp] = useState(true);
  const [consentImageRights, setConsentImageRights] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [roleWarning, setRoleWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const urlRole = searchParams.get('rol') || searchParams.get('role');
    const urlTipo = searchParams.get('tipo');

    if (urlTipo === 'staff' || urlRole === 'staff') {
      setRole('staff');
      setAccountType('staff');
    } else if (urlRole === 'player') {
      setRole('player');
      setAccountType('player');
    } else if (urlRole === 'scout') {
      setRole('scout');
      setAccountType('scout');
    }
  }, [searchParams]);

  // Validaciones de contraseña
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasNumber;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRoleWarning(null);

    // Selección obligatoria de tipo de cuenta
    if (!accountType || !role) {
      setRoleWarning(
        tx(
          'Selecciona tu tipo de cuenta (Futbolista, Cuerpo Técnico o Club) para continuar.',
          'Select your account type (Player, Coaching Staff, or Club) to continue.'
        )
      );
      return;
    }

    // Validación de campos mínimos
    if (!email || !password) {
      setError(tx('Todos los campos son obligatorios.', 'All fields are required.'));
      return;
    }

    if ((role === 'player' || role === 'staff') && (!firstName.trim() || !lastName.trim())) {
      setError(tx('Ingresa tu nombre y apellido completos.', 'Please enter your full first and last name.'));
      return;
    }

    if (role === 'player' && !playerGender) {
      setError(
        tx(
          'Selecciona tu rama deportiva (Fútbol Masculino o Fútbol Femenino) para continuar.',
          'Please select your football division (Men’s Football or Women’s Football) to continue.'
        )
      );
      return;
    }

    if ((role === 'player' || role === 'staff') && !consentImageRights) {
      setError(
        tx(
          'Debes aceptar la autorización de uso de imagen deportiva/profesional para crear tu perfil.',
          'You must accept the sports/professional image rights authorization to create your profile.'
        )
      );
      return;
    }

    if (role === 'scout' && !organizationName.trim()) {
      setError(
        tx(
          'Ingresa el nombre del club, academia o entidad de scouting.',
          'Please enter the name of your club, academy, or scouting organization.'
        )
      );
      return;
    }

    if (!isPasswordValid) {
      setError(
        tx(
          'La contraseña no cumple con los requisitos de seguridad establecidos.',
          'The password does not meet the required security rules.'
        )
      );
      return;
    }

    setIsSubmitting(true);

    try {
      if ((role === 'player' || role === 'staff') && typeof window !== 'undefined') {
        try {
          if (accountType === 'staff') {
            window.sessionStorage.setItem('jl_selected_staff_mode', '1');
            window.sessionStorage.removeItem('jl_initial_gender');
          } else {
            window.sessionStorage.removeItem('jl_selected_staff_mode');
            if (playerGender) {
              window.sessionStorage.setItem('jl_initial_gender', playerGender);
            }
          }

          window.sessionStorage.setItem(
            'jl_initial_consents',
            JSON.stringify({
              consentDirectoryVisibility,
              consentClubNotifications,
              consentDirectWhatsapp,
              consentImageRights,
            })
          );
        } catch {
          // Ignorar si sessionStorage no está disponible
        }
      }

      const response = await register({
        role,
        email,
        password,
        firstName: role !== 'scout' ? firstName : undefined,
        lastName: role !== 'scout' ? lastName : undefined,
        organizationName: role === 'scout' ? organizationName : undefined,
      });

      // Redirección adaptada para Staff o rol estándar
      if (accountType === 'staff') {
        router.push('/wizard/staff');
      } else {
        router.push(response.redirectTo);
      }
    } catch (err: any) {
      setError(
        err.message ||
          tx(
            'No fue posible registrar la cuenta. Verifica tus datos.',
            'Could not register the account. Please verify your details.'
          )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#121715] border border-white/10 rounded-none p-6 sm:p-10 text-[#ECEAE4]">
      <div className="mb-8 pb-6 border-b border-white/10">
        <p className="text-xs font-mono uppercase tracking-[0.12em] text-[#9AA39E] mb-2">
          {tx('Alta en la plataforma', 'Platform onboarding')}
        </p>
        <h1 className="jl-display text-3xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
          {tx('Registro de cuenta', 'Create an account')}
        </h1>
        <p className="text-[15px] text-[#9AA39E] mt-2 leading-relaxed">
          {tx(
            'Crea tu acceso oficial en la red abierta de reclutamiento deportivo Jugador Libre.',
            'Create your official account on the Jugador Libre open football recruitment network.'
          )}
        </p>
      </div>

      {error && (
        <div
          data-testid="error-message"
          className="mb-6 p-4 rounded-none bg-[#241114] border border-rose-500/40 text-rose-200 text-sm flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-400 mt-0.5" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {roleWarning && (
        <div
          data-testid="role-warning"
          className="mb-6 p-4 rounded-none bg-[#241D11] border border-amber-500/40 text-amber-200 text-sm flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" />
          <span className="leading-relaxed">{roleWarning}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Selector de Tipo de Usuario */}
        <div>
          <label className="block text-xs font-mono uppercase tracking-[0.1em] text-[#9AA39E] mb-3">
            {tx('Tipo de cuenta', 'Account type')} <span className="text-[#22C55E]">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" data-testid="role-selector">
            <button
              type="button"
              data-testid="role-player-btn"
              onClick={() => {
                setRole('player');
                setAccountType('player');
                setRoleWarning(null);
              }}
              className={`p-4 rounded-none border text-left transition-colors relative ${
                accountType === 'player'
                  ? 'border-[#22C55E] bg-[#0E1311] text-[#ECEAE4]'
                  : 'border-white/10 bg-[#0A0D0C] text-[#9AA39E] hover:border-white/25 hover:text-[#ECEAE4]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <User className={`w-4 h-4 ${accountType === 'player' ? 'text-[#22C55E]' : 'text-[#9AA39E]'}`} />
                {accountType === 'player' && <Check className="w-4 h-4 text-[#22C55E]" />}
              </div>
              <div className="font-semibold text-sm text-[#ECEAE4]">{tx('Futbolista', 'Player')}</div>
              <div className="text-xs text-[#9AA39E] mt-1 leading-snug">
                {tx('Pruebas y clubes', 'Trials & clubs')}
              </div>
            </button>

            <button
              type="button"
              data-testid="role-staff-btn"
              onClick={() => {
                setRole('staff');
                setAccountType('staff');
                setRoleWarning(null);
              }}
              className={`p-4 rounded-none border text-left transition-colors relative ${
                accountType === 'staff'
                  ? 'border-[#22C55E] bg-[#0E1311] text-[#ECEAE4]'
                  : 'border-white/10 bg-[#0A0D0C] text-[#9AA39E] hover:border-white/25 hover:text-[#ECEAE4]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Briefcase className={`w-4 h-4 ${accountType === 'staff' ? 'text-[#22C55E]' : 'text-[#9AA39E]'}`} />
                {accountType === 'staff' && <Check className="w-4 h-4 text-[#22C55E]" />}
              </div>
              <div className="font-semibold text-sm text-[#ECEAE4]">
                {tx('Cuerpo Técnico', 'Coaching Staff')}
              </div>
              <div className="text-xs text-[#9AA39E] mt-1 leading-snug">
                {tx('DT, PF, Analista, Kine', 'Coach, Fitness, Analyst')}
              </div>
            </button>

            <button
              type="button"
              data-testid="role-scout-btn"
              onClick={() => {
                setRole('scout');
                setAccountType('scout');
                setRoleWarning(null);
              }}
              className={`p-4 rounded-none border text-left transition-colors relative ${
                accountType === 'scout'
                  ? 'border-[#22C55E] bg-[#0E1311] text-[#ECEAE4]'
                  : 'border-white/10 bg-[#0A0D0C] text-[#9AA39E] hover:border-white/25 hover:text-[#ECEAE4]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Building className={`w-4 h-4 ${accountType === 'scout' ? 'text-[#22C55E]' : 'text-[#9AA39E]'}`} />
                {accountType === 'scout' && <Check className="w-4 h-4 text-[#22C55E]" />}
              </div>
              <div className="font-semibold text-sm text-[#ECEAE4]">
                {tx('Club / Visor', 'Club / Scout')}
              </div>
              <div className="text-xs text-[#9AA39E] mt-1 leading-snug">
                {tx('Reclutador o entidad', 'Recruiter or club')}
              </div>
            </button>
          </div>
        </div>

        {/* Campos dinámicos según rol */}
        {role === 'player' && (
          <div>
            <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
              {tx('Rama deportiva', 'Football division')} <span className="text-[#22C55E]">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { value: 'masculino', es: 'Fútbol Masculino', en: 'Men’s Football' },
                  { value: 'femenino', es: 'Fútbol Femenino', en: 'Women’s Football' },
                ] as const
              ).map((opt) => {
                const selected = playerGender === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    data-testid={`register-gender-${opt.value}`}
                    onClick={() => {
                      setPlayerGender(opt.value);
                      setError(null);
                    }}
                    className={`py-2.5 px-3 rounded-none border text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                      selected
                        ? 'border-[#22C55E] bg-[#0E1311] text-[#ECEAE4]'
                        : 'border-white/10 bg-[#0A0D0C] text-[#9AA39E] hover:border-white/25 hover:text-[#ECEAE4]'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 text-[#22C55E]" />}
                    <span>{tx(opt.es, opt.en)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {(role === 'player' || role === 'staff') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
                {tx('Nombre', 'First name')} <span className="text-[#22C55E]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={tx('Nombre', 'First name')}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
                {tx('Apellido', 'Last name')} <span className="text-[#22C55E]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={tx('Apellido', 'Last name')}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
              />
            </div>
          </div>
        )}

        {role === 'scout' && (
          <div>
            <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
              {tx('Nombre de la entidad o agencia', 'Club, academy, or agency name')}{' '}
              <span className="text-[#22C55E]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder={tx(
                'Ej. Club Social y Deportivo / Scouting Internacional',
                'e.g. Athletic Football Club / International Scouting'
              )}
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
            />
          </div>
        )}

        {/* Correo Electrónico */}
        <div>
          <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
            {tx('Correo electrónico', 'Email address')} <span className="text-[#22C55E]">*</span>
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

        {/* Contraseña */}
        <div>
          <label className="block text-xs font-medium text-[#ECEAE4] mb-2">
            {tx('Contraseña', 'Password')} <span className="text-[#22C55E]">*</span>
          </label>
          <input
            type="password"
            required
            placeholder={tx('Mínimo 8 caracteres', 'Minimum 8 characters')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
          />

          {/* Requisitos visuales */}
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

        {/* Consentimientos Granulares al registrarse como Jugador o Staff */}
        {role === 'player' && (
          <div className="p-4 rounded-none bg-[#0A0D0C] border border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#ECEAE4]">
              <Lock className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>
                {tx(
                  'Consentimientos de privacidad y visibilidad profesional',
                  'Privacy & professional visibility consents'
                )}
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-[#9AA39E] leading-relaxed">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentDirectoryVisibility}
                  onChange={(e) => setConsentDirectoryVisibility(e.target.checked)}
                  data-testid="checkbox-consent-directory"
                  className="w-4 h-4 mt-0.5 rounded-none accent-[#22C55E] bg-[#0E1311] border-white/20 cursor-pointer"
                />
                <span>
                  <strong className="text-[#ECEAE4]">
                    {tx('Visibilidad en Directorio:', 'Directory Visibility:')}
                  </strong>{' '}
                  {tx(
                    'Acepto que mis datos deportivos/profesionales y portafolio sean visibles para clubes y reclutadores registrados en la plataforma.',
                    'I agree to make my football/professional profile and portfolio visible to clubs and scouts registered on the platform.'
                  )}
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentClubNotifications}
                  onChange={(e) => setConsentClubNotifications(e.target.checked)}
                  data-testid="checkbox-consent-notifications"
                  className="w-4 h-4 mt-0.5 rounded-none accent-[#22C55E] bg-[#0E1311] border-white/20 cursor-pointer"
                />
                <span>
                  <strong className="text-[#ECEAE4]">
                    {tx('Notificaciones e Invitaciones:', 'Notifications & Invitations:')}
                  </strong>{' '}
                  {tx(
                    'Acepto recibir alertas de convocatorias o búsquedas laborales de clubes registrados.',
                    'I agree to receive trial alerts, direct invitations, and vacancy notifications from registered clubs.'
                  )}
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentDirectWhatsapp}
                  onChange={(e) => setConsentDirectWhatsapp(e.target.checked)}
                  data-testid="checkbox-consent-whatsapp"
                  className="w-4 h-4 mt-0.5 rounded-none accent-[#22C55E] bg-[#0E1311] border-white/20 cursor-pointer"
                />
                <span>
                  <strong className="text-[#ECEAE4]">
                    {tx('Contacto por WhatsApp:', 'WhatsApp Contact:')}
                  </strong>{' '}
                  {tx(
                    'Permitir que clubes registrados visualicen mi teléfono de contacto con fines de reclutamiento o contratación.',
                    'Allow registered clubs to view my contact phone number for recruitment or hiring purposes.'
                  )}
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={consentImageRights}
                  onChange={(e) => setConsentImageRights(e.target.checked)}
                  data-testid="checkbox-consent-image"
                  className="w-4 h-4 mt-0.5 rounded-none accent-[#22C55E] bg-[#0E1311] border-white/20 cursor-pointer"
                />
                <span>
                  <strong className="text-[#ECEAE4]">
                    {tx('Derechos de Imagen *:', 'Image Rights *:')}
                  </strong>{' '}
                  {tx(
                    'Autorizo la exhibición gratuita, no exclusiva y revocable de mi foto y enlaces públicos dentro de la plataforma para conectar con clubes.',
                    'I authorize the free, non-exclusive, revocable display of my photo and public video links within the platform to connect with clubs.'
                  )}
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Aviso legal de Términos, Privacidad y Protección de Menores */}
        <div className="p-4 bg-[#0A0D0C] border border-white/10 rounded-none text-xs text-[#9AA39E] leading-relaxed">
          {tx('Al crear tu cuenta confirmas que aceptas los ', 'By creating your account, you agree to the ')}
          <Link href="/terminos" className="text-[#ECEAE4] underline underline-offset-4 hover:text-[#22C55E]">
            {tx('Términos y Condiciones', 'Terms & Conditions')}
          </Link>{' '}
          {tx('y la ', 'and the ')}
          <Link href="/privacidad" className="text-[#ECEAE4] underline underline-offset-4 hover:text-[#22C55E]">
            {tx('Política de Privacidad y Protección de Menores', 'Privacy & Minor Protection Policy')}
          </Link>{' '}
          {tx(
            'de Jugador Libre. Si eres menor de 18 años, necesitarás autorización de tu padre, madre o tutor legal al completar tu ficha técnica.',
            'of Jugador Libre. If you are under 18, parental or legal guardian authorization will be required when completing your player profile.'
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="jl-btn jl-btn--pitch w-full py-3.5 px-5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
        >
          {isSubmitting ? (
            <span className="font-mono text-xs">
              {tx('Guardando registro...', 'Creating account...')}
            </span>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>{tx('Crear cuenta', 'Create account')}</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-sm text-[#9AA39E]">
        <span>{tx('¿Ya tienes cuenta activa?', 'Already have an active account?')}</span>
        <Link href="/login" className="text-[#ECEAE4] hover:text-[#22C55E] underline underline-offset-4 font-medium transition-colors">
          {tx('Iniciar sesión', 'Sign in')}
        </Link>
      </div>
    </div>
  );
}

export function RegistroClientView() {
  const { tx } = useLanguage();

  return (
    <div className="flex-1 min-h-[calc(100dvh-4rem)] bg-[#0A0D0C] text-[#ECEAE4] flex items-stretch">
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 border-x border-white/10">
        {/* Columna Editorial Izquierda */}
        <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden border-r border-white/10 bg-[#0E1311] flex-col justify-between p-12">
          <img
            src="/images/editorial/vestuario-botines.jpg"
            alt={tx('Vestuario y preparación deportiva', 'Locker room and match preparation')}
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-[#0A0D0C]/60" />

          <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-5 text-xs font-mono text-[#ECEAE4]/80">
            <span>{tx('JUGADOR LIBRE / REGISTRO', 'JUGADOR LIBRE / SIGN UP')}</span>
            <span>{tx('FICHA OFICIAL', 'OFFICIAL PROFILE')}</span>
          </div>

          <div className="relative z-10 space-y-5 my-auto py-16">
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9AA39E]">
              {tx('Visibilidad verificable', 'Verifiable visibility')}
            </p>
            <h2 className="jl-display text-4xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
              {tx(
                'Construye tu perfil deportivo con datos reales y contacto directo.',
                'Build your football profile with verified data and direct club contact.'
              )}
            </h2>
            <p className="text-[15px] text-[#ECEAE4]/80 leading-relaxed">
              {tx(
                'Publica biometría, historial de clubes, videos de jugadas y credencial QR para pruebas presenciales o búsquedas abiertas en todo el país.',
                'Publish biometrics, club history, highlight reels, and a QR credential for open trials and club searches nationwide.'
              )}
            </p>
          </div>

          <div className="relative z-10 pt-8 border-t border-white/15 space-y-1 text-xs text-[#9AA39E]">
            <p className="text-[#ECEAE4] font-medium">
              {tx('Protección de datos y menores', 'Data & minor protection')}
            </p>
            <p>
              {tx(
                'Control granular de visibilidad y resguardo conforme a Ley 25.326.',
                'Granular visibility controls and safeguards compliant with Argentine Law 25.326.'
              )}
            </p>
          </div>
        </div>

        {/* Columna Formulario Derecha */}
        <div className="lg:col-span-7 flex items-center justify-center p-4 sm:p-10 lg:p-14 bg-[#0A0D0C]">
          <div className="w-full max-w-xl">
            <Suspense
              fallback={
                <div className="text-center text-[#9AA39E] text-sm py-12">
                  {tx('Cargando formulario...', 'Loading form...')}
                </div>
              }
            >
              <RegisterForm />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
