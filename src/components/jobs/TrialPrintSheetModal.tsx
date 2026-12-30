'use client';

import React from 'react';
import { Printer, Download, X, FileSpreadsheet } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import {
  translatePosition,
  translateFoot,
  translateApplicationStatus,
} from '@/i18n/football-taxonomy';
import { CandidateItem } from '../../types/application';
import { JobOffer } from '../../types/job';
import { formatDateAR } from '@/utils/date';

interface TrialPrintSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: JobOffer | null;
  candidates: CandidateItem[];
}

export function TrialPrintSheetModal({
  isOpen,
  onClose,
  job,
  candidates,
}: TrialPrintSheetModalProps) {
  const { locale, tx } = useLanguage();

  if (!isOpen || !job) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    const headers = [
      tx('N°', 'No.'),
      tx('Nombre y Apellido', 'Full Name'),
      tx('DNI / Documento', 'ID / Document'),
      tx('Fecha Nac. / Edad', 'Birth Date / Age'),
      tx('Posición', 'Position'),
      tx('Pie Hábil', 'Preferred Foot'),
      tx('Altura (cm)', 'Height (cm)'),
      tx('Peso (kg)', 'Weight (kg)'),
      tx('Teléfono / WhatsApp', 'Phone / WhatsApp'),
      tx('Estado', 'Status'),
      tx('Observaciones del DT / Notas de Campo', 'Coach Evaluation / Pitch Notes'),
    ];

    const rows = candidates.map((cand, index) => {
      const p = cand.player as any;
      return [
        index + 1,
        `"${p.first_name} ${p.last_name}"`,
        `"${p.document_number || p.guardian_dni || 'N/A'}"`,
        `"${formatDateAR(p.birth_date)} (${p.age || '-'} ${tx('años', 'yrs')})"`,
        `"${translatePosition(p.primary_position || '', locale)}"`,
        `"${translateFoot(p.preferred_foot || '', locale)}"`,
        `"${p.height_cm || '-'}"`,
        `"${p.weight_kg || '-'}"`,
        `"${p.phone_whatsapp || p.phone || p.whatsapp_number || tx('Sin teléfono', 'No phone')}"`,
        `"${translateApplicationStatus(cand.status, locale).label}"`,
        '""',
      ].join(';');
    });

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeTitle = (job.title || tx('Prueba', 'Trial')).replace(/[^a-zA-Z0-9_-]/g, '_');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `${tx('Planilla_Prueba', 'Trial_Sheet')}_${safeTitle}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="bg-[#121715] border border-white/[0.12] text-[#ECEAE4] rounded-none w-full max-w-5xl flex flex-col max-h-[92dvh] print:max-h-none print:w-full print:bg-white print:text-black print:border-none">
        {/* Barra superior de acciones (oculta al imprimir) */}
        <div className="p-4 border-b border-white/[0.09] flex flex-wrap items-center justify-between gap-3 bg-[#0E1311] rounded-none print:hidden">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-4 h-4 text-[#22C55E]" />
            <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.02em]">
              {tx('Planilla de cancha para el cuerpo técnico', 'Pitch Evaluation Sheet for Coaching Staff')}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
              title={tx(
                'Descargar archivo compatible con Microsoft Excel',
                'Download Microsoft Excel compatible CSV file'
              )}
            >
              <Download className="w-3.5 h-3.5 text-[#A0A8A3]" />
              <span>{tx('Descargar Excel (CSV)', 'Download Excel (CSV)')}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
              title={tx('Imprimir directamente o guardar en PDF', 'Print directly or save as PDF')}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{tx('Imprimir planilla', 'Print sheet')}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-[#6D7671] hover:text-[#ECEAE4] rounded-none hover:bg-[#161D1A] transition-colors"
              title={tx('Cerrar ventana', 'Close window')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Hoja de impresión */}
        <div className="p-6 sm:p-8 overflow-y-auto print:p-4 bg-white text-slate-900 rounded-none">
          {/* Encabezado Oficial del Club */}
          <div className="border-b-2 border-slate-900 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                {tx(
                  'Planilla oficial de convocatoria y evaluación en cancha',
                  'Official Trial Roster & On-Pitch Evaluation Sheet'
                )}
              </div>
              <h1 className="jl-display text-2xl font-bold text-slate-900 mt-1">{job.title}</h1>
              <div className="text-sm text-slate-600 font-mono mt-0.5">
                {job.scout?.organizationName || tx('Club Oficial', 'Official Club')} ·{' '}
                {tx('Sede:', 'Venue:')} {job.locationAddress || job.locationCity}
              </div>
            </div>

            <div className="text-right text-xs font-mono text-slate-600 border border-slate-300 sm:border-0 p-2 sm:p-0 rounded-none tabular-nums">
              <div>
                {tx('Fecha de prueba:', 'Trial date:')}{' '}
                <strong>{formatDateAR(job.deadline, tx('A coordinar', 'TBD'))}</strong>
              </div>
              <div>
                {tx('Total de convocados:', 'Total applicants:')} <strong>{candidates.length}</strong>
              </div>
              <div>
                {tx('Generado en:', 'Generated on:')} <strong>jugadorlibre.com</strong>
              </div>
            </div>
          </div>

          {/* Tabla de Postulantes */}
          {candidates.length === 0 ? (
            <div className="p-8 text-center text-slate-500 font-mono text-sm border border-dashed border-slate-300 rounded-none">
              {tx(
                'Aún no hay futbolistas postulados en esta convocatoria.',
                'No players have applied to this listing yet.'
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-900 bg-slate-100 text-slate-800 font-bold uppercase text-[11px] font-mono">
                    <th className="py-2.5 px-2 w-8 text-center">{tx('N°', 'No.')}</th>
                    <th className="py-2.5 px-2">{tx('Jugador', 'Player')}</th>
                    <th className="py-2.5 px-2">{tx('DNI', 'ID')}</th>
                    <th className="py-2.5 px-2">{tx('Nacimiento / edad', 'Birth / Age')}</th>
                    <th className="py-2.5 px-2">{tx('Posición', 'Position')}</th>
                    <th className="py-2.5 px-2">{tx('Pierna', 'Foot')}</th>
                    <th className="py-2.5 px-2">{tx('Físico', 'Physical')}</th>
                    <th className="py-2.5 px-2">{tx('Contacto', 'Contact')}</th>
                    <th className="py-2.5 px-3 min-w-[140px] text-center border-l border-slate-300">
                      {tx('Evaluación DT (0 a 10) / notas', 'Coach Rating (0–10) / Notes')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {candidates.map((cand, idx) => {
                    const p = cand.player as any;
                    return (
                      <tr key={cand.id} className="hover:bg-slate-50">
                        <td className="py-3 px-2 text-center font-mono font-bold text-slate-600 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-2 font-bold text-slate-900">
                          {p.first_name} {p.last_name}
                        </td>
                        <td className="py-3 px-2 font-mono text-slate-600 tabular-nums">
                          {p.document_number || p.guardian_dni || '-'}
                        </td>
                        <td className="py-3 px-2 font-mono text-slate-700 tabular-nums">
                          {formatDateAR(p.birth_date)}{' '}
                          <span className="font-bold">
                            ({p.age || '-'} {tx('a.', 'y.')})
                          </span>
                        </td>
                        <td className="py-3 px-2 font-semibold text-slate-800">
                          {translatePosition(p.primary_position, locale)}
                        </td>
                        <td className="py-3 px-2 text-slate-700">
                          {translateFoot(p.preferred_foot, locale)}
                        </td>
                        <td className="py-3 px-2 font-mono text-slate-600 tabular-nums">
                          {p.height_cm ? `${p.height_cm}cm` : '-'} / {p.weight_kg ? `${p.weight_kg}kg` : '-'}
                        </td>
                        <td className="py-3 px-2 font-mono text-slate-800 tabular-nums">
                          {p.phone_whatsapp || p.phone || p.whatsapp_number || tx('Sin teléfono', 'No phone')}
                        </td>
                        <td className="py-3 px-3 border-l border-slate-300 bg-slate-50/50 print:bg-transparent">
                          <div className="h-7 border border-dashed border-slate-300 rounded-none" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pie de Firma de la Planilla */}
          <div className="mt-12 pt-6 border-t border-slate-300 grid grid-cols-2 gap-8 text-center text-xs text-slate-600 font-mono">
            <div>
              <div className="w-48 border-b border-slate-400 mx-auto mb-2" />
              <span>{tx('Firma y aclaración director técnico', 'Head Coach Signature & Name')}</span>
            </div>
            <div>
              <div className="w-48 border-b border-slate-400 mx-auto mb-2" />
              <span>{tx('Firma y aclaración coordinador de captación', 'Scouting Coordinator Signature & Name')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
