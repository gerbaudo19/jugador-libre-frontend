'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { contactApi } from '@/lib/api';
import {
  Send,
  CheckCircle2,
  AlertTriangle,
  Mail,
  MessageSquare,
  ArrowLeft,
} from 'lucide-react';

const REASONS = [
  {
    value: 'problema_tecnico',
    es: 'Problema técnico o error en la página',
    en: 'Technical issue or website bug',
  },
  {
    value: 'cuenta_ficha',
    es: 'Problema con mi cuenta o ficha (Jugador / DT / Club)',
    en: 'Account or profile issue (Player / Coach / Club)',
  },
  {
    value: 'club_convocatoria',
    es: 'Verificación de club o convocatoria',
    en: 'Club verification or trial listing',
  },
  {
    value: 'propuesta_comercial',
    es: 'Propuesta comercial / Alianza / Sponsor',
    en: 'Business proposal / Partnership / Sponsor',
  },
  {
    value: 'publicidad',
    es: 'Publicidad en Jugador Libre',
    en: 'Advertising on Jugador Libre',
  },
  {
    value: 'sugerencia',
    es: 'Sugerencia o nueva función',
    en: 'Suggestion or feature request',
  },
  {
    value: 'otro',
    es: 'Otro motivo',
    en: 'Other reason',
  },
] as const;

export function ContactoClientView() {
  const { isEn, tx } = useLanguage();
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState<string>('problema_tecnico');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot anti-spam
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      if (!name) {
        const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
        setName(fullName || user.organization_name || '');
      }
      if (!email && user.email) {
        setEmail(user.email);
      }
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSentOk(false);

    if (name.trim().length < 2) {
      setError(tx('Ingresá tu nombre (mínimo 2 caracteres).', 'Please enter your name (min 2 characters).'));
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(tx('Ingresá un correo electrónico válido para poder responderte.', 'Please enter a valid email address so we can reply.'));
      return;
    }
    if (message.trim().length < 10) {
      setError(tx('Contanos un poco más en el mensaje (mínimo 10 caracteres).', 'Please write a few more details (min 10 characters).'));
      return;
    }

    try {
      setSending(true);
      await contactApi.sendMessage({
        name: name.trim(),
        email: email.trim(),
        reason,
        message: message.trim(),
        website,
      });
      setSentOk(true);
      setMessage('');
    } catch (err: any) {
      setError(
        err.message ||
          tx(
            'No pudimos enviar tu mensaje en este momento. Probá nuevamente o escribinos a soportejugadorlibre@gmail.com.',
            'We could not send your message right now. Please try again or email soportejugadorlibre@gmail.com.'
          )
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.09] pb-6">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#22C55E] block mb-1">
              {tx('Contacto directo · Sin registro', 'Direct contact · No sign-up required')}
            </span>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx('Escribinos un mensaje', 'Send us a message')}
            </h1>
            <p className="text-xs sm:text-sm text-[#A0A8A3] mt-1">
              {tx(
                '¿Tenés un problema técnico, consulta con tu ficha, propuesta comercial o sugerencia? Elegí el motivo y te respondemos directo a tu correo.',
                'Having a technical issue, profile question, business proposal, or suggestion? Choose a topic and we will reply directly to your email.'
              )}
            </p>
          </div>
          <Link
            href="/"
            className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#A0A8A3]" />
            <span>{tx('Volver al inicio', 'Back to home')}</span>
          </Link>
        </div>

        {sentOk && (
          <div
            data-testid="contact-success-alert"
            className="p-5 bg-[#121715] border border-[#22C55E]/40 text-[#ECEAE4] flex items-start gap-3"
          >
            <CheckCircle2 className="w-5 h-5 text-[#22C55E] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#ECEAE4]">
                {tx('¡Mensaje enviado con éxito!', 'Message sent successfully!')}
              </p>
              <p className="text-xs text-[#A0A8A3] leading-relaxed">
                {tx(
                  'Recibimos tu consulta y te vamos a responder lo antes posible al correo que nos dejaste.',
                  'We received your message and will reply as soon as possible to your email address.'
                )}
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            data-testid="contact-error-alert"
            className="p-4 bg-[#241114] border border-rose-500/40 text-rose-200 text-sm flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-[#121715] border border-white/[0.09] p-6 sm:p-8 space-y-5"
        >
          {/* Honeypot oculto para bots */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            style={{
              position: 'absolute',
              left: '-9999px',
              width: '1px',
              height: '1px',
              opacity: 0,
              pointerEvents: 'none',
            }}
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#ECEAE4] mb-1.5">
                {tx('Tu nombre *', 'Your name *')}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={tx('Ej: Juan Pérez o Club Atlético...', 'e.g. John Doe or Club Name')}
                className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#ECEAE4] mb-1.5">
                {tx('Tu correo para responderte *', 'Your email address *')}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tx('tu@email.com', 'you@email.com')}
                className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#ECEAE4] mb-1.5">
              {tx('Motivo de contacto *', 'Reason for contacting *')}
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
            >
              {REASONS.map((r) => (
                <option key={r.value} value={r.value} className="bg-[#0E1311] text-[#ECEAE4]">
                  {isEn ? r.en : r.es}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#ECEAE4] mb-1.5">
              {tx('Mensaje *', 'Message *')}
            </label>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={tx(
                'Contanos en detalle qué necesitás, el problema que encontraste o tu propuesta...',
                'Tell us in detail what you need, the issue you found, or your proposal...'
              )}
              className="form-control !rounded-none !bg-[#0E1311] !border-white/15 focus:!border-[#22C55E] !text-[#ECEAE4]"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full py-3.5 px-5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>
              {sending
                ? tx('Enviando mensaje...', 'Sending message...')
                : tx('Enviar mensaje directo', 'Send direct message')}
            </span>
          </button>
        </form>

        {/* Canales alternativos */}
        <div className="bg-[#121715] border border-white/[0.09] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A0A8A3]">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-[#22C55E] shrink-0" />
            <span>
              {tx('También podés escribirnos por redes o correo:', 'You can also reach us on social or email:')}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="mailto:soportejugadorlibre@gmail.com"
              className="inline-flex items-center gap-1.5 text-[#ECEAE4] hover:text-[#22C55E] underline underline-offset-4"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>soportejugadorlibre@gmail.com</span>
            </a>
            <a
              href="https://www.instagram.com/jugadorlibre.arg/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#ECEAE4] hover:text-[#22C55E] underline underline-offset-4"
            >
              @jugadorlibre.arg
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
