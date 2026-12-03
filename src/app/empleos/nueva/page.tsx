'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  translatePosition,
  translateFoot,
  translateCompensation,
  translateOfferType,
  translateStaffDepartment,
} from '@/i18n/football-taxonomy';
import { jobApi, scoutApi } from '../../../lib/api';
import { JobOffer, CompensationType, JobOfferType, COMPENSATION_CONFIG, OFFER_TYPE_CONFIG } from '../../../types/job';
import { DEPARTAMENTOS_STAFF, ALL_STAFF_ROLES } from '../../../constants/staff-departments';
import { JobShareModal } from '../../../components/jobs/JobShareModal';
import { GeoLocationFilter } from '../../../components/common/GeoLocationFilter';
import {
  Trophy,
  AlertCircle,
  PlusCircle,
  Shield,
  ArrowRight,
  ClipboardList,
  Briefcase,
  Users,
} from 'lucide-react';

const POSICIONES_STANDARD = [
  'Todas las posiciones (Prueba abierta)',
  'Arquero',
  'Marcador Central',
  'Lateral Derecho',
  'Lateral Izquierdo',
  'Volante Central / Defensivo',
  'Volante Mixto',
  'Enganche / Mediapunta',
  'Extremo Derecho',
  'Extremo Izquierdo',
  'Delantero Centro',
  'Segundo Delantero',
];

