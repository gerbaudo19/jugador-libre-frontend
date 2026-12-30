'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import {
  translatePosition,
  translateFoot,
  translateStaffDepartment,
} from '@/i18n/football-taxonomy';
import { CompletePlayerProfile } from '../../types/player';
import {
  X,
  CheckCircle,
  AlertTriangle,
  User,
  Send,
  ArrowRight,
} from 'lucide-react';

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobTitle: string;
  clubName?: string;
  playerProfile: CompletePlayerProfile | null;
  onConfirmApply: (coverMessage?: string) => Promise<void>;
  isApplying: boolean;
}

export function ApplyModal({
  isOpen,
  onClose,
  jobTitle,
  clubName,
  playerProfile,
  onConfirmApply,
  isApplying,
}: ApplyModalProps) {
  const { locale, tx } = useLanguage();
  const [coverMessage, setCoverMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const isStaffProfile = !!playerProfile?.staff_department;

  // CA 6.1.2: Prevención de postulaciones incompletas
  const isProfileComplete =
    !!playerProfile &&
    (isStaffProfile
      ? !!playerProfile.birth_date && !!playerProfile.primary_position
      : !!playerProfile.birth_date &&
        !!playerProfile.primary_position &&
        !!playerProfile.preferred_foot);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isProfileComplete) {
      setErrorMsg(
        isStaffProfile
          ? tx(
              'Debes completar tu perfil profesional antes de postularte.',
              'Please complete your professional profile before applying.'
            )
          : tx(
              'Debes completar los datos básicos de tu ficha técnica antes de postularte.',
              'Please complete the basic details of your player profile before applying.'
            )
      );
      return;
    }

    if (coverMessage.length > 300) {
      setErrorMsg(
        tx(
          'El mensaje opcional no puede superar los 300 caracteres.',
          'Optional cover message cannot exceed 300 characters.'
        )
      );
      return;
    }

    try {
      await onConfirmApply(coverMessage.trim() || undefined);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || tx('Error al enviar la postulación.', 'Error submitting application.'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      data-testid="modal-apply-backdrop"
    >
      <div
        className="w-full max-w-lg bg-[#121715] text-[#ECEAE4] rounded-none border border-white/[0.12] overflow-hidden flex flex-col max-h-[92dvh]"
        data-testid="modal-apply-content"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-white/[0.09] flex items-start justify-between bg-[#0E1311]">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
              {isStaffProfile
                ? tx('Postulación de staff profesional', 'Coaching & Staff Application')
                : tx('Postulación deportiva', 'Player Application')}
            </span>
            <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">{jobTitle}</h2>
            {clubName && <p className="text-xs text-[#A0A8A3] font-medium mt-0.5">{clubName}</p>}
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-none text-[#6D7671] hover:text-[#ECEAE4] hover:bg-[#161D1A] transition-colors"
            disabled={isApplying}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-[#A0A8A3] text-sm">
          {errorMsg && (
            <div className="p-3.5 rounded-none bg-[#0E1311] border border-rose-400/40 text-rose-400 text-xs flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!isProfileComplete ? (
            <div className="rounded-none border border-amber-400/30 bg-[#0E1311] p-6 text-center space-y-4">
              <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
              <div>
                <h3 className="jl-display font-bold text-[#ECEAE4] text-base tracking-[-0.02em]">
                  {isStaffProfile
                    ? tx('Perfil profesional incompleto', 'Incomplete professional profile')
                    : tx('Ficha técnica incompleta', 'Incomplete player profile')}
                </h3>
                <p className="text-xs text-[#A0A8A3] mt-1 leading-relaxed">
                  {isStaffProfile
                    ? tx(
                        'Debes completar tu especialidad y datos personales antes de postularte a búsquedas de staff.',
                        'Please complete your specialization and personal details before applying to coaching or staff vacancies.'
                      )
                    : tx(
                        'Debes completar los datos básicos de tu ficha técnica antes de postularte (fecha de nacimiento, posición de juego y pierna hábil).',
                        'Please complete the basic details of your player profile before applying (date of birth, primary position, and preferred foot).'
                      )}
                </p>
              </div>
              <Link
                href={isStaffProfile ? '/wizard/staff' : '/wizard/ficha-tecnica'}
                className="w-full py-3 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors inline-flex items-center justify-center gap-2"
                onClick={onClose}
              >
                <span>{tx('Completar mi ficha ahora', 'Complete my profile now')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.09] space-y-3">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-[#6D7671]" />
                    <span className="font-bold text-[#ECEAE4]">
                      {playerProfile?.first_name} {playerProfile?.last_name}
                    </span>
                  </div>
                  {playerProfile?.age ? (
                    <span className="text-xs font-mono font-bold text-[#ECEAE4] bg-[#121715] px-2 py-0.5 rounded-none border border-white/[0.09] tabular-nums">
                      {playerProfile.age} {tx('años', 'yrs')}
                    </span>
                  ) : null}
                </div>

                {isStaffProfile ? (
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                        {tx('Rol profesional', 'Professional role')}
                      </span>
                      <strong className="text-[#ECEAE4]">
                        {translatePosition(playerProfile?.primary_position, locale)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                        {tx('Departamento', 'Department')}
                      </span>
                      <strong className="text-[#ECEAE4]">
                        {translateStaffDepartment(playerProfile?.staff_department, locale).name}
                      </strong>
                    </div>
                    {playerProfile?.licenses_credentials && (
                      <div className="col-span-2">
                        <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                          {tx('Licencias / credenciales', 'Licenses / credentials')}
                        </span>
                        <span className="text-[#ECEAE4] font-medium">{playerProfile.licenses_credentials}</span>
                      </div>
                    )}
                    <div className="col-span-2">
                      <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                        {tx('Ubicación', 'Location')}
                      </span>
                      <span className="text-[#ECEAE4]">
                        {playerProfile?.current_city}, {playerProfile?.current_country}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                        {tx('Posición', 'Position')}
                      </span>
                      <strong className="text-[#ECEAE4]">
                        {translatePosition(playerProfile?.primary_position, locale)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                        {tx('Pierna hábil', 'Preferred foot')}
                      </span>
                      <strong className="text-[#ECEAE4]">
                        {translateFoot(playerProfile?.preferred_foot, locale)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                        {tx('Altura y peso', 'Height & weight')}
                      </span>
                      <span className="text-[#ECEAE4] font-mono tabular-nums">
                        {playerProfile?.height_cm} cm · {playerProfile?.weight_kg} kg
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6D7671] block font-mono text-[10px] uppercase">
                        {tx('Ubicación', 'Location')}
                      </span>
                      <span className="text-[#ECEAE4]">
                        {playerProfile?.current_city}, {playerProfile?.current_country}
                      </span>
                    </div>
                  </div>
                )}

                {playerProfile?.featured_video && !isStaffProfile && (
                  <div className="pt-2.5 border-t border-white/[0.08] flex items-center gap-1.5 text-xs text-[#22C55E] font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                    <span>
                      {tx(
                        'Video de jugadas vinculado y listo para revisión',
                        'Highlight video linked and ready for scout review'
                      )}
                    </span>
                  </div>
                )}

                {isStaffProfile && (playerProfile?.portfolio_url || playerProfile?.linkedin_url || playerProfile?.website_url) && (
                  <div className="pt-2.5 border-t border-white/[0.08] flex items-center gap-1.5 text-xs text-[#22C55E] font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                    <span>
                      {tx('Portafolio / enlaces profesionales vinculados', 'Portfolio / professional links attached')}
                    </span>
                  </div>
                )}
              </div>

              {/* Mensaje opcional (máx 300 caracteres) */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <label htmlFor="coverMessage" className="font-semibold text-[#A0A8A3]">
                    {tx('Mensaje para el reclutador (Opcional)', 'Message to the recruiter (Optional)')}
                  </label>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      coverMessage.length > 300 ? 'text-rose-400 font-bold' : 'text-[#6D7671]'
                    }`}
                  >
                    {coverMessage.length} / 300
                  </span>
                </div>
                <textarea
                  id="coverMessage"
                  rows={3}
                  value={coverMessage}
                  onChange={(e) => setCoverMessage(e.target.value)}
                  placeholder={
                    isStaffProfile
                      ? tx(
                          'Ej: Cuento con disponibilidad inmediata para incorporarme al cuerpo técnico...',
                          'e.g. Available immediately to join the coaching staff on-site...'
                        )
                      : tx(
                          'Ej: Tengo disponibilidad inmediata para viajar y presentarme a las pruebas físicas...',
                          'e.g. Immediately available to travel and attend on-pitch trials...'
                        )
                  }
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  maxLength={350}
                  disabled={isApplying}
                />
              </div>

              <div className="p-3.5 bg-[#0E1311] border border-white/[0.09] rounded-none text-xs text-[#A0A8A3] flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 shrink-0 text-[#22C55E]" />
                <span>
                  {isStaffProfile
                    ? tx(
                        'Al enviar, el reclutador recibirá tu ficha profesional y datos de contacto de inmediato.',
                        'Upon submission, the recruiter will immediately receive your professional profile and contact details.'
                      )
                    : tx(
                        'Al postularte, el club o reclutador recibirá tu ficha técnica con video al instante.',
                        'Upon applying, the club or scout will instantly receive your digital player profile and highlight video.'
                      )}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-5 border-t border-white/[0.09] bg-[#0E1311] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs transition-colors"
            disabled={isApplying}
          >
            {tx('Cancelar', 'Cancel')}
          </button>
          {isProfileComplete && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isApplying || coverMessage.length > 300}
              data-testid="btn-confirm-apply"
              className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors inline-flex items-center gap-2 disabled:opacity-40"
            >
              {isApplying ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-[#0A0D0C]/30 border-t-[#0A0D0C] rounded-full animate-spin" />
                  <span>{tx('Enviando postulación...', 'Submitting application...')}</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>{tx('Confirmar postulación', 'Confirm application')}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
