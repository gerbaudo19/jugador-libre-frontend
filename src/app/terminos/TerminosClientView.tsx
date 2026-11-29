'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export function TerminosClientView() {
  const { isEn, tx } = useLanguage();

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-14 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-10">
        <header className="space-y-4 border-b border-white/10 pb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs text-[#9AA39E] hover:text-[#ECEAE4] font-mono transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tx('Volver a Jugador Libre', 'Back to Jugador Libre')}</span>
          </Link>

          <div className="flex items-center gap-2 text-[#22C55E] text-xs font-mono uppercase tracking-[0.12em]">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {tx('Marco legal y condiciones de uso', 'Legal framework & terms of use')}
            </span>
          </div>

          <h1 className="jl-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
            {tx('Términos y condiciones de uso', 'Terms and Conditions of Use')}
          </h1>
        </header>

        <div className="bg-[#121715] border border-white/10 rounded-none p-7 sm:p-12">
          {isEn ? (
            <div className="max-w-[68ch] space-y-8 text-[15px] sm:text-base text-[#ECEAE4]/85 leading-relaxed">
              <section className="space-y-2.5">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  1. Free platform & direct football networking
                </h2>
                <p>
                  <strong className="text-[#ECEAE4]">Jugador Libre</strong> is a digital sports recruitment platform connecting free-agent, youth, and amateur football players with clubs, head coaches, academies, and licensed agents. Creating a Digital Player Profile and applying to open trials are 100% free for players.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  2. Protection of underage players (under 16 and under 18)
                </h2>
                <p>
                  Registration of players under <strong className="text-[#ECEAE4]">16 years of age (ages 12 to 15)</strong> requires the minor’s assent accompanied by explicit consent and identification (Full Name and Government ID) of their parent or legal guardian. For players aged <strong className="text-[#ECEAE4]">16 and 17</strong>, an express declaration of parental authorization is required, and listing the responsible adult’s phone number for club contact is strongly recommended.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  3. Image rights & highlight videos
                </h2>
                <p>
                  By uploading sports photographs and linking highlight reels (on YouTube, Vimeo, or Google Drive), the player (and their legal guardian, in the case of minors) grants <strong className="text-[#ECEAE4]">Jugador Libre</strong> a <strong className="text-[#ECEAE4]">non-exclusive, royalty-free, revocable license strictly limited to the platform</strong> for the sole purpose of showcasing their football abilities to registered clubs and scouts.
                </p>
                <p>
                  The user represents that they own or hold sufficient authorization over all linked audiovisual material and assumes full responsibility for any third-party match footage shared.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  4. Prohibition of sensitive medical data
                </h2>
                <p>
                  Users agree not to publish medical records, clinical exams, or sensitive health diagnoses in public biography or career fields. Medical records are strictly confidential and private.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  5. Anti-fraud rules, moderation & immediate account deletion
                </h2>
                <p>
                  Publishing fraudulent trials or demanding unlawful fees from players is strictly prohibited. Any user may report a suspicious listing directly from the trial detail page for immediate review and suspension by our moderation team. Players may delete their account and permanently erase all personal data at any time from their account settings.
                </p>
              </section>
            </div>
          ) : (
            <div className="max-w-[68ch] space-y-8 text-[15px] sm:text-base text-[#ECEAE4]/85 leading-relaxed">
              <section className="space-y-2.5">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  1. Naturaleza gratuita y de interconexión deportiva
                </h2>
                <p>
                  <strong className="text-[#ECEAE4]">Jugador Libre</strong> es una plataforma digital de reclutamiento deportivo que conecta a futbolistas libres, juveniles y amateurs con clubes, directores técnicos, academias y agentes. La creación de la Ficha Técnica Digital y la postulación a convocatorias son 100% gratuitas para los futbolistas.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  2. Protección de futbolistas menores de edad (menores de 16 y 18 años)
                </h2>
                <p>
                  El registro de futbolistas menores de <strong className="text-[#ECEAE4]">16 años (12 a 15 años)</strong> exige el asentimiento del menor acompañado del consentimiento expreso e identificación (Nombre, Apellido y Documento) de su padre, madre o tutor legal. Para futbolistas de <strong className="text-[#ECEAE4]">16 y 17 años</strong>, se requiere declaración expresa de autorización parental y se recomienda consignar el teléfono de contacto del adulto responsable.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  3. Derechos de imagen y videos de jugadas
                </h2>
                <p>
                  Al vincular fotografías deportivas y enlaces de compilados de jugadas (<em>highlights</em> en YouTube, Vimeo o Google Drive), el jugador (y su representante legal, en caso de menores) otorga a <strong className="text-[#ECEAE4]">Jugador Libre</strong> una <strong className="text-[#ECEAE4]">licencia no exclusiva, gratuita, revocable en cualquier momento y limitada funcionalmente a la plataforma</strong>, con la única finalidad de exhibir sus condiciones técnicas ante clubes y reclutadores registrados.
                </p>
                <p>
                  El usuario declara ser titular o contar con autorización suficiente sobre el material audiovisual vinculado, asumiendo plena responsabilidad en caso de difundir imágenes de terceros en partidos que pudieran ocasionar perjuicios ilegítimos.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  4. Prohibición de publicación de datos médicos sensibles
                </h2>
                <p>
                  Los usuarios se comprometen a no incluir historias clínicas, estudios médicos ni datos sensibles de salud en los campos públicos de biografía o notas de trayectoria. Dichos antecedentes son de carácter confidencial y privado.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  5. Prevención de estafas, moderación y baja inmediata
                </h2>
                <p>
                  Está estrictamente prohibido publicar convocatorias falsas o exigir pagos indebidos a los futbolistas. Cualquier usuario puede reportar una oferta sospechosa desde el detalle de la convocatoria para su inmediata revisión y bloqueo por parte del equipo de administración. El jugador puede darse de baja y suprimir la totalidad de sus datos en cualquier momento desde su panel.
                </p>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
