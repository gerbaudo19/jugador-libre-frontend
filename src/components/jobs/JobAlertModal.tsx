'use client';

import React, { useState, useEffect } from 'react';
import {
  Bell,
  BellRing,
  X,
  CheckCircle,
  MessageCircle,
  Mail,
  Smartphone,
  Trash2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition } from '@/i18n/football-taxonomy';
import { alertApi, JobAlertItem } from '../../lib/api';

interface JobAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPosition?: string;
  initialState?: string;
}

export function JobAlertModal({
  isOpen,
  onClose,
  initialPosition = '',
  initialState = '',
}: JobAlertModalProps) {
  const { isAuthenticated } = useAuth();
  const { locale, isEn, tx } = useLanguage();

  const [alerts, setAlerts] = useState<JobAlertItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Formulario
  const [title, setTitle] = useState('');
  const [position, setPosition] = useState(initialPosition);
  const [category, setCategory] = useState('');
  const [state, setState] = useState(initialState);
  const [channel, setChannel] = useState<'push' | 'whatsapp' | 'email'>('push');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [pushStatus, setPushStatus] = useState<string>('default');

  const renderAlertPos = (pos?: string | null) => {
    if (!pos) return '';
    if (isEn) {
      if (pos === 'Defensor Central') return 'Center-Back (CB)';
      if (pos === 'Volante Central') return 'Central Midfielder (CM)';
    }
    return translatePosition(pos, locale);
  };

  const loadAlerts = async () => {
    if (!isAuthenticated) return;
    try {
      setLoading(true);
      const res = await alertApi.getMyAlerts();
      if (res.data) {
        setAlerts(res.data);
      }
    } catch (err: any) {
      console.error('Error cargando alertas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAlerts();
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setPushStatus(Notification.permission);
      }
    }
  }, [isOpen, isAuthenticated]);

  if (!isOpen) return null;

  const handleRequestPushPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert(tx('Tu navegador no soporta notificaciones Web Push.', 'Your browser does not support Web Push notifications.'));
      return;
    }
    const perm = await Notification.requestPermission();
    setPushStatus(perm);
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setErrorMsg(
        tx(
          'Debes iniciar sesión para activar tus alertas personalizadas.',
          'Please sign in to activate custom trial alerts.'
        )
      );
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');
      setSuccessMsg('');

      if (channel === 'whatsapp' && !whatsappPhone.trim()) {
        setErrorMsg(
          tx(
            'Por favor ingresa tu número de WhatsApp para recibir las convocatorias.',
            'Please enter your WhatsApp number to receive trial notifications.'
          )
        );
        setSubmitting(false);
        return;
      }

      const generatedTitle =
        title.trim() ||
        `${position ? renderAlertPos(position) : tx('Cualquier Posición', 'Any Position')}${
          state ? tx(` en ${state}`, ` in ${state}`) : ''
        }${category ? ` (${category})` : ''}`;

      await alertApi.create({
        title: generatedTitle,
        target_position: position || undefined,
        category: category || undefined,
        state: state || undefined,
        notification_channel: channel,
        whatsapp_phone: channel === 'whatsapp' ? whatsappPhone : undefined,
      });

      setSuccessMsg(
        tx(
          'Alerta creada con éxito. Te avisaremos cuando haya convocatorias activas.',
          'Alert created successfully. We will notify you when matching trials go live.'
        )
      );
      setTitle('');
      await loadAlerts();
    } catch (err: any) {
      setErrorMsg(err.message || tx('No se pudo crear la alerta.', 'Could not create alert.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAlert = async (id: string) => {
    try {
      await alertApi.delete(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch (err: any) {
      console.error('Error eliminando alerta:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-[#121715] border border-white/[0.12] text-[#ECEAE4] rounded-none w-full max-w-lg overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/[0.09] flex items-center justify-between bg-[#0E1311]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-none bg-[#121715] text-[#A0A8A3] border border-white/[0.12] flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <h3 className="jl-display text-lg font-bold text-[#ECEAE4] tracking-[-0.03em]">
                {tx('Alertas de convocatorias', 'Trial & Opportunity Alerts')}
              </h3>
              <p className="text-xs text-[#A0A8A3]">
                {tx('Recibe aviso inmediato cuando se publiquen pruebas', 'Get instant notifications when new trials are posted')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-none text-[#6D7671] hover:text-[#ECEAE4] hover:bg-[#161D1A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {!isAuthenticated ? (
            <div className="p-5 bg-[#0E1311] border border-amber-400/30 rounded-none text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
              <p className="text-sm text-[#ECEAE4] font-semibold">
                {tx(
                  'Inicia sesión en Jugador Libre para guardar alertas automáticas en tu cuenta.',
                  'Sign in to Jugador Libre to save automated alerts to your account.'
                )}
              </p>
              <a
                href="/login"
                className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors inline-flex"
              >
                {tx('Iniciar sesión', 'Sign in')}
              </a>
            </div>
          ) : (
            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Posición en la cancha', 'Playing position')}
                  </label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="form-select text-xs w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  >
                    <option value="">{tx('Todas las posiciones', 'All Positions')}</option>
                    <option value="Arquero">{renderAlertPos('Arquero')}</option>
                    <option value="Defensor Central">{renderAlertPos('Defensor Central')}</option>
                    <option value="Lateral Derecho">{renderAlertPos('Lateral Derecho')}</option>
                    <option value="Lateral Izquierdo">{renderAlertPos('Lateral Izquierdo')}</option>
                    <option value="Volante Central">{renderAlertPos('Volante Central')}</option>
                    <option value="Volante Mixto">{renderAlertPos('Volante Mixto')}</option>
                    <option value="Enganche / Mediapunta">{renderAlertPos('Enganche / Mediapunta')}</option>
                    <option value="Extremo Derecho">{renderAlertPos('Extremo Derecho')}</option>
                    <option value="Extremo Izquierdo">{renderAlertPos('Extremo Izquierdo')}</option>
                    <option value="Delantero Centro">{renderAlertPos('Delantero Centro')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Categoría / año (ej. 2006, 2008)', 'Age group / birth year (e.g. 2006, 2008)')}
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder={tx('Ej: 2005-2008 o Reserva', 'e.g. 2005-2008 or Reserves')}
                    className="form-control text-xs w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Provincia o zona', 'State, province or region')}
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder={tx(
                    'Ej: Córdoba, Buenos Aires, Santa Fe (o vacío para todo el país)',
                    'e.g. Buenos Aires, Córdoba, Madrid (or leave blank for nationwide)'
                  )}
                  className="form-control text-xs w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1.5">
                  {tx('¿Por qué medio te avisamos?', 'How should we notify you?')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setChannel('push')}
                    className={`p-3 rounded-none border text-xs flex flex-col items-center gap-1.5 transition-colors ${
                      channel === 'push'
                        ? 'border-[#22C55E] bg-[#161D1A] text-[#ECEAE4] font-bold'
                        : 'border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A]'
                    }`}
                  >
                    <Smartphone className={`w-4 h-4 ${channel === 'push' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
                    <span>Web Push</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel('whatsapp')}
                    className={`p-3 rounded-none border text-xs flex flex-col items-center gap-1.5 transition-colors ${
                      channel === 'whatsapp'
                        ? 'border-[#22C55E] bg-[#161D1A] text-[#ECEAE4] font-bold'
                        : 'border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A]'
                    }`}
                  >
                    <MessageCircle className={`w-4 h-4 ${channel === 'whatsapp' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel('email')}
                    className={`p-3 rounded-none border text-xs flex flex-col items-center gap-1.5 transition-colors ${
                      channel === 'email'
                        ? 'border-[#22C55E] bg-[#161D1A] text-[#ECEAE4] font-bold'
                        : 'border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A]'
                    }`}
                  >
                    <Mail className={`w-4 h-4 ${channel === 'email' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
                    <span>Email</span>
                  </button>
                </div>
              </div>

              {channel === 'whatsapp' && (
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Número de WhatsApp con código de país', 'WhatsApp number with country code')}
                  </label>
                  <input
                    type="tel"
                    value={whatsappPhone}
                    onChange={(e) => setWhatsappPhone(e.target.value)}
                    placeholder="+54 9 11 1234-5678"
                    className="form-control text-xs w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>
              )}

              {channel === 'push' && pushStatus !== 'granted' && (
                <div className="p-3 bg-[#0E1311] border border-white/[0.09] rounded-none flex items-center justify-between gap-3 text-xs text-[#A0A8A3]">
                  <span>{tx('Habilita las notificaciones en tu navegador', 'Enable notifications in your browser')}</span>
                  <button
                    type="button"
                    onClick={handleRequestPushPermission}
                    className="px-3 py-1.5 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs shrink-0 transition-colors"
                  >
                    {tx('Activar push', 'Enable push')}
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-[#0E1311] border border-rose-400/40 rounded-none text-xs text-rose-400">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="p-3 bg-[#0E1311] border border-[#22C55E]/40 rounded-none text-xs text-[#ECEAE4] flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0 text-[#22C55E]" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{tx('Creando alerta...', 'Creating alert...')}</span>
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4" />
                    <span>{tx('Crear alerta de convocatoria', 'Create trial alert')}</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Mis Alertas Existentes */}
          {isAuthenticated && (
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <h4 className="text-[11px] font-mono uppercase tracking-wider text-[#6D7671] font-bold tabular-nums">
                {tx('Tus alertas activas', 'Your active alerts')} ({alerts.length})
              </h4>

              {loading ? (
                <div className="text-center py-4 text-xs text-[#6D7671] flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#22C55E]" />
                  <span>{tx('Cargando tus alertas...', 'Loading your alerts...')}</span>
                </div>
              ) : alerts.length === 0 ? (
                <p className="text-xs text-[#6D7671]">
                  {tx('No tienes alertas creadas aún.', 'You have no alerts created yet.')}
                </p>
              ) : (
                <div className="divide-y divide-white/[0.08] border border-white/[0.09] bg-[#0E1311]">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="p-3.5 flex items-center justify-between gap-3 text-xs hover:bg-[#161D1A] transition-colors"
                    >
                      <div>
                        <div className="font-bold text-[#ECEAE4]">{alert.title}</div>
                        <div className="text-[11px] text-[#A0A8A3] font-mono mt-0.5">
                          {tx('Canal:', 'Channel:')}{' '}
                          <span className="uppercase text-[#22C55E]">{alert.notification_channel}</span>
                          {alert.target_position &&
                            ` · ${tx('Posición:', 'Position:')} ${renderAlertPos(alert.target_position)}`}
                          {alert.state && ` · ${alert.state}`}
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteAlert(alert.id)}
                        className="p-1.5 text-[#6D7671] hover:text-rose-400 transition-colors"
                        title={tx('Eliminar alerta', 'Delete alert')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
