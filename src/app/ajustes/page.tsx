'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { playerApi } from '../../lib/api';
import { LanguageSwitcher } from '../../components/layout/LanguageSwitcher';
import {
  Download,
  Trash2,
  Check,
  AlertTriangle,
  ArrowLeft,
  User,
  Lock,
  BookOpen,
  Globe,
  Briefcase,
} from 'lucide-react';

export default function AjustesPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, logout, switchProfileMode } = useAuth();
  const { tx } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [savingConsents, setSavingConsents] = useState(false);
  const [exportingData, setExportingData] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [switchingMode, setSwitchingMode] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [consentDirectoryVisibility, setConsentDirectoryVisibility] = useState(true);
  const [consentClubNotifications, setConsentClubNotifications] = useState(true);
  const [consentDirectWhatsapp, setConsentDirectWhatsapp] = useState(true);
  const [consentImageRights, setConsentImageRights] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      if (user?.role === 'player' || user?.role === 'staff' || user?.role === 'admin') {
        try {
          const res = await playerApi.getMyProfile();
          if (res.data) {
            setConsentDirectoryVisibility(res.data.consent_directory_visibility ?? true);
            setConsentClubNotifications(res.data.consent_club_notifications ?? true);
            setConsentDirectWhatsapp(res.data.consent_direct_whatsapp ?? true);
            setConsentImageRights(res.data.consent_image_rights ?? true);
          } else if (typeof window !== 'undefined') {
            const raw = sessionStorage.getItem('jl_initial_consents');
            if (raw) {
              const parsed = JSON.parse(raw);
              if (typeof parsed.consentDirectoryVisibility === 'boolean')
                setConsentDirectoryVisibility(parsed.consentDirectoryVisibility);
              if (typeof parsed.consentClubNotifications === 'boolean')
                setConsentClubNotifications(parsed.consentClubNotifications);
              if (typeof parsed.consentDirectWhatsapp === 'boolean')
                setConsentDirectWhatsapp(parsed.consentDirectWhatsapp);
              if (typeof parsed.consentImageRights === 'boolean')
                setConsentImageRights(parsed.consentImageRights);
            }
          }
        } catch {
          // Si aún no tiene perfil creado, mantiene valores por defecto
        }
      }
      setLoading(false);
    };

    if (!authLoading) {
      loadSettings();
    }
  }, [authLoading, isAuthenticated, user?.role]);

  const handleSaveConsents = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingConsents(true);
      setMessage(null);

      if (typeof window !== 'undefined') {
        sessionStorage.setItem(
          'jl_initial_consents',
          JSON.stringify({
            consentDirectoryVisibility,
            consentClubNotifications,
            consentDirectWhatsapp,
            consentImageRights,
          })
        );
      }

      await playerApi.updateMyConsents({
        consentDirectoryVisibility,
        consentClubNotifications,
        consentDirectWhatsapp,
        consentImageRights,
      });

      setMessage({
        type: 'success',
        text: tx(
          'Tus preferencias de privacidad y condiciones fueron actualizadas.',
          'Your privacy preferences and consent settings have been updated.'
        ),
      });
    } catch (err: any) {
      setMessage({
        type: 'error',
        text:
          err.message ||
          tx(
            'No se pudieron actualizar las preferencias de privacidad.',
            'Could not update privacy preferences.'
          ),
      });
    } finally {
      setSavingConsents(false);
    }
  };

  const handleExportMyData = async () => {
    try {
      setExportingData(true);
      setMessage(null);
      const res = await playerApi.exportMyData();
      if (res.data) {
        const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `jugador-libre-mis-datos-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setMessage({
          type: 'success',
          text: tx(
            'Se descargó tu paquete de datos personales en formato JSON.',
            'Your personal data package has been downloaded in JSON format.'
          ),
        });
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text:
          err.message ||
          tx(
            'No se pudo exportar la copia de tus datos.',
            'Could not export a copy of your data.'
          ),
      });
    } finally {
      setExportingData(false);
    }
  };

  const handleDeleteMyAccount = async () => {
    if (
      !confirm(
        tx(
          '¿Estás seguro de que deseas eliminar definitivamente tu cuenta y todos tus datos? Esta acción es irreversible.',
          'Are you sure you want to permanently delete your account and all associated data? This action cannot be undone.'
        )
      )
    ) {
      return;
    }

    try {
      setDeletingAccount(true);
      await playerApi.deleteMyAccount();
      await logout();
      window.location.href = '/';
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al eliminar la cuenta.', 'Error deleting account.'),
      });
      setDeletingAccount(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="w-full min-h-[60vh] bg-[#0A0D0C] flex flex-col items-center justify-center text-center p-8 text-[#A0A8A3]">
        <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin mb-3" />
        <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
          {tx('Cargando ajustes de cuenta...', 'Loading account settings...')}
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#121715] border border-white/[0.09] rounded-none p-8 text-center text-[#ECEAE4] space-y-4">
          <Lock className="w-10 h-10 text-[#6D7671] mx-auto" />
          <h1 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Acceso restringido', 'Restricted access')}
          </h1>
          <p className="text-xs text-[#A0A8A3] leading-relaxed">
            {tx(
              'Inicia sesión para gestionar tus preferencias de privacidad, descargar tus datos o eliminar tu cuenta.',
              'Sign in to manage your privacy preferences, download your data, or delete your account.'
            )}
          </p>
          <Link
            href="/login"
            className="w-full py-3 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center justify-center"
          >
            {tx('Iniciar sesión', 'Sign in')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.09] pb-6">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
              {tx('Cuenta y datos personales', 'Account & Personal Data')}
            </span>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx('Ajustes y privacidad', 'Settings & Privacy')}
            </h1>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {tx(
                'Administra tus condiciones de visibilidad, notificaciones, descarga de datos y baja de cuenta.',
                'Manage your directory visibility, notifications, personal data export, and account deletion.'
              )}
            </p>
          </div>

          <Link
            href={
              user?.role === 'scout' || user?.role === 'curator'
                ? '/wizard/perfil-institucional'
                : user?.role === 'staff'
                  ? '/wizard/staff'
                  : '/wizard/ficha-tecnica'
            }
            className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#A0A8A3]" />
            <span>
              {user?.role === 'scout' || user?.role === 'curator'
                ? tx('Volver a mi perfil institucional', 'Back to institutional profile')
                : user?.role === 'staff'
                  ? tx('Volver a mi ficha de Cuerpo Técnico', 'Back to coaching staff profile')
                  : tx('Volver a mi ficha técnica', 'Back to my player profile')}
            </span>
          </Link>
        </div>

        {/* Mensajes de estado */}
        {message && (
          <div
            data-testid="settings-alert-message"
            className={`p-4 rounded-none border bg-[#121715] text-sm flex items-start gap-3 ${
              message.type === 'success'
                ? 'border-[#22C55E]/40 text-[#ECEAE4]'
                : 'border-rose-400/40 text-rose-400'
            }`}
          >
            {message.type === 'success' ? (
              <Check className="w-4 h-4 flex-shrink-0 text-[#22C55E] mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400 mt-0.5" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Preferencia de idioma de la plataforma */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-none bg-[#0E1311] text-[#22C55E] border border-white/[0.12] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#ECEAE4]">
                {tx('Idioma de la plataforma', 'Platform language')}
              </h2>
              <p className="text-xs text-[#A0A8A3] mt-0.5">
                {tx(
                  'Cambia entre Español (ES) e Inglés (EN) en todas las vistas, fichas y artículos.',
                  'Switch between Spanish (ES) and English (EN) across all views, profiles, and guides.'
                )}
              </p>
            </div>
          </div>
          <LanguageSwitcher />
        </div>

        {/* Resumen de la cuenta */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-none bg-[#0E1311] text-[#A0A8A3] border border-white/[0.12] flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#ECEAE4]">
                {user?.first_name
                  ? `${user.first_name} ${user.last_name || ''}`.trim()
                  : user?.organization_name || user?.email}
              </div>
              <div className="text-xs text-[#6D7671] font-mono">{user?.email}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/privacidad"
              className="text-xs font-semibold text-[#A0A8A3] hover:text-[#ECEAE4] underline underline-offset-4 px-2 py-1 transition-colors"
            >
              {tx('Política de privacidad', 'Privacy policy')}
            </Link>
            <span className="text-[#6D7671]">·</span>
            <Link
              href="/terminos"
              className="text-xs font-semibold text-[#A0A8A3] hover:text-[#ECEAE4] underline underline-offset-4 px-2 py-1 transition-colors"
            >
              {tx('Términos y condiciones', 'Terms & conditions')}
            </Link>
          </div>
        </div>

        {/* Cambio de modo de perfil: Futbolista <-> Cuerpo Técnico / DT */}
        {(user?.role === 'player' || user?.role === 'staff') && (
          <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-none bg-[#0E1311] text-[#22C55E] border border-white/[0.12] flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#ECEAE4]">
                  {tx('Tipo de perfil deportivo', 'Sports profile mode')}
                </h2>
                <p className="text-xs text-[#A0A8A3] mt-0.5">
                  {user.role === 'staff'
                    ? tx(
                        'Modo actual: Cuerpo Técnico / DT. Podés cambiar a Ficha de Futbolista cuando lo necesites.',
                        'Current mode: Coaching Staff / Manager. You can switch to Player Profile anytime.'
                      )
                    : tx(
                        'Modo actual: Futbolista. ¿Sos DT, Preparador Físico o Staff? Cambiá al formulario de Cuerpo Técnico en 1 clic.',
                        'Current mode: Player. Coach, Fitness Coach, or Staff? Switch to Coaching Staff form in 1 click.'
                      )}
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="ajustes-switch-role-btn"
              disabled={switchingMode}
              onClick={async () => {
                const target = user.role === 'staff' ? 'player' : 'staff';
                try {
                  setSwitchingMode(true);
                  setMessage(null);
                  const res = await switchProfileMode(target);
                  router.push(res.redirectTo);
                } catch (err: any) {
                  setMessage({
                    type: 'error',
                    text:
                      err.message ||
                      tx('No se pudo cambiar el tipo de perfil.', 'Could not switch profile mode.'),
                  });
                  setSwitchingMode(false);
                }
              }}
              className="px-4 py-2.5 rounded-none border border-[#22C55E]/40 bg-[#0E1311] hover:bg-[#161D1A] text-[#22C55E] text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-60"
            >
              {switchingMode
                ? tx('Cambiando...', 'Switching...')
                : user.role === 'staff'
                  ? tx('Cambiar a Futbolista', 'Switch to Player')
                  : tx('Cambiar a Cuerpo Técnico / DT', 'Switch to Coaching Staff')}
            </button>
          </div>
        )}

        {/* Condiciones y Consentimientos Granulares (Para Jugadores y Cuerpo Técnico) */}
        {(user?.role === 'player' || user?.role === 'staff' || user?.role === 'admin') && (
          <form
            onSubmit={handleSaveConsents}
            className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-8 space-y-5"
          >
            <div className="border-b border-white/[0.08] pb-4">
              <h2 className="jl-display text-lg font-bold text-[#ECEAE4] tracking-[-0.03em]">
                {tx('Preferencias de privacidad y consentimientos', 'Privacy Preferences & Consents')}
              </h2>
              <p className="text-xs text-[#A0A8A3] mt-0.5">
                {tx(
                  'Puedes activar o desactivar en cualquier momento cómo los clubes y reclutadores ven tu perfil y se comunican contigo.',
                  'Enable or disable at any time how clubs and recruiters view your profile and contact you.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="flex items-start gap-3 p-4 rounded-none border border-white/[0.09] bg-[#0E1311] cursor-pointer hover:bg-[#161D1A] transition-colors">
                <input
                  type="checkbox"
                  data-testid="settings-consent-directory"
                  checked={consentDirectoryVisibility}
                  onChange={(e) => setConsentDirectoryVisibility(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded-none accent-[#22C55E] bg-[#121715] border-white/[0.2]"
                />
                <span className="text-xs text-[#A0A8A3] leading-relaxed">
                  <strong className="text-[#ECEAE4] block mb-0.5">
                    {tx('Visibilidad en el directorio de scouting', 'Scouting directory visibility')}
                  </strong>
                  {tx(
                    'Acepto que mis datos deportivos y de rendimiento sean visibles para clubes y reclutadores registrados en la plataforma.',
                    'Allow my sporting and performance attributes to be visible to clubs and recruiters registered on the platform.'
                  )}
                </span>
              </label>

              <label className="flex items-start gap-3 p-4 rounded-none border border-white/[0.09] bg-[#0E1311] cursor-pointer hover:bg-[#161D1A] transition-colors">
                <input
                  type="checkbox"
                  data-testid="settings-consent-notifications"
                  checked={consentClubNotifications}
                  onChange={(e) => setConsentClubNotifications(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded-none accent-[#22C55E] bg-[#121715] border-white/[0.2]"
                />
                <span className="text-xs text-[#A0A8A3] leading-relaxed">
                  <strong className="text-[#ECEAE4] block mb-0.5">
                    {tx('Notificaciones de ofertas e invitaciones', 'Trial alerts & application updates')}
                  </strong>
                  {tx(
                    'Acepto recibir notificaciones sobre pruebas, convocatorias y actualizaciones de mis postulaciones.',
                    'Receive notifications regarding open trials, club offers, and status updates on my applications.'
                  )}
                </span>
              </label>

              <label className="flex items-start gap-3 p-4 rounded-none border border-white/[0.09] bg-[#0E1311] cursor-pointer hover:bg-[#161D1A] transition-colors">
                <input
                  type="checkbox"
                  data-testid="settings-consent-whatsapp"
                  checked={consentDirectWhatsapp}
                  onChange={(e) => setConsentDirectWhatsapp(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded-none accent-[#22C55E] bg-[#121715] border-white/[0.2]"
                />
                <span className="text-xs text-[#A0A8A3] leading-relaxed">
                  <strong className="text-[#ECEAE4] block mb-0.5">
                    {tx('Contacto directo por WhatsApp', 'Direct WhatsApp contact')}
                  </strong>
                  {tx(
                    'Autorizo a que los clubes y reclutadores autenticados puedan contactarme directamente por WhatsApp desde mi ficha.',
                    'Authorize authenticated clubs and scouts to message me directly via WhatsApp from my profile.'
                  )}
                </span>
              </label>

              <label className="flex items-start gap-3 p-4 rounded-none border border-white/[0.09] bg-[#0E1311] cursor-pointer hover:bg-[#161D1A] transition-colors">
                <input
                  type="checkbox"
                  data-testid="settings-consent-image"
                  checked={consentImageRights}
                  onChange={(e) => setConsentImageRights(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded-none accent-[#22C55E] bg-[#121715] border-white/[0.2]"
                />
                <span className="text-xs text-[#A0A8A3] leading-relaxed">
                  <strong className="text-[#ECEAE4] block mb-0.5">
                    {tx('Cesión de derechos de imagen y videos', 'Image & highlight video display rights')}
                  </strong>
                  {tx(
                    'Autorizo la exhibición no exclusiva de mi foto y videos vinculados con la única finalidad de evaluación deportiva dentro de Jugador Libre.',
                    'Authorize non-exclusive display of my profile photo and linked videos strictly for sporting evaluation within Jugador Libre.'
                  )}
                </span>
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingConsents}
                data-testid="btn-save-consents"
                className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-2 transition-colors"
              >
                {savingConsents ? (
                  <div className="w-4 h-4 border-2 border-[#0A0D0C]/30 border-t-[#0A0D0C] rounded-full animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>
                  {savingConsents
                    ? tx('Guardando...', 'Saving...')
                    : tx('Guardar preferencias de privacidad', 'Save privacy preferences')}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Manuales y Guías Oficiales de la Plataforma */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-none bg-[#0E1311] text-[#A0A8A3] border border-white/[0.12] flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
                  {tx('Manuales y guías oficiales de la plataforma', 'Official Platform Guides & Manuals')}
                </h3>
                <p className="text-xs text-[#A0A8A3] mt-0.5 max-w-xl leading-relaxed">
                  {tx(
                    'Consultá las guías paso a paso para Futbolistas Libres, Staff Técnico y Clubes / Reclutadores. Aprendé cómo armar tu perfil, postularte y publicar búsquedas oficiales.',
                    'Browse step-by-step guides for Free Agents, Coaching Staff, and Clubs / Scouts. Learn how to build your profile, apply to trials, and publish official listings.'
                  )}
                </p>
              </div>
            </div>

            <Link
              href="/ayuda"
              className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0 self-start sm:self-center"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Ver manuales y preguntas frecuentes', 'View guides & FAQ')}</span>
            </Link>
          </div>
        </div>

        {/* Descarga de Datos y Eliminación de Cuenta */}
        <div className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div className="space-y-1">
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
                {tx('Descargar copia de mis datos', 'Download a copy of my data')}
              </h3>
              <p className="text-xs text-[#A0A8A3] max-w-xl leading-relaxed">
                {tx(
                  'Obtén en cualquier momento un archivo estructurado en formato JSON con toda la información asociada a tu cuenta, perfil y postulaciones.',
                  'Export a structured JSON file at any time containing all data associated with your account, sporting profile, and applications.'
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportMyData}
              disabled={exportingData}
              data-testid="btn-export-my-data"
              className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>
                {exportingData
                  ? tx('Generando JSON...', 'Generating JSON...')
                  : tx('Descargar mis datos (JSON)', 'Download my data (JSON)')}
              </span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="jl-display text-base font-bold text-rose-400 tracking-[-0.02em]">
                {tx('Eliminar cuenta y datos', 'Delete account & data')}
              </h3>
              <p className="text-xs text-[#A0A8A3] max-w-xl leading-relaxed">
                {tx(
                  'Solicita la baja definitiva e inmediata de tu cuenta, ficha técnica, historial deportivo, videos y postulaciones. Esta acción no se puede deshacer.',
                  'Request immediate and permanent deletion of your account, player profile, career history, videos, and applications. This action cannot be undone.'
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={handleDeleteMyAccount}
              disabled={deletingAccount}
              data-testid="btn-delete-my-account"
              className="px-4 py-2 rounded-none border border-rose-400/40 bg-[#0E1311] hover:bg-rose-950/40 text-rose-400 text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {deletingAccount
                  ? tx('Eliminando...', 'Deleting...')
                  : tx('Eliminar cuenta y datos', 'Delete account & data')}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
