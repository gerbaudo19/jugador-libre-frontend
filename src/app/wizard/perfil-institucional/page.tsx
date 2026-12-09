'use client';
import { getAvatarUrl } from '@/utils/avatar';
import { useLanguage } from '@/context/LanguageContext';
import { translateScoutType } from '@/i18n/football-taxonomy';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { scoutApi } from '../../../lib/api';
import { ScoutProfile, ScoutType, SCOUT_TYPE_CONFIG } from '../../../types/scout';
import { ScoutLetterheadCard } from '../../../components/scout/ScoutLetterheadCard';
import { AvatarUploadModal } from '../../../components/layout/AvatarUploadModal';
import {
  Shield,
  CheckCircle,
  Building,
  Globe,
  Phone,
  AlertCircle,
  ExternalLink,
  Save,
  Eye,
  Camera,
} from 'lucide-react';

function PerfilInstitucionalWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { locale, isEn, tx } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<ScoutProfile | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Form Fields
  const [scoutType, setScoutType] = useState<ScoutType>('club');
  const [organizationName, setOrganizationName] = useState('');
  const [competitionCategory, setCompetitionCategory] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Argentina');
  const [websiteOrSocial, setWebsiteOrSocial] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [bioSummary, setBioSummary] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const res = await scoutApi.getMyProfile();
        if (res.data) {
          const p = res.data;
          setProfile(p);
          setScoutType(p.scoutType || 'club');
          setOrganizationName(p.organizationName || '');
          setCompetitionCategory(p.competitionCategory || '');
          setCity(p.city || '');
          setCountry(p.country || 'Argentina');
          setWebsiteOrSocial(p.websiteOrSocial || '');
          setContactPhone(p.contactPhone || '');
          setBioSummary(p.bioSummary || '');
        } else if (user) {
          if (user.organization_name) {
            setOrganizationName(user.organization_name);
          }
        }
      } catch (err: any) {
        console.error('Error al cargar perfil:', err);
      } finally {
        setLoading(false);
      }
    }

    if (isAuthenticated) {
      loadData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    if (!scoutType) {
      setMessage({
        type: 'error',
        text: tx('Debe seleccionar un tipo de reclutador obligatorio.', 'Please select a mandatory recruiter type.'),
      });
      setSaving(false);
      return;
    }

    if (!organizationName.trim()) {
      setMessage({
        type: 'error',
        text: tx(
          'El nombre del club, agencia o entidad es obligatorio.',
          'The club, agency, or organization name is required.'
        ),
      });
      setSaving(false);
      return;
    }

    if (!city.trim() || !country.trim()) {
      setMessage({
        type: 'error',
        text: tx('La ciudad y país de sede son obligatorios.', 'Headquarters city and country are required.'),
      });
      setSaving(false);
      return;
    }

    if (websiteOrSocial.trim() && !/^https?:\/\/.+/i.test(websiteOrSocial.trim())) {
      setMessage({
        type: 'error',
        text: tx(
          'Si ingresa un sitio web o red social, debe ser un enlace válido que comience con http:// o https://',
          'If you enter a website or social profile, it must be a valid URL starting with http:// or https://'
        ),
      });
      setSaving(false);
      return;
    }

    try {
      const res = await scoutApi.saveProfile({
        scoutType,
        organizationName: organizationName.trim(),
        competitionCategory: competitionCategory.trim() || undefined,
        city: city.trim(),
        country: country.trim(),
        websiteOrSocial: websiteOrSocial.trim() || undefined,
        contactPhone: contactPhone.trim() || undefined,
        bioSummary: bioSummary.trim() || undefined,
      });

      if (res.success && res.data) {
        setProfile(res.data);
        setMessage({
          type: 'success',
          text: nextPath
            ? tx(
                '¡Datos obligatorios guardados! Redirigiendo para publicar tu búsqueda...',
                'Required details saved! Redirecting to post your opportunity...'
              )
            : tx(
                '¡Perfil institucional guardado! Ya podés publicar convocatorias y búsquedas.',
                'Institutional profile saved! You can now publish trials and job offers.'
              ),
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (nextPath && nextPath.startsWith('/')) {
          setTimeout(() => {
            router.push(nextPath);
          }, 900);
        }
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Ocurrió un error al guardar el perfil.', 'An error occurred while saving the profile.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const getLocalizedScoutTypeMeta = (type: ScoutType) => {
    const baseCfg = SCOUT_TYPE_CONFIG[type];
    if (!isEn) {
      return {
        codeLabel: type,
        tag: baseCfg.tag,
        label: baseCfg.label,
        description: baseCfg.description,
      };
    }
    if (type === 'independiente') {
      return {
        codeLabel: 'independent',
        tag: 'Independent',
        label: 'Coach / Independent Scout',
        description: 'Coaching staff, independent talent scout, or freelance sports analyst.',
      };
    }
    const translated = translateScoutType(type, locale);
    const tagMap: Record<ScoutType, string> = {
      club: 'Official',
      agente: 'Agency',
      academia: 'Academy',
      independiente: 'Independent',
    };
    const codeMap: Record<ScoutType, string> = {
      club: 'club',
      agente: 'agent',
      academia: 'academy',
      independiente: 'independent',
    };
    return {
      codeLabel: codeMap[type],
      tag: tagMap[type],
      label: translated.label,
      description: translated.description,
    };
  };

  const previewProfile: ScoutProfile = {
    id: profile?.id || 'preview-id',
    userId: user?.id || 'preview-user',
    organizationName: organizationName.trim() || tx('Nombre del Club / Entidad', 'Club / Organization Name'),
    scoutType,
    competitionCategory: competitionCategory.trim() || tx('Categoría / División', 'Category / Division'),
    city: city.trim() || tx('Ciudad', 'City'),
    country: country.trim() || tx('País', 'Country'),
    websiteOrSocial: websiteOrSocial.trim() || undefined,
    contactPhone: contactPhone.trim() || undefined,
    bioSummary:
      bioSummary.trim() ||
      tx(
        'Información institucional y departamento de captación de talentos y visorías juveniles.',
        'Institutional overview, youth scouting department, and recruitment criteria.'
      ),
    isVerified: Boolean(profile?.isVerified),
    avatar_url: user?.avatar_url || profile?.avatar_url || null,
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin" />
          <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
            {tx('Cargando perfil institucional...', 'Loading institutional profile...')}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-8 text-center">
          <Building className="w-10 h-10 text-[#6D7671] mx-auto mb-4" />
          <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
            {tx('Acceso restringido', 'Restricted access')}
          </h2>
          <p className="text-xs text-[#A0A8A3] mt-2 mb-6 leading-relaxed">
            {tx(
              'Inicia sesión con tu cuenta de Club, Agente o Reclutador para gestionar tu perfil institucional.',
              'Sign in with your Club, Agent, or Recruiter account to manage your institutional profile.'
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

  const hasScoutType = Boolean(scoutType);
  const hasOrgName = Boolean(organizationName.trim());
  const hasLocation = Boolean(city.trim() && country.trim());
  const requiredCompletedCount = [hasScoutType, hasOrgName, hasLocation].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="border-b border-white/[0.09] pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
              {tx('Identidad verificada', 'Verified Identity')}
            </span>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#ECEAE4]">
              {tx('Perfil institucional y membrete', 'Institutional Profile & Letterhead')}
            </h1>
            <p className="text-xs sm:text-sm text-[#A0A8A3] mt-1 max-w-2xl">
              {tx(
                'Completa los 3 campos marcados como OBLIGATORIO para habilitar la publicación de búsquedas. El resto es opcional.',
                'Complete the 3 fields marked REQUIRED to unlock posting opportunities. Everything else is optional.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {profile && (
              <Link
                href="/empleos/nueva"
                className="px-4 py-2 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-2 transition-colors"
              >
                <span>{tx('Publicar búsqueda →', 'Post opportunity →')}</span>
              </Link>
            )}
            {user && (
              <Link
                href={`/club/${user.id}`}
                target="_blank"
                className="px-4 py-2 rounded-none bg-[#121715] hover:bg-[#161D1A] border border-white/[0.12] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>{tx('Ver mi página pública', 'View my public page')}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#6D7671]" />
              </Link>
            )}
          </div>
        </div>

        {/* Checklist de requisitos obligatorios */}
        <div className="bg-[#121715] border border-white/[0.09] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-[#ECEAE4] flex items-center gap-2">
              <span>
                {tx(
                  `Requisitos para publicar búsquedas (${requiredCompletedCount}/3 completos)`,
                  `Requirements to post opportunities (${requiredCompletedCount}/3 complete)`
                )}
              </span>
            </div>
            <p className="text-[11px] text-[#9AA39E] mt-0.5">
              {requiredCompletedCount === 3
                ? tx(
                    '¡Listo! Presiona "Guardar perfil" abajo para habilitar la publicación.',
                    'Ready! Click "Save profile" below to unlock posting.'
                  )
                : tx(
                    'Solo estos 3 datos son obligatorios. Los demás campos son opcionales.',
                    'Only these 3 fields are required. All other fields are optional.'
                  )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className={`px-2.5 py-1 border font-medium inline-flex items-center gap-1.5 ${
                hasScoutType
                  ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                  : 'border-amber-400/40 bg-amber-400/10 text-amber-300'
              }`}
            >
              {hasScoutType ? '✓' : '1.'} {tx('Tipo de entidad', 'Entity type')}
            </span>
            <span
              className={`px-2.5 py-1 border font-medium inline-flex items-center gap-1.5 ${
                hasOrgName
                  ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                  : 'border-amber-400/40 bg-amber-400/10 text-amber-300'
              }`}
            >
              {hasOrgName ? '✓' : '2.'} {tx('Nombre oficial', 'Official name')}
            </span>
            <span
              className={`px-2.5 py-1 border font-medium inline-flex items-center gap-1.5 ${
                hasLocation
                  ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
                  : 'border-amber-400/40 bg-amber-400/10 text-amber-300'
              }`}
            >
              {hasLocation ? '✓' : '3.'} {tx('Ciudad y País', 'City & Country')}
            </span>
          </div>
        </div>

        {/* Alert feedback */}
        {message && (
          <div
            className={`p-4 rounded-none border bg-[#121715] flex items-center gap-3 ${
              message.type === 'success'
                ? 'border-[#22C55E]/40 text-[#ECEAE4]'
                : 'border-rose-400/40 text-rose-400'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0 text-[#22C55E]" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            )}
            <p className="text-sm font-medium">{message.text}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form (Left 7 cols) */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
            {/* CA 3.1.1: Tipo de reclutador */}
            <div className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-7 space-y-5">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.03em] flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#A0A8A3]" />
                  <span>{tx('Tipo de reclutador (Obligatorio)', 'Recruiter Type (Mandatory)')}</span>
                </h2>
                <p className="text-xs text-[#A0A8A3] mt-1">
                  {tx(
                    'Define el marco operativo de tu institución o actividad profesional.',
                    'Select the operational framework of your organization or professional activity.'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="scout-type-selector">
                {(['club', 'agente', 'academia', 'independiente'] as ScoutType[]).map((type) => {
                  const cfg = getLocalizedScoutTypeMeta(type);
                  const isSelected = scoutType === type;
                  return (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setScoutType(type)}
                      className={`text-left p-4 rounded-none border transition-colors flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#22C55E] bg-[#161D1A] text-[#ECEAE4]'
                          : 'border-white/[0.09] bg-[#0E1311] hover:bg-[#161D1A] text-[#A0A8A3]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-2">
                        <span className="text-[11px] font-mono font-bold text-[#6D7671] uppercase tracking-wider">
                          {cfg.codeLabel}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-none border ${
                            isSelected
                              ? 'border-[#22C55E]/40 text-[#22C55E] bg-[#121715]'
                              : 'border-white/[0.09] text-[#A0A8A3] bg-[#121715]'
                          }`}
                        >
                          {cfg.tag}
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-[#ECEAE4]">{cfg.label}</div>
                        <p className="text-[11px] text-[#6D7671] mt-1 line-clamp-2">{cfg.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CA 3.1.2: Verificación institucional y datos públicos */}
            <div className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-7 space-y-5">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.03em] flex items-center gap-2">
                  <Building className="w-4 h-4 text-[#A0A8A3]" />
                  <span>{tx('Datos de verificación pública', 'Public Verification Details')}</span>
                </h2>
                <p className="text-xs text-[#A0A8A3] mt-1">
                  {tx(
                    'Esta información es visible para futbolistas y garantiza la legitimidad del club o agencia.',
                    'This information is visible to players and guarantees the legitimacy of your club or agency.'
                  )}
                </p>
              </div>

              <div className="space-y-4">
                {/* Foto / Escudo Oficial */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-none bg-[#0E1311] border border-white/[0.09]">
                  <div className="relative group shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsAvatarModalOpen(true)}
                      className="relative block w-20 h-20 rounded-none border border-white/[0.15] overflow-hidden bg-[#121715] focus:outline-none group-hover:border-[#22C55E] transition-colors cursor-pointer"
                      title={tx('Cambiar escudo o foto de perfil', 'Change club crest or profile photo')}
                    >
                      {!avatarError && (user?.avatar_url || profile?.avatar_url) ? (
                        <img
                          src={getAvatarUrl(user?.avatar_url || profile?.avatar_url) || ''}
                          alt={tx('Escudo o foto oficial', 'Official crest or photo')}
                          className="w-full h-full object-cover"
                          onError={() => setAvatarError(true)}
                        />
                      ) : (
                        <div className="w-full h-full bg-[#121715] text-[#ECEAE4] font-bold text-2xl flex items-center justify-center">
                          {(organizationName?.[0] || 'C').toUpperCase()}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[#ECEAE4]">
                        <Camera className="w-4 h-4 mb-0.5" />
                        <span className="text-[10px] font-semibold">{tx('Cambiar', 'Change')}</span>
                      </div>
                    </button>
                  </div>

                  <div className="flex-1 text-center sm:text-left space-y-1.5">
                    <h3 className="text-xs font-bold text-[#ECEAE4]">
                      {tx('Escudo o foto de perfil institucional', 'Club crest or institutional photo')}
                    </h3>
                    <p className="text-xs text-[#A0A8A3]">
                      {tx(
                        'Sube el escudo oficial de tu club, agencia o tu foto de reclutador. Se reflejará en tu membrete y convocatorias públicas.',
                        'Upload your official club crest, agency logo, or scout portrait. It will appear on your letterhead and public trial postings.'
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsAvatarModalOpen(true)}
                      className="px-3.5 py-1.5 rounded-none bg-[#121715] hover:bg-[#161D1A] border border-white/[0.12] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors mt-1"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#A0A8A3]" />
                      <span>
                        {user?.avatar_url || profile?.avatar_url
                          ? tx('Cambiar imagen', 'Change image')
                          : tx('Subir escudo/foto', 'Upload crest/photo')}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Nombre de la entidad */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-[#ECEAE4]">
                      {tx('Nombre oficial del club o agencia', 'Official club or agency name')}
                    </label>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 bg-amber-400/15 text-amber-300 border border-amber-400/30">
                      {tx('Obligatorio', 'Required')}
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder={tx(
                      'Ej: Club Atlético Scouting / Promesas FC / Grupo Asesores',
                      'e.g. Club Atlético Scouting / Elite Academy FC / Sports Agency'
                    )}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                {/* Categoría / Nivel */}
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1.5">
                    {tx('Categoría / Nivel de competencia', 'Competition category / Division')}
                  </label>
                  <input
                    type="text"
                    value={competitionCategory}
                    onChange={(e) => setCompetitionCategory(e.target.value)}
                    placeholder={tx(
                      'Ej: Primera División AFA, Torneo Federal A, Juveniles AFA, Liga Regional',
                      'e.g. First Division, National Second Tier, Youth Academy League, Regional Division'
                    )}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                {/* Sede: Ciudad y País */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-[#ECEAE4]">
                        {tx('Ciudad de sede', 'Headquarters city')}
                      </label>
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 bg-amber-400/15 text-amber-300 border border-amber-400/30">
                        {tx('Obligatorio', 'Required')}
                      </span>
                    </div>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={tx('Ej: Buenos Aires, Rosario, Córdoba', 'e.g. Buenos Aires, Madrid, Miami')}
                      className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-[#ECEAE4]">
                        {tx('País', 'Country')}
                      </label>
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 bg-amber-400/15 text-amber-300 border border-amber-400/30">
                        {tx('Obligatorio', 'Required')}
                      </span>
                    </div>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder={tx('Ej: Argentina, Uruguay, Chile', 'e.g. Argentina, Spain, United States')}
                      className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                    />
                  </div>
                </div>

                {/* Enlace oficial de verificación */}
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1.5">
                    {tx('Sitio web oficial o perfil social (Opcional)', 'Official website or social profile (Optional)')}
                  </label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-[#6D7671] absolute left-3.5 top-3 pointer-events-none" />
                    <input
                      type="url"
                      value={websiteOrSocial}
                      onChange={(e) => setWebsiteOrSocial(e.target.value)}
                      placeholder={tx(
                        'https://www.clubatletico.com.ar o https://instagram.com/cluboficial',
                        'https://www.officialclub.com or https://instagram.com/officialclub'
                      )}
                      className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] pl-10"
                    />
                  </div>
                  <p className="text-[11px] text-[#6D7671] mt-1">
                    {tx(
                      'Opcional. Si lo incluyes, debe comenzar con http:// o https:// y será clickeable en tu membrete.',
                      'Optional. Must start with http:// or https:// and will appear as a clickable link on your letterhead.'
                    )}
                  </p>
                </div>

                {/* Teléfono de contacto */}
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1.5">
                    {tx('Teléfono institucional / WhatsApp de captación', 'Institutional phone / Scouting WhatsApp')}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#6D7671] absolute left-3.5 top-3 pointer-events-none" />
                    <input
                      type="text"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+54 11 4000-0000"
                      className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] pl-10"
                    />
                  </div>
                </div>

                {/* Resumen Institucional / Bio */}
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1.5">
                    {tx('Resumen institucional y criterio de scouting', 'Institutional summary & scouting criteria')}
                  </label>
                  <textarea
                    rows={4}
                    value={bioSummary}
                    onChange={(e) => setBioSummary(e.target.value)}
                    placeholder={tx(
                      'Describe las categorías que estás observando, el alcance geográfico de la entidad y los perfiles de jugadores que suelen incorporar...',
                      'Describe the age categories you scout, your geographical scope, and the player profiles your club or agency recruits...'
                    )}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                  <p className="text-[11px] text-[#6D7671] font-mono tabular-nums mt-1 text-right">
                    {bioSummary.length}/1000 {tx('caracteres', 'characters')}
                  </p>
                </div>
              </div>

              {/* Botón Guardar */}
              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-3 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center gap-2"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-[#0A0D0C]/30 border-t-[#0A0D0C] rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>
                    {saving
                      ? tx('Guardando...', 'Saving...')
                      : tx('Guardar membrete institucional', 'Save institutional letterhead')}
                  </span>
                </button>
              </div>
            </div>
          </form>

          {/* Real-time Preview (Right 5 cols) */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-8">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
              <span className="text-xs font-semibold text-[#A0A8A3] flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#6D7671]" />
                <span>{tx('Vista previa del membrete', 'Letterhead preview')}</span>
              </span>
              <span className="text-[11px] text-[#22C55E] font-mono uppercase tracking-wider">
                {tx('En vivo', 'Live')}
              </span>
            </div>

            <ScoutLetterheadCard
              profile={previewProfile}
              isOwner={true}
              onProfileUpdated={(updated) => setProfile(updated)}
            />
          </div>
        </div>
      </div>

      {/* Modal de Carga de Foto / Escudo */}
      <AvatarUploadModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
      />
    </div>
  );
}

export default function PerfilInstitucionalWizardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
          <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin" />
        </div>
      }
    >
      <PerfilInstitucionalWizardContent />
    </Suspense>
  );
}
