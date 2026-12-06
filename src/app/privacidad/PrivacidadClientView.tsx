'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';

export function PrivacidadClientView() {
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
            <Lock className="w-4 h-4" />
            <span>
              {tx(
                'Privacidad y protección de datos personales',
                'Privacy & personal data protection'
              )}
            </span>
          </div>

          <h1 className="jl-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
            {tx(
              'Política de Privacidad y Datos Deportivos',
              'Privacy & Sports Data Policy'
            )}
          </h1>
        </header>

        <div className="bg-[#121715] border border-white/10 rounded-none p-7 sm:p-12">
          {isEn ? (
            <div className="max-w-[68ch] space-y-8 text-[15px] sm:text-base text-[#ECEAE4]/85 leading-relaxed">
              <section className="space-y-2.5">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  1. Contact privacy & access controls
                </h2>
                <p>
                  A player’s phone and WhatsApp number <strong className="text-[#ECEAE4]">remain hidden by default from anonymous visitors and other players</strong>. Phone contact access is restricted to authenticated clubs, academies, and scouts strictly for sports recruitment purposes, and players can toggle direct WhatsApp contact permissions at registration or anytime in settings.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  2. Safeguarding underage players
                </h2>
                <p>To safeguard youth players across academy stages:</p>
                <ul className="list-disc pl-5 space-y-2 text-[#ECEAE4]/85">
                  <li>
                    <strong className="text-[#ECEAE4]">Under 16 years old (ages 12 to 15):</strong> Cannot publish their profile without the minor’s assent combined with explicit consent from their parent or legal guardian, recording the responsible adult’s Full Name, Relationship, and Government ID.
                  </li>
                  <li>
                    <strong className="text-[#ECEAE4]">Ages 16 and 17:</strong> Protected by reinforced privacy defaults and parental authorization declarations; listing a parent or legal guardian’s contact phone number is strongly recommended.
                  </li>
                </ul>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  3. Sensitive health records vs. athletic performance metrics
                </h2>
                <p>
                  Physical biometrics (height, weight, preferred foot) and match statistics are processed exclusively to connect players with sporting opportunities. <strong className="text-[#ECEAE4]">Publishing medical records, lab results, or sensitive clinical diagnoses on public profiles is strictly prohibited</strong>; any medical evaluation must take place confidentially and in person with the interested club’s medical staff.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  4. Granular consent, technical security & EXIF stripping
                </h2>
                <p>
                  Upon registration, players grant independent, granular consent for: <strong className="text-[#ECEAE4]">(a)</strong> directory visibility to clubs, <strong className="text-[#ECEAE4]">(b)</strong> receiving trial invitations, <strong className="text-[#ECEAE4]">(c)</strong> phone/WhatsApp contact access, and <strong className="text-[#ECEAE4]">(d)</strong> display of sports imagery. Sessions are protected with <code className="text-[#ECEAE4] font-mono text-sm">HttpOnly</code> cookies, and every uploaded profile photo automatically strips EXIF metadata and GPS coordinates prior to WebP conversion.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  5. Data portability & permanent account deletion
                </h2>
                <p>
                  Players may exercise their rights to access, rectify, update, export a full JSON copy, and permanently delete their account and all associated records at any time from their account settings, triggering immediate cascading deletion.
                </p>
                <p>
                  For data protection inquiries or legal guardian assistance, contact our official support team directly at:{' '}
                  <a
                    href="mailto:soportejugadorlibre@gmail.com"
                    className="font-semibold text-[#ECEAE4] underline decoration-[#22C55E] underline-offset-4 hover:text-[#22C55E] transition-colors"
                  >
                    soportejugadorlibre@gmail.com
                  </a>
                  .
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  6. Advertising cookies & Google AdSense disclosure
                </h2>
                <p>
                  To sustain free access to the platform, editorial guides and public directories may display non-intrusive ads served by <strong className="text-[#ECEAE4]">Google AdSense</strong> or partner advertising networks (such as <strong className="text-[#ECEAE4]">Adsterra</strong>). Third-party vendors, including Google, use cookies to serve ads based on a visitor’s prior visits to this website or other websites on the Internet.
                </p>
                <p>
                  Player profiles (<code className="text-[#ECEAE4] font-mono text-sm">/perfil/[id]</code>), club pages, and private account or youth registration flows remain strictly ad-free. Visitors in the European Economic Area, the UK, and Switzerland default to restricted ad storage under Google Consent Mode v2 until explicit consent is granted, and any user may opt out of personalized advertising at any time via{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#ECEAE4] underline decoration-[#22C55E] underline-offset-4 hover:text-[#22C55E] transition-colors"
                  >
                    Google Ads Settings
                  </a>
                  .
                </p>
              </section>

              <section className="p-5 rounded-none bg-[#0A0D0C] border border-white/10 space-y-2 text-sm text-[#9AA39E]">
                <div className="flex items-center gap-2 font-semibold text-[#ECEAE4]">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                  <span>Privacy by design & data minimization commitment</span>
                </div>
                <p className="leading-relaxed">
                  Jugador Libre enforces privacy by design and by default, collecting only the data strictly required to connect football players and sports staff with verified recruiting clubs.
                </p>
              </section>
            </div>
          ) : (
            <div className="max-w-[68ch] space-y-8 text-[15px] sm:text-base text-[#ECEAE4]/85 leading-relaxed">
              <section className="space-y-2.5">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  1. Privacidad de datos de contacto y control de acceso
                </h2>
                <p>
                  El número de teléfono y WhatsApp del futbolista <strong className="text-[#ECEAE4]">permanece oculto por defecto para visitantes anónimos y otros jugadores</strong>. El acceso al contacto telefónico está restringido a clubes, academias y reclutadores autenticados con fines exclusivos de captación deportiva, pudiendo el jugador elegir al registrarse si habilita o no el contacto directo de los clubes.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  2. Protección de futbolistas menores de edad
                </h2>
                <p>
                  Para proteger a los futbolistas en etapas formativas:
                </p>
                <ul className="list-disc pl-5 space-y-2 text-[#ECEAE4]/85">
                  <li>
                    <strong className="text-[#ECEAE4]">Menores de 16 años (12 a 15 años):</strong> No pueden publicar su perfil sin el asentimiento del menor sumado al consentimiento explícito de su padre, madre o tutor legal, debiendo consignarse Nombre, Apellido, Vínculo y Documento del adulto responsable.
                  </li>
                  <li>
                    <strong className="text-[#ECEAE4]">Adolescentes de 16 y 17 años:</strong> Cuentan con protección reforzada y declaración de autorización parental, recomendándose que el teléfono de contacto publicado corresponda directamente al padre, madre o tutor legal.
                  </li>
                </ul>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  3. Datos sensibles de salud vs. datos de rendimiento deportivo
                </h2>
                <p>
                  Las medidas físicas (estatura, peso, pierna hábil) y estadísticas de rendimiento son tratadas exclusivamente para conectar al jugador con oportunidades deportivas. <strong className="text-[#ECEAE4]">Está estrictamente prohibido publicar historias clínicas, serologías o diagnósticos médicos sensibles en el perfil público</strong>; toda evaluación médica debe realizarse de manera confidencial y presencial ante el departamento médico del club interesado.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  4. Consentimiento granular, seguridad técnica y eliminación de EXIF
                </h2>
                <p>
                  Al registrarse, el futbolista otorga su consentimiento de manera granular e independiente para: <strong className="text-[#ECEAE4]">(a)</strong> la visibilidad de su perfil en el directorio de clubes, <strong className="text-[#ECEAE4]">(b)</strong> la recepción de invitaciones a pruebas deportivas, <strong className="text-[#ECEAE4]">(c)</strong> el acceso a su teléfono de contacto y <strong className="text-[#ECEAE4]">(d)</strong> la exhibición de su imagen deportiva. Las sesiones se protegen mediante cookies <code className="text-[#ECEAE4] font-mono text-sm">HttpOnly</code> y todas las fotografías de perfil pasan por un proceso automático que elimina metadatos EXIF y coordenadas GPS antes de convertirse a WebP.
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  5. Descarga de datos y baja definitiva de cuenta
                </h2>
                <p>
                  El futbolista puede ejercer en cualquier momento el acceso, rectificación, actualización, descarga de copia en formato JSON y eliminación definitiva de su cuenta y todos sus datos desde su Ficha Técnica, procesándose el borrado total en cascada de forma inmediata.
                </p>
                <p>
                  Para consultas sobre protección de datos o asistencia de tutores legales, puedes escribir directamente a nuestro correo oficial de soporte:{' '}
                  <a
                    href="mailto:soportejugadorlibre@gmail.com"
                    className="font-semibold text-[#ECEAE4] underline decoration-[#22C55E] underline-offset-4 hover:text-[#22C55E] transition-colors"
                  >
                    soportejugadorlibre@gmail.com
                  </a>
                  .
                </p>
              </section>

              <section className="space-y-2.5 pt-6 border-t border-white/10">
                <h2 className="jl-display text-xl font-bold tracking-[-0.02em] text-[#ECEAE4]">
                  6. Cookies publicitarias y transparencia de Google AdSense
                </h2>
                <p>
                  Con el fin de sostener la gratuidad de la plataforma para futbolistas y clubes, las guías editoriales y directorios públicos de exploración pueden exhibir bloques publicitarios discretos provistos por <strong className="text-[#ECEAE4]">Google AdSense</strong> o redes publicitarias asociadas (como <strong className="text-[#ECEAE4]">Adsterra</strong>). Proveedores externos, incluido Google, utilizan cookies para mostrar anuncios relevantes en función de las visitas previas del usuario a este u otros sitios web en Internet.
                </p>
                <p>
                  Las fichas técnicas individuales (<code className="text-[#ECEAE4] font-mono text-sm">/perfil/[id]</code>), perfiles institucionales y flujos de registro o gestión de menores permanecen 100% libres de publicidad. En cumplimiento de la Ley 25.326 y Google Consent Mode v2 (RGPD/EEE), los visitantes pueden desactivar o gestionar la publicidad personalizada en cualquier momento desde la{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#ECEAE4] underline decoration-[#22C55E] underline-offset-4 hover:text-[#22C55E] transition-colors"
                  >
                    Configuración de Anuncios de Google
                  </a>
                  .
                </p>
              </section>

              <section className="p-5 rounded-none bg-[#0A0D0C] border border-white/10 space-y-2 text-sm text-[#9AA39E]">
                <div className="flex items-center gap-2 font-semibold text-[#ECEAE4]">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                  <span>Compromiso de transparencia y resguardo de datos</span>
                </div>
                <p className="leading-relaxed">
                  Jugador Libre aplica políticas de privacidad desde el diseño y por defecto, recolectando únicamente los datos estrictamente necesarios para la vinculación deportiva entre futbolistas y entidades reclutadoras.
                </p>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