export default function NuevaConvocatoriaPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { locale, isEn, tx } = useLanguage();

  const [scoutProfile, setScoutProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [createdJob, setCreatedJob] = useState<JobOffer | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const [offerType, setOfferType] = useState<JobOfferType>('oferta_club');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [staffDepartment, setStaffDepartment] = useState('Cuerpo Técnico y Dirección Deportiva');
  const [positionSought, setPositionSought] = useState('Delantero Centro');
  const [minAge, setMinAge] = useState<number>(18);
  const [maxAge, setMaxAge] = useState<number>(23);
  const [preferredFoot, setPreferredFoot] = useState<'Cualquiera' | 'Derecha' | 'Izquierda' | 'Ambidiestro'>('Cualquiera');
  const [locationCity, setLocationCity] = useState('');
  const [locationState, setLocationState] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [locationCountry, setLocationCountry] = useState('Argentina');
  const [compensationType, setCompensationType] = useState<CompensationType>('sueldo');
  const [deadline, setDeadline] = useState('');
  const [contactWhatsapp, setContactWhatsapp] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');

  useEffect(() => {
    async function checkScout() {
      try {
        const res = await scoutApi.getMyProfile();
        if (res.data) {
          setScoutProfile(res.data);
          setLocationCity(res.data.city || '');
          setLocationCountry(res.data.country || 'Argentina');
        }
      } catch (err) {
        console.error('Error al consultar perfil de scout:', err);
      } finally {
        setLoading(false);
      }
    }

    if (isAuthenticated) {
      checkScout();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading]);

  const getLocalizedOfferTypeDesc = (type: JobOfferType) => {
    if (!isEn) return OFFER_TYPE_CONFIG[type].description;
    const map: Record<JobOfferType, string> = {
      prueba: 'Open player trial or in-person scouting session at a training ground.',
      oferta_club: 'Targeted recruitment by a registered club to sign for the squad.',
      staff: 'Vacancy for Head Coach, Fitness Coach, Video Analyst, Physio, or Kit Manager.',
    };
    return map[type];
  };

  const getLocalizedCompMeta = (type: CompensationType) => {
    const base = COMPENSATION_CONFIG[type];
    if (!isEn) return { label: base.label, description: base.description, icon: base.icon };
    const fromTax = translateCompensation(type, locale);
    if (fromTax) return { label: fromTax.label, description: fromTax.description, icon: base.icon };
    if (type === 'sueldo') {
      return {
        label: 'Contract / Salary',
        description: 'Fixed contractual remuneration or professional stipend.',
        icon: base.icon,
      };
    }
    if (type === 'hospedaje') {
      return {
        label: 'Club Housing / Boarding',
        description: 'Accommodation in club boarding house or sports residence included.',
        icon: base.icon,
      };
    }
    return { label: base.label, description: base.description, icon: base.icon };
  };

  const renderPositionLabel = (pos: string) => {
    if (isEn && pos === 'Volante Central / Defensivo') {
      return 'Central / Defensive Midfielder (CDM)';
    }
    return translatePosition(pos, locale);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (maxAge < minAge) {
      setErrorMessage(
        tx(
          'La edad máxima no puede ser menor a la edad mínima.',
          'Maximum age cannot be lower than minimum age.'
        )
      );
      return;
    }

    if (!locationCountry.trim()) {
      setErrorMessage(tx('El país de la búsqueda es obligatorio.', 'Country is required for this listing.'));
      return;
    }

    if (!locationAddress.trim()) {
      setErrorMessage(
        tx('La dirección, sede o predio es obligatoria.', 'Training ground, venue, or exact address is required.')
      );
      return;
    }

    setSubmitting(true);

    try {
      const cleanWa = contactWhatsapp.trim();
      const cleanMail = contactEmail.trim();
      const cleanAppUrl = applicationUrl.trim();
      const isOfficialSupport =
        scoutProfile?.organizationName === 'Jugador Libre Oficial' ||
        user?.email === 'soportejugadorlibre@gmail.com';
      const resolvedAppType =
        cleanAppUrl
          ? 'google_form'
          : isOfficialSupport && cleanWa
          ? 'whatsapp'
          : isOfficialSupport && cleanMail
          ? 'email'
          : 'in_app';

      const res = await jobApi.create({
        title: title.trim(),
        description: description.trim(),
        positionSought,
        minAge,
        maxAge,
        preferredFoot: offerType === 'staff' ? 'Cualquiera' : preferredFoot,
        locationCity: locationCity.trim() || 'A especificar',
        locationState: locationState.trim() || undefined,
        locationCountry: locationCountry.trim(),
        locationAddress: locationAddress.trim(),
        compensationType,
        offerType,
        staffDepartment: offerType === 'staff' ? staffDepartment : undefined,
        applicationType: resolvedAppType,
        contactWhatsapp: cleanWa || undefined,
        contactEmail: cleanMail || undefined,
        applicationUrl: cleanAppUrl || undefined,
        deadline: deadline || undefined,
      });

      if (res.success && res.data) {
        setCreatedJob(res.data);
        setIsShareModalOpen(true);
      }
    } catch (err: any) {
      setErrorMessage(err.message || tx('Error al publicar la convocatoria.', 'Error publishing listing.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin" />
          <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
            {tx('Verificando membrete institucional...', 'Verifying institutional letterhead...')}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'scout' && user?.role !== 'admin')) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#121715] border border-white/[0.09] text-[#ECEAE4] rounded-none p-8 text-center">
          <Trophy className="w-10 h-10 text-[#6D7671] mx-auto mb-4" />
          <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Acceso para clubes y agentes', 'Clubs & Agents Access Only')}
          </h2>
          <p className="text-xs text-[#A0A8A3] mt-2 mb-6 leading-relaxed">
            {tx(
              'Solo cuentas verificadas de Clubes, Academias o Scouts pueden publicar búsquedas de jugadores o cuerpo técnico.',
              'Only verified Club, Academy, or Scout accounts can publish player trials or coaching staff vacancies.'
            )}
          </p>
          <Link
            href="/login"
            className="w-full py-3 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center justify-center"
          >
            {tx('Iniciar sesión como club', 'Sign in as club')}
          </Link>
        </div>
      </div>
    );
  }

  if (!scoutProfile) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#121715] border border-white/[0.09] text-[#ECEAE4] rounded-none p-8 text-center">
          <Shield className="w-10 h-10 text-amber-400 mx-auto mb-4" />
          <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Membrete institucional requerido', 'Institutional letterhead required')}
          </h2>
          <p className="text-xs text-[#A0A8A3] mt-2 mb-6 leading-relaxed">
            {tx(
              'Antes de publicar tu primera búsqueda deportiva, debes completar los datos de verificación de tu club o agencia.',
              'Before publishing your first football opportunity, please complete the verification details for your club or agency.'
            )}
          </p>
          <Link
            href="/wizard/perfil-institucional"
            className="w-full py-3 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center justify-center"
          >
            {tx('Configurar membrete de club', 'Set up club letterhead')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="border-b border-white/[0.09] pb-6 flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
              {tx('Nueva publicación', 'New Listing')}
            </span>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#ECEAE4]">
              {tx('Publicar búsqueda de jugadores o staff', 'Publish Player Trial or Staff Vacancy')}
            </h1>
            <p className="text-xs sm:text-sm text-[#A0A8A3] mt-1">
              <span className="text-[#ECEAE4] font-semibold">{scoutProfile.organizationName}</span> —{' '}
              {tx(
                'Emite una oferta de club, convocatoria de prueba o vacante de cuerpo técnico.',
                'Post a direct club offer, open player trial, or coaching staff vacancy.'
              )}
            </p>
          </div>

          <Link
            href="/club/mis-busquedas"
            className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold hidden sm:inline-flex items-center gap-2 transition-colors shrink-0"
          >
            <span>{tx('Mis búsquedas', 'My listings')}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#6D7671]" />
          </Link>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-none border border-rose-400/40 bg-[#121715] text-rose-400 flex items-center gap-3">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <p className="text-sm font-medium">{errorMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-8 text-[#ECEAE4] space-y-6">
          {/* Selector de Modalidad */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-2">
              {tx('Modalidad de la publicación *', 'Listing Type *')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['oferta_club', 'prueba', 'staff'] as JobOfferType[]).map((type) => {
                const isSelected = offerType === type;
                return (
                  <button
                    type="button"
                    key={type}
                    onClick={() => {
                      setOfferType(type);
                      if (type === 'prueba') {
                        setPositionSought('Todas las posiciones (Prueba abierta)');
                        setMinAge(14);
                        setMaxAge(20);
                      } else if (type === 'staff') {
                        const activeDep =
                          DEPARTAMENTOS_STAFF.find((d) => d.name === staffDepartment) ||
                          DEPARTAMENTOS_STAFF[0];
                        setPositionSought(activeDep.roles[0] || ALL_STAFF_ROLES[0]);
                        setMinAge(22);
                        setMaxAge(60);
                      } else {
                        setPositionSought('Delantero Centro');
                        setMinAge(18);
                        setMaxAge(23);
                      }
                    }}
                    className={`text-left p-4 rounded-none border transition-colors flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-[#22C55E] bg-[#161D1A] text-[#ECEAE4]'
                        : 'border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A]'
                    }`}
                  >
                    <div className={`mt-0.5 ${isSelected ? 'text-[#22C55E]' : 'text-[#6D7671]'}`}>
                      {type === 'prueba' ? (
                        <ClipboardList className="w-4 h-4" />
                      ) : type === 'staff' ? (
                        <Users className="w-4 h-4" />
                      ) : (
                        <Briefcase className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-xs sm:text-sm text-[#ECEAE4]">
                        {translateOfferType(type, locale)}
                      </div>
                      <p className="text-[11px] text-[#6D7671] mt-0.5 leading-snug">
                        {getLocalizedOfferTypeDesc(type)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Título de la búsqueda */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
              {tx('Título de la búsqueda *', 'Listing Title *')}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder={
                offerType === 'staff'
                  ? tx(
                      'Ej: Búsqueda de Analista de Video y Preparador Físico para Fútbol Juvenil AFA',
                      'e.g. Video Analyst & Strength Coach sought for Youth Academy Squad'
                    )
                  : tx(
                      'Ej: Búsqueda de Lateral Izquierdo categoría 2004/2005 para Reserva',
                      'e.g. Left-Back (born 2004/2005) sought for Reserve Squad'
                    )
              }
              className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
            />
          </div>

          {/* Posición / Cargo solicitado & Pierna hábil */}
          {offerType === 'staff' && (
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                {tx('Departamento staff profesional *', 'Technical Staff Department *')}
              </label>
              <select
                value={staffDepartment}
                onChange={(e) => {
                  const depName = e.target.value;
                  setStaffDepartment(depName);
                  const dep = DEPARTAMENTOS_STAFF.find((d) => d.name === depName);
                  if (dep && dep.roles.length > 0) {
                    setPositionSought(dep.roles[0]);
                  }
                }}
                className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
              >
                {DEPARTAMENTOS_STAFF.map((dep) => (
                  <option key={dep.id} value={dep.name}>
                    {dep.icon} {translateStaffDepartment(dep, locale).name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                {offerType === 'staff'
                  ? tx('Cargo específico solicitado *', 'Specific Role Sought *')
                  : tx('Posición solicitada *', 'Position Sought *')}
              </label>
              <select
                value={positionSought}
                onChange={(e) => setPositionSought(e.target.value)}
                className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
              >
                {offerType === 'staff'
                  ? (DEPARTAMENTOS_STAFF.find((d) => d.name === staffDepartment)?.roles || ALL_STAFF_ROLES).map((pos) => (
                      <option key={pos} value={pos}>
                        {renderPositionLabel(pos)}
                      </option>
                    ))
                  : POSICIONES_STANDARD.map((pos) => (
                      <option key={pos} value={pos}>
                        {renderPositionLabel(pos)}
                      </option>
                    ))}
              </select>
            </div>

            {offerType !== 'staff' ? (
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                  {tx('Pierna hábil preferida', 'Preferred Foot')}
                </label>
                <select
                  value={preferredFoot}
                  onChange={(e) => setPreferredFoot(e.target.value as any)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
                >
                  <option value="Cualquiera">{tx('Cualquiera / Indistinto', 'Any / Either foot')}</option>
                  <option value="Derecha">{translateFoot('Derecha', locale)}</option>
                  <option value="Izquierda">{tx('Izquierda (Zurdo)', 'Left (Left-footed)')}</option>
                  <option value="Ambidiestro">{translateFoot('Ambidiestro', locale)}</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                  {tx('Modalidad de postulación', 'Application Method')}
                </label>
                <div className="form-control rounded-none bg-[#0E1311] text-[#A0A8A3] text-xs flex items-center border border-white/[0.09]">
                  {tx('Ficha profesional digital (sin PDFs pesados)', 'Digital professional profile (no heavy PDFs)')}
                </div>
              </div>
            )}
          </div>

          {/* Rango de Edad */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                {tx('Edad mínima (años) *', 'Minimum age (years) *')}
              </label>
              <input
                type="number"
                min={5}
                max={75}
                required
                value={minAge}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  setMinAge(Number.isNaN(parsed) ? 5 : parsed);
                }}
                className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                {tx('Edad máxima (años) *', 'Maximum age (years) *')}
              </label>
              <input
                type="number"
                min={minAge}
                max={75}
                required
                value={maxAge}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  setMaxAge(Number.isNaN(parsed) ? minAge : parsed);
                }}
                className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
              />
            </div>
          </div>

          {/* Ubicación */}
          <div className="p-4 sm:p-5 rounded-none border border-white/[0.09] bg-[#0E1311] space-y-4">
            <div>
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#ECEAE4] font-bold mb-0.5">
                {tx('Ubicación geográfica y sede *', 'Geographic Location & Venue *')}
              </span>
              <p className="text-[11px] text-[#6D7671]">
                {tx(
                  'Selecciona país, provincia y localidad de las opciones disponibles.',
                  'Select country, state/province, and city from the available options.'
                )}
              </p>
            </div>

            <GeoLocationFilter
              country={locationCountry}
              state={locationState}
              city={locationCity}
              showAllCountriesOption={false}
              onChange={({ country: c, state: s, city: ct }) => {
                setLocationCountry(c || 'Argentina');
                setLocationState(s || '');
                setLocationCity(ct || '');
              }}
              compact={true}
            />

            <div className="pt-3 border-t border-white/[0.08]">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1">
                {tx('Dirección / Predio / Sede exacta *', 'Exact Address / Training Ground / Venue *')}
              </label>
              <input
                type="text"
                required
                value={locationAddress}
                onChange={(e) => setLocationAddress(e.target.value)}
                maxLength={255}
                placeholder={tx(
                  'Ej: Av. Mitre 470, Predio Tita Mattiussi',
                  'e.g. Av. Mitre 470, Tita Mattiussi Training Complex'
                )}
                className="form-control rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] text-xs"
              />
            </div>
          </div>

          {/* Tipo de Condición Económica */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-2">
              {tx('Tipo de condición económica ofrecida *', 'Compensation & Sporting Terms Offered *')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['sueldo', 'viaticos', 'hospedaje', 'amateur'] as CompensationType[]).map((type) => {
                const config = getLocalizedCompMeta(type);
                const isSelected = compensationType === type;
                return (
                  <button
                    type="button"
                    key={type}
                    onClick={() => setCompensationType(type)}
                    className={`text-left p-4 rounded-none border transition-colors flex items-start gap-3 ${
                      isSelected
                        ? 'border-[#22C55E] bg-[#161D1A] text-[#ECEAE4]'
                        : 'border-white/[0.09] bg-[#0E1311] text-[#A0A8A3] hover:bg-[#161D1A]'
                    }`}
                  >
                    <span className="text-base flex-shrink-0 mt-0.5">{config.icon}</span>
                    <div>
                      <div className="font-semibold text-xs sm:text-sm text-[#ECEAE4]">{config.label}</div>
                      <p className="text-[11px] text-[#6D7671] mt-0.5 leading-snug">{config.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fecha Límite y Contacto Externo Opcional */}
          <div className="p-4 sm:p-5 rounded-none border border-white/[0.09] bg-[#0E1311] space-y-4">
            <div>
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#ECEAE4] font-bold mb-0.5">
                {tx('Vencimiento y canales directos del club (Opcional)', 'Deadline & Direct Club Channels (Optional)')}
              </span>
              <p className="text-[11px] text-[#6D7671]">
                {tx(
                  'Si publicas en nombre de otra institución o deseas recibir consultas por WhatsApp/Email, indícalo aquí.',
                  'If posting on behalf of an external club or accepting direct WhatsApp/Email inquiries, enter them below.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                  {tx('WhatsApp de contacto (Opcional)', 'Contact WhatsApp (Optional)')}
                </label>
                <input
                  type="text"
                  value={contactWhatsapp}
                  onChange={(e) => setContactWhatsapp(e.target.value)}
                  maxLength={60}
                  placeholder={tx('Ej: +54 9 3541 641628', 'e.g. +54 9 3541 641628')}
                  className="form-control rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                  {tx('Email de recepción (Opcional)', 'Contact Email (Optional)')}
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  maxLength={120}
                  placeholder={tx('Ej: info@cluboficial.com.ar', 'e.g. info@officialclub.com')}
                  className="form-control rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                  {tx('Enlace de formulario / publicación (Opcional)', 'Form or Official Post URL (Optional)')}
                </label>
                <input
                  type="url"
                  value={applicationUrl}
                  onChange={(e) => setApplicationUrl(e.target.value)}
                  placeholder="https://..."
                  className="form-control rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                  {tx('Fecha límite de postulación (Opcional)', 'Application Deadline (Optional)')}
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="form-control rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] cursor-pointer text-xs"
                />
              </div>
            </div>
          </div>

          {/* Descripción del Puesto */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
              {tx('Descripción y requisitos de la búsqueda *', 'Description & Requirements *')}
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                offerType === 'staff'
                  ? tx(
                      'Detalla los requisitos del cargo (ej: Licencia ATFA/CONMEBOL, título habilitante en kinesiología, manejo de software LongoMatch/Wyscout, días y horarios de entrenamiento en el predio)...',
                      'Detail the role requirements (e.g. UEFA/CONMEBOL license, physiotherapy degree, LongoMatch/Wyscout proficiency, training days and schedule at the complex)...'
                    )
                  : tx(
                      'Detalla los días y horarios de pruebas, qué documentación física o apto médico deben presentar, y las características técnicas que el cuerpo técnico está buscando...',
                      'Detail trial dates and times, required ID or medical clearance certificates, and the tactical/physical attributes the coaching staff is looking for...'
                    )
              }
              className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
            />
            <p className="text-[11px] text-[#6D7671] font-mono tabular-nums mt-1 text-right">
              {description.length}/4000 {tx('caracteres', 'characters')}
            </p>
          </div>

          {/* Botón de Publicar */}
          <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-[#6D7671] font-mono">
              {tx('Publicación inmediata y visible', 'Immediate public listing')}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-sm transition-colors flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>
                {submitting
                  ? tx('Publicando...', 'Publishing...')
                  : tx('Publicar búsqueda activa', 'Publish active listing')}
              </span>
            </button>
          </div>
        </form>
      </div>

      {createdJob && (
        <JobShareModal
          isOpen={isShareModalOpen}
          onClose={() => {
            setIsShareModalOpen(false);
            router.push('/club/mis-busquedas');
          }}
          job={createdJob}
          isPostCreation={true}
        />
      )}
    </div>
  );
}
