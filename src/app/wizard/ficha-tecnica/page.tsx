'use client';
import { getAvatarUrl } from '@/utils/avatar';
import { toDateInputValue, cleanDisplayCity, calculateAgeFromDateString } from '@/utils/date';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateFoot } from '@/i18n/football-taxonomy';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { playerApi } from '../../../lib/api';
import { CompletePlayerProfile, PlayerExperience, VideoLink, PreferredFoot, PlayerGender } from '../../../types/player';
import { DigitalCvCard } from '../../../components/cv/DigitalCvCard';
import { GeoLocationFilter } from '../../../components/common/GeoLocationFilter';
import { AvatarUploadModal } from '../../../components/layout/AvatarUploadModal';
import {
  Activity,
  History,
  Video,
  Eye,
  Plus,
  Trash2,
  Edit2,
  Check,
  Star,
  AlertTriangle,
  ExternalLink,
  Camera,
  ShieldCheck,
} from 'lucide-react';

import { POSICIONES_FUTBOL } from '@/constants/staff-departments';

function FichaTecnicaWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, tx } = useLanguage();

  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'biometria' | 'trayectoria' | 'videos' | 'preview'>('biometria');
  const [profile, setProfile] = useState<CompletePlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  // Formulario Biometría (US-2.1)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('2002-05-15');
  const [gender, setGender] = useState<PlayerGender>('masculino');
  const [primaryPosition, setPrimaryPosition] = useState('Delantero Centro');
  const [secondaryPosition, setSecondaryPosition] = useState('');
  const [preferredFoot, setPreferredFoot] = useState<PreferredFoot>('Derecha');
  const [heightCm, setHeightCm] = useState(178);
  const [weightKg, setWeightKg] = useState(74);
  const [nationality, setNationality] = useState('Argentina');
  const [currentCity, setCurrentCity] = useState('Buenos Aires');
  const [currentState, setCurrentState] = useState('CABA (Ciudad Autónoma)');
  const [currentCountry, setCurrentCountry] = useState('Argentina');
  const [currentAddress, setCurrentAddress] = useState('');
  const [hasEuPassport, setHasEuPassport] = useState(false);
  const [canRelocate, setCanRelocate] = useState(true);
  const [guardianConsent, setGuardianConsent] = useState(true);
  const [guardianName, setGuardianName] = useState('');
  const [guardianDni, setGuardianDni] = useState('');
  const [guardianRelationship, setGuardianRelationship] = useState('Padre / Madre');
  const [consentDirectoryVisibility, setConsentDirectoryVisibility] = useState(true);
  const [consentClubNotifications, setConsentClubNotifications] = useState(true);
  const [consentImageRights, setConsentImageRights] = useState(true);
  const [consentDirectWhatsapp, setConsentDirectWhatsapp] = useState(true);
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [bioSummary, setBioSummary] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [xUrl, setXUrl] = useState('');
  const [statsProfileUrl, setStatsProfileUrl] = useState('');

  // Formulario Trayectoria (US-2.2)
  const [expClubName, setExpClubName] = useState('');
  const [expDivision, setExpDivision] = useState('');
  const [expStartYear, setExpStartYear] = useState(2021);
  const [expEndYear, setExpEndYear] = useState(2023);
  const [expIsCurrent, setExpIsCurrent] = useState(false);
  const [expNotes, setExpNotes] = useState('');
  const [editingExpId, setEditingExpId] = useState<string | null>(null);

  // Formulario Videos (US-2.3)
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  // Cálculo de edad automático (CA 2.1.1)
  const calculatedAge = calculateAgeFromDateString(birthDate);

  // Cargar perfil existente si lo hay
  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await playerApi.getMyProfile();
      if (res.data) {
        const p = res.data;
        setProfile(p);
        setFirstName(p.first_name || '');
        setLastName(p.last_name || '');
        setBirthDate(toDateInputValue(p.birth_date, '2002-05-15'));
        setGender(p.gender === 'femenino' ? 'femenino' : 'masculino');
        setPrimaryPosition(p.primary_position || 'Delantero Centro');
        setSecondaryPosition(p.secondary_position || '');
        setPreferredFoot(p.preferred_foot || 'Derecha');
        setHeightCm(p.height_cm || 178);
        setWeightKg(p.weight_kg || 74);
        setNationality(p.nationality || 'Argentina');
        setCurrentCity(cleanDisplayCity(p.current_city) || '');
        setCurrentState(p.current_state || '');
        setCurrentCountry(p.current_country || 'Argentina');
        setCurrentAddress(p.current_address || '');
        setHasEuPassport(p.has_eu_passport ?? false);
        setCanRelocate(p.can_relocate ?? true);
        setGuardianName(p.guardian_name || '');
        setGuardianDni(p.guardian_dni || '');
        setGuardianRelationship(p.guardian_relationship || 'Padre / Madre');
        setConsentDirectoryVisibility(p.consent_directory_visibility ?? true);
        setConsentClubNotifications(p.consent_club_notifications ?? true);
        setConsentImageRights(p.consent_image_rights ?? true);
        setConsentDirectWhatsapp(p.consent_direct_whatsapp ?? true);
        setPhoneWhatsapp(p.phone_whatsapp || '');
        setBioSummary(p.bio_summary || '');
        setInstagramUrl(p.instagram_url || (p as any).instagramUrl || '');
        setTiktokUrl(p.tiktok_url || (p as any).tiktokUrl || '');
        setYoutubeUrl(p.youtube_url || (p as any).youtubeUrl || '');
        setXUrl(p.x_url || (p as any).xUrl || '');
        setStatsProfileUrl(p.stats_profile_url || (p as any).statsProfileUrl || '');
      } else if (user) {
        setFirstName(user.first_name || '');
        setLastName(user.last_name || '');

        if (typeof window !== 'undefined') {
          try {
            const initialGender = window.sessionStorage.getItem('jl_initial_gender');
            if (initialGender === 'femenino' || initialGender === 'masculino') {
              setGender(initialGender);
            }
            const rawConsents = window.sessionStorage.getItem('jl_initial_consents');
            if (rawConsents) {
              const parsed = JSON.parse(rawConsents);
              if (typeof parsed.consentDirectoryVisibility === 'boolean') {
                setConsentDirectoryVisibility(parsed.consentDirectoryVisibility);
              }
              if (typeof parsed.consentClubNotifications === 'boolean') {
                setConsentClubNotifications(parsed.consentClubNotifications);
              }
              if (typeof parsed.consentDirectWhatsapp === 'boolean') {
                setConsentDirectWhatsapp(parsed.consentDirectWhatsapp);
              }
              if (typeof parsed.consentImageRights === 'boolean') {
                setConsentImageRights(parsed.consentImageRights);
              }
            }
          } catch {
            // Ignorar errores de lectura de sessionStorage
          }
        }
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('tipo') === 'staff') {
      router.replace('/wizard/staff');
      return;
    }
    if (isAuthenticated) {
      loadProfile();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading, searchParams, router]);

  // Guardar Biometría (US-2.1)
  const handleSaveBiometrics = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    // CA 2.1.1: Posición secundaria distinta a la principal
    if (secondaryPosition && secondaryPosition === primaryPosition) {
      setMessage({
        type: 'error',
        text: tx(
          'La posición secundaria debe ser diferente de la principal.',
          'Secondary position must be different from primary position.'
        ),
      });
      return;
    }

    if (calculatedAge > 0 && calculatedAge < 16) {
      if (!guardianName.trim() || guardianName.trim().length < 3 || !guardianDni.trim() || guardianDni.trim().length < 6) {
        setMessage({
          type: 'error',
          text: tx(
            'Para futbolistas menores de 16 años, es obligatorio ingresar el Nombre y DNI del Padre, Madre o Tutor Legal.',
            'For players under 16 years old, entering the full name and ID number of a parent or legal guardian is mandatory.'
          ),
        });
        return;
      }
    }

    setSaving(true);
    try {
      const res = await playerApi.saveProfile({
        firstName,
        lastName,
        birthDate,
        gender,
        primaryPosition,
        secondaryPosition: secondaryPosition || undefined,
        preferredFoot,
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        nationality: currentCountry.trim() || nationality || 'Argentina',
        currentCity: currentCity.trim() || 'A especificar',
        currentState: currentState.trim() || undefined,
        currentCountry: currentCountry.trim() || 'Argentina',
        currentAddress: currentAddress.trim() || undefined,
        hasEuPassport,
        canRelocate,
        guardianConsent: calculatedAge < 18 ? guardianConsent : true,
        guardianName: calculatedAge < 18 ? guardianName.trim() || undefined : undefined,
        guardianDni: calculatedAge < 18 ? guardianDni.trim() || undefined : undefined,
        guardianRelationship: calculatedAge < 18 ? guardianRelationship || undefined : undefined,
        consentDirectoryVisibility,
        consentClubNotifications,
        consentImageRights,
        consentDirectWhatsapp,
        phoneWhatsapp: phoneWhatsapp || undefined,
        bioSummary: bioSummary || undefined,
        instagramUrl: instagramUrl.trim() || null,
        tiktokUrl: tiktokUrl.trim() || null,
        youtubeUrl: youtubeUrl.trim() || null,
        xUrl: xUrl.trim() || null,
        statsProfileUrl: statsProfileUrl.trim() || null,
      } as any);

      if (res.data) {
        setProfile(res.data);
        setMessage({
          type: 'success',
          text: tx(
            '¡Datos biométricos y deportivos guardados con éxito!',
            'Biometric and football profile data saved successfully!'
          ),
        });
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al guardar los datos.', 'Error saving profile data.'),
      });
    } finally {
      setSaving(false);
    }
  };

  // Guardar / Editar Experiencia (US-2.2)
  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!profile) {
      setMessage({
        type: 'error',
        text: tx(
          'Primero debes guardar tus datos biométricos en la pestaña anterior.',
          'Please save your biometric details in the first tab before adding club history.'
        ),
      });
      return;
    }

    setSaving(true);
    try {
      if (editingExpId) {
        await playerApi.updateExperience(editingExpId, {
          clubName: expClubName,
          divisionCategory: expDivision,
          startYear: Number(expStartYear),
          endYear: expIsCurrent ? undefined : Number(expEndYear),
          isCurrent: expIsCurrent,
          achievementsNotes: expNotes || undefined,
        });
        setMessage({
          type: 'success',
          text: tx('Registro de club actualizado.', 'Club record updated.'),
        });
        setEditingExpId(null);
      } else {
        await playerApi.addExperience({
          clubName: expClubName,
          divisionCategory: expDivision,
          startYear: Number(expStartYear),
          endYear: expIsCurrent ? undefined : Number(expEndYear),
          isCurrent: expIsCurrent,
          achievementsNotes: expNotes || undefined,
        });
        setMessage({
          type: 'success',
          text: tx('Club agregado a tu trayectoria.', 'Club added to your career history.'),
        });
      }

      // Limpiar formulario y recargar lista de experiencias
      setExpClubName('');
      setExpDivision('');
      setExpNotes('');
      setExpIsCurrent(false);
      await loadProfile();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al guardar la experiencia.', 'Error saving experience.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEditExperience = (exp: PlayerExperience) => {
    setEditingExpId(exp.id);
    setExpClubName(exp.club_name);
    setExpDivision(exp.division_category);
    setExpStartYear(exp.start_year);
    setExpEndYear(exp.end_year || new Date().getFullYear());
    setExpIsCurrent(exp.is_current);
    setExpNotes(exp.achievements_notes || '');
  };

  const handleDeleteExperience = async (id: string) => {
    if (!confirm(tx('¿Deseas eliminar este registro de club?', 'Do you want to delete this club record?'))) return;
    try {
      await playerApi.deleteExperience(id);
      setMessage({ type: 'success', text: tx('Registro eliminado.', 'Record deleted.') });
      await loadProfile();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al eliminar.', 'Error deleting record.'),
      });
    }
  };

  // Vincular Video (US-2.3)
  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!profile) {
      setMessage({
        type: 'error',
        text: tx(
          'Primero debes guardar tus datos biométricos en la primera pestaña.',
          'Please save your biometric details in the first tab before linking videos.'
        ),
      });
      return;
    }

    if (profile.videos && profile.videos.length >= 5) {
      setMessage({
        type: 'error',
        text: tx(
          'Has alcanzado el límite máximo permitido de 5 videos.',
          'You have reached the maximum limit of 5 highlight videos.'
        ),
      });
      return;
    }

    setSaving(true);
    try {
      await playerApi.addVideoLink({
        title: videoTitle,
        url: videoUrl,
      });
      setMessage({
        type: 'success',
        text: tx('Video de jugadas vinculado exitosamente.', 'Highlight video linked successfully.'),
      });
      setVideoTitle('');
      setVideoUrl('');
      await loadProfile();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al vincular el video.', 'Error linking video.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm(tx('¿Deseas desvincular este video?', 'Do you want to unlink this video?'))) return;
    try {
      await playerApi.deleteVideoLink(id);
      setMessage({ type: 'success', text: tx('Video desvinculado.', 'Video unlinked.') });
      await loadProfile();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al eliminar el video.', 'Error removing video.'),
      });
    }
  };

  const handleSetFeaturedVideo = async (id: string) => {
    try {
      await playerApi.setFeaturedVideo(id);
      setMessage({
        type: 'success',
        text: tx('Video principal actualizado.', 'Featured video updated.'),
      });
      await loadProfile();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al marcar video principal.', 'Error setting featured video.'),
      });
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-[60vh] bg-[#0A0D0C] flex flex-col items-center justify-center text-center p-8 text-[#A0A8A3]">
        <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin mb-3" />
        <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
          {tx('Cargando ficha técnica...', 'Loading player profile...')}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Título de la sección */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/[0.09]">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
              {tx('Expediente deportivo', 'Sporting Dossier')}
            </span>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx('Ficha técnica', 'Player Profile')}
            </h1>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {tx(
                'Datos biométricos, trayectoria deportiva y videos de jugadas.',
                'Biometric attributes, club career history, and highlight videos.'
              )}
            </p>
          </div>

          {profile && (
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <Link
                href="/destacar"
                className="px-4 py-2 rounded-none border border-[#22C55E]/45 bg-[#16211B] hover:bg-[#22C55E] text-[#22C55E] hover:text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-2 transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>
                  {profile.is_featured
                    ? tx('En 1.ª página (Top 15)', 'On Page 1 (Top 15)')
                    : tx('Destacar en 1.ª página', 'Boost to Page 1')}
                </span>
              </Link>

              <Link
                href={`/perfil/${profile.id}`}
                target="_blank"
                className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-[#A0A8A3]" />
                <span>{tx('Ver ficha pública', 'View public profile')}</span>
                <ExternalLink className="w-3 h-3 text-[#6D7671]" />
              </Link>
            </div>
          )}
        </div>

        {/* Alerta de Estado */}
        {message && (
          <div
            data-testid="wizard-alert-message"
            className={`mb-6 p-4 rounded-none border text-sm flex items-start gap-3 bg-[#121715] ${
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

        {/* Tabs de Navegación del Wizard */}
        <div className="flex border-b border-white/[0.09] gap-0 mb-8 overflow-x-auto no-scrollbar scroll-smooth -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            type="button"
            data-testid="tab-biometria"
            onClick={() => setActiveTab('biometria')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs uppercase tracking-wider font-mono border-b-2 rounded-none transition-colors whitespace-nowrap ${
              activeTab === 'biometria'
                ? 'border-[#22C55E] text-[#ECEAE4] bg-[#121715] font-bold'
                : 'border-transparent text-[#6D7671] hover:text-[#ECEAE4] hover:bg-[#121715]/50'
            }`}
          >
            <Activity className={`w-3.5 h-3.5 ${activeTab === 'biometria' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
            <span>{tx('01. Biometría y posición', '01. Biometrics & Position')}</span>
          </button>

          <button
            type="button"
            data-testid="tab-trayectoria"
            onClick={() => setActiveTab('trayectoria')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs uppercase tracking-wider font-mono border-b-2 rounded-none transition-colors whitespace-nowrap ${
              activeTab === 'trayectoria'
                ? 'border-[#22C55E] text-[#ECEAE4] bg-[#121715] font-bold'
                : 'border-transparent text-[#6D7671] hover:text-[#ECEAE4] hover:bg-[#121715]/50'
            }`}
          >
            <History className={`w-3.5 h-3.5 ${activeTab === 'trayectoria' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
            <span>
              {tx('02. Trayectoria', '02. Career History')} ({profile?.experiences?.length || 0})
            </span>
          </button>

          <button
            type="button"
            data-testid="tab-videos"
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs uppercase tracking-wider font-mono border-b-2 rounded-none transition-colors whitespace-nowrap ${
              activeTab === 'videos'
                ? 'border-[#22C55E] text-[#ECEAE4] bg-[#121715] font-bold'
                : 'border-transparent text-[#6D7671] hover:text-[#ECEAE4] hover:bg-[#121715]/50'
            }`}
          >
            <Video className={`w-3.5 h-3.5 ${activeTab === 'videos' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
            <span>
              {tx('03. Videos', '03. Videos')} ({profile?.videos?.length || 0}/5)
            </span>
          </button>

          <button
            type="button"
            data-testid="tab-preview"
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs uppercase tracking-wider font-mono border-b-2 rounded-none transition-colors whitespace-nowrap ${
              activeTab === 'preview'
                ? 'border-[#22C55E] text-[#ECEAE4] bg-[#121715] font-bold'
                : 'border-transparent text-[#6D7671] hover:text-[#ECEAE4] hover:bg-[#121715]/50'
            }`}
          >
            <Eye className={`w-3.5 h-3.5 ${activeTab === 'preview' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
            <span>{tx('04. Previsualización', '04. Preview')}</span>
          </button>
        </div>

        {/* TAB 1: BIOMETRÍA Y POSICIÓN (US-2.1) */}
        {activeTab === 'biometria' && (
          <form onSubmit={handleSaveBiometrics} className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8 space-y-6">
            <div className="border-b border-white/[0.08] pb-4">
              <h2 className="jl-display text-lg font-bold text-[#ECEAE4] tracking-[-0.03em]">
                {tx('Datos personales y biometría', 'Personal Details & Biometrics')}
              </h2>
              <p className="text-xs text-[#A0A8A3] mt-0.5">
                {tx(
                  'Completa tus medidas físicas y características futbolísticas para los clubes.',
                  'Complete your physical measurements and tactical attributes for clubs and scouts.'
                )}
              </p>
            </div>

            {/* Foto de perfil integrada directamente con Nombre y Apellido */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-white/[0.08]">
              <div className="relative group shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  className="relative block w-20 h-20 sm:w-24 sm:h-24 rounded-full border border-white/[0.15] overflow-hidden bg-[#0E1311] focus:outline-none group-hover:border-[#22C55E] transition-colors"
                  title={tx('Toca para cambiar foto de perfil', 'Click to change profile photo')}
                >
                  {user?.avatar_url ? (
                    <img
                      src={getAvatarUrl(user.avatar_url) || ''}
                      alt={tx('Foto de perfil', 'Profile photo')}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#0E1311] text-[#ECEAE4] font-bold text-xl sm:text-2xl flex items-center justify-center uppercase">
                      {(firstName?.[0] || user?.first_name?.[0] || 'J')}{(lastName?.[0] || user?.last_name?.[0] || 'L')}
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-[#ECEAE4]">
                    <Camera className="w-4 h-4" />
                    <span className="text-[10px] font-semibold">{tx('Cambiar', 'Change')}</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  className="absolute bottom-0 right-0 bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] p-1.5 rounded-none transition-colors"
                  title={tx('Modificar foto de perfil', 'Edit profile photo')}
                >
                  <Camera className="w-3 h-3" />
                </button>
              </div>

              <div className="flex-1 w-full space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                      {tx('Nombre', 'First name')}
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                      placeholder={tx('Tu nombre', 'Your first name')}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                      {tx('Apellido', 'Last name')}
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                      placeholder={tx('Tu apellido', 'Your last name')}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAvatarModalOpen(true)}
                    className="text-xs text-[#ECEAE4] hover:text-[#22C55E] font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#A0A8A3]" />
                    <span>
                      {user?.avatar_url
                        ? tx('Modificar foto de perfil', 'Edit profile photo')
                        : tx('Subir foto de perfil', 'Upload profile photo')}
                    </span>
                  </button>
                  <span className="text-[11px] text-[#6D7671] font-mono">
                    {tx('JPEG, PNG o WebP · máx. 5 MB', 'JPEG, PNG or WebP · max 5 MB')}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-none border border-white/[0.09] bg-[#0E1311]">
              <label className="block text-xs font-semibold text-[#A0A8A3] mb-2">
                {tx('Rama deportiva / Categoría *', 'Football Division / Branch *')}
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { value: 'masculino', es: 'Fútbol Masculino', en: 'Men’s Football' },
                    { value: 'femenino', es: 'Fútbol Femenino', en: 'Women’s Football' },
                  ] as const
                ).map((opt) => {
                  const selected = gender === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      data-testid={`btn-gender-${opt.value}`}
                      onClick={() => setGender(opt.value)}
                      className={`py-2.5 px-3 text-xs font-semibold border transition-colors text-center cursor-pointer ${
                        selected
                          ? 'border-[#22C55E] bg-[#161D1A] text-[#ECEAE4]'
                          : 'border-white/[0.1] bg-[#121715] text-[#A0A8A3] hover:text-[#ECEAE4]'
                      }`}
                    >
                      {tx(opt.es, opt.en)}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#6D7671] mt-1.5">
                {tx(
                  'Define en qué directorio te verán los clubes (/jugadores o /jugadoras) y qué convocatorias aparecen primero.',
                  'Determines which scouting directory displays your profile (/jugadores or /jugadoras) and filters matching trials.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Fecha de nacimiento', 'Date of birth')}{' '}
                  <span className="text-[#22C55E] font-mono tabular-nums">
                    ({calculatedAge} {tx('años', 'yrs')})
                  </span>
                </label>
                <input
                  type="date"
                  required
                  data-testid="input-birth-date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Altura (cm):', 'Height (cm):')}{' '}
                  <strong className="text-[#ECEAE4] tabular-nums">{heightCm} cm</strong>
                </label>
                <input
                  type="number"
                  min={130}
                  max={220}
                  required
                  data-testid="input-height"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Peso (kg):', 'Weight (kg):')}{' '}
                  <strong className="text-[#ECEAE4] tabular-nums">{weightKg} kg</strong>
                </label>
                <input
                  type="number"
                  min={40}
                  max={130}
                  required
                  data-testid="input-weight"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Posición principal *', 'Primary position *')}
                </label>
                <select
                  value={primaryPosition}
                  data-testid="select-primary-position"
                  onChange={(e) => setPrimaryPosition(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
                >
                  {POSICIONES_FUTBOL.map((pos) => (
                    <option key={pos} value={pos}>
                      {translatePosition(pos, locale)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Posición secundaria (Opcional)', 'Secondary position (Optional)')}
                </label>
                <select
                  value={secondaryPosition}
                  data-testid="select-secondary-position"
                  onChange={(e) => setSecondaryPosition(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
                >
                  <option value="">{tx('Ninguna', 'None')}</option>
                  {POSICIONES_FUTBOL.filter((p) => p !== primaryPosition).map((pos) => (
                    <option key={pos} value={pos}>
                      {translatePosition(pos, locale)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Pierna hábil *', 'Preferred foot *')}
                </label>
                <select
                  value={preferredFoot}
                  data-testid="select-preferred-foot"
                  onChange={(e) => setPreferredFoot(e.target.value as PreferredFoot)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
                >
                  <option value="Derecha">{translateFoot('Derecha', locale)}</option>
                  <option value="Izquierda">{translateFoot('Izquierda', locale)}</option>
                  <option value="Ambidiestro">{translateFoot('Ambidiestro', locale)}</option>
                </select>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-none border border-white/[0.09] bg-[#0E1311] space-y-4">
              <GeoLocationFilter
                country={currentCountry}
                state={currentState}
                city={currentCity}
                showAllCountriesOption={false}
                onChange={({ country: c, state: s, city: ct }) => {
                  setCurrentCountry(c || 'Argentina');
                  setNationality(c || 'Argentina');
                  setCurrentState(s || '');
                  setCurrentCity(ct || '');
                }}
                compact={true}
              />

              <div className="pt-3 border-t border-white/[0.08]">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6D7671] mb-1">
                  {tx(
                    "Otro país, provincia o localidad (completar solo si elegiste 'Otro')",
                    "Other country, state/province or city (complete only if you selected 'Other')"
                  )}
                </label>
                <input
                  type="text"
                  value={currentAddress}
                  onChange={(e) => setCurrentAddress(e.target.value)}
                  maxLength={255}
                  placeholder={tx(
                    "Si elegiste 'Otro', escribe aquí de dónde eres (país, provincia y localidad)",
                    "If you selected 'Other', enter your country, state/province and city here"
                  )}
                  className="form-control rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] text-xs"
                />
              </div>
            </div>

            {/* CA 2.1.2: Pasaporte Comunitario y Reubicación */}
            <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.09] space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="eu_passport"
                  data-testid="checkbox-eu-passport"
                  checked={hasEuPassport}
                  onChange={(e) => setHasEuPassport(e.target.checked)}
                  className="w-4 h-4 rounded-none accent-[#22C55E] cursor-pointer border-white/[0.2] bg-[#121715]"
                />
                <label htmlFor="eu_passport" className="text-sm font-medium text-[#ECEAE4] cursor-pointer">
                  {tx('Posee pasaporte comunitario / europeo', 'Holds EU / European passport')}
                </label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="relocate"
                  data-testid="checkbox-can-relocate"
                  checked={canRelocate}
                  onChange={(e) => setCanRelocate(e.target.checked)}
                  className="w-4 h-4 rounded-none accent-[#22C55E] cursor-pointer border-white/[0.2] bg-[#121715]"
                />
                <label htmlFor="relocate" className="text-sm font-medium text-[#ECEAE4] cursor-pointer">
                  {tx(
                    'Dispuesto a viajar / reubicarse internacionalmente',
                    'Willing to travel / relocate internationally'
                  )}
                </label>
              </div>

              {calculatedAge > 0 && calculatedAge < 18 && (
                <div className="pt-3 border border-amber-400/30 bg-[#121715] p-4 rounded-none space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-amber-400" />
                      <span>
                        {calculatedAge < 16
                          ? tx(
                              'Protección reforzada para menores de 16 años',
                              'Enhanced safeguarding for players under 16'
                            )
                          : tx(
                              'Autorización parental para menores de 18 años (16 y 17 años)',
                              'Parental authorization for players under 18 (ages 16–17)'
                            )}
                      </span>
                    </span>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-none bg-[#0E1311] text-amber-400 border border-amber-400/30 tabular-nums">
                      {calculatedAge} {tx('años', 'yrs')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#A0A8A3] mb-1">
                        {tx('Nombre y apellido del padre/tutor', 'Parent / guardian full name')}{' '}
                        {calculatedAge < 16 ? '*' : tx('(Recomendado)', '(Recommended)')}
                      </label>
                      <input
                        type="text"
                        required={calculatedAge < 16}
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder={tx('Ej. Roberto Gómez', 'e.g. Robert Gomez')}
                        data-testid="input-guardian-name"
                        className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#A0A8A3] mb-1">
                        {tx('DNI / Documento del adulto', 'Parent / guardian ID number')}{' '}
                        {calculatedAge < 16 ? '*' : tx('(Recomendado)', '(Recommended)')}
                      </label>
                      <input
                        type="text"
                        required={calculatedAge < 16}
                        value={guardianDni}
                        onChange={(e) => setGuardianDni(e.target.value)}
                        placeholder={tx('Ej. 24555666', 'e.g. 24555666')}
                        data-testid="input-guardian-dni"
                        className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#A0A8A3] mb-1">
                        {tx('Vínculo parental', 'Relationship')}
                      </label>
                      <select
                        value={guardianRelationship}
                        onChange={(e) => setGuardianRelationship(e.target.value)}
                        className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs cursor-pointer"
                      >
                        <option value="Padre / Madre">{tx('Padre / Madre', 'Father / Mother')}</option>
                        <option value="Tutor Legal">{tx('Tutor Legal', 'Legal Guardian')}</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-1">
                    <input
                      type="checkbox"
                      id="guardian_consent"
                      required
                      checked={guardianConsent}
                      onChange={(e) => setGuardianConsent(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded-none accent-[#22C55E] cursor-pointer border-white/[0.2] bg-[#0E1311]"
                    />
                    <label htmlFor="guardian_consent" className="text-xs text-[#A0A8A3] cursor-pointer leading-relaxed">
                      {tx(
                        'Declaración de responsabilidad parental: Confirmo contar con el consentimiento expreso del padre, madre o tutor legal identificado arriba para la publicación de esta ficha deportiva.',
                        'Parental responsibility declaration: I confirm that I have express consent from the parent or legal guardian identified above to publish this sporting profile.'
                      )}
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                {tx('Teléfono WhatsApp de contacto', 'Contact WhatsApp phone')}
              </label>
              <input
                type="text"
                placeholder="+5491112345678"
                value={phoneWhatsapp}
                onChange={(e) => setPhoneWhatsapp(e.target.value.replace(/\s+/g, ''))}
                data-testid="input-phone-whatsapp"
                className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
              />
              <p className="text-[11px] text-[#6D7671] font-mono mt-1">
                {tx(
                  'Ejemplo Argentina: +5491112345678 · Ejemplo España: +34612345678 · Visible únicamente para reclutadores registrados.',
                  'Argentina example: +5491112345678 · Spain example: +34612345678 · Visible only to registered scouts and clubs.'
                )}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                {tx(
                  'Breve resumen / Características de juego (Máximo 600 caracteres)',
                  'Brief summary / Playing style & strengths (Max 600 characters)'
                )}
              </label>
              <textarea
                rows={3}
                maxLength={600}
                placeholder={tx(
                  'Delantero con buen juego aéreo, desmarque en velocidad y definición con ambas piernas...',
                  'Striker with strong aerial presence, runs in behind at pace, and clinical two-footed finishing...'
                )}
                value={bioSummary}
                onChange={(e) => setBioSummary(e.target.value)}
                className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
              />
              <p className="text-[11px] text-[#6D7671] mt-1">
                {tx(
                  'Por tu privacidad y seguridad, no incluyas historias clínicas, serologías ni diagnósticos médicos sensibles en este resumen público.',
                  'For your privacy and safety, do not include medical records, lab results, or sensitive clinical diagnoses in this public summary.'
                )}
              </p>
            </div>

            {/* DT-25: Redes Sociales y Perfiles Deportivos Externos */}
            <div className="pt-4 border-t border-white/[0.08] space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#ECEAE4]">
                  {tx('Redes sociales y perfiles deportivos (Opcional)', 'Social & scouting profiles (Optional)')}
                </h3>
                <p className="text-xs text-[#A0A8A3] mt-0.5">
                  {tx(
                    'Ingresa enlaces seguros con https://. En menores de 18 años, tus redes personales (Instagram, TikTok, X) solo serán visibles para clubes autenticados.',
                    'Enter secure https:// links. For players under 18, personal social networks (Instagram, TikTok, X) are only visible to authenticated clubs.'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                    Instagram
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.instagram.com/tu_usuario"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    data-testid="input-instagram-url"
                    className="form-control w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                    TikTok
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.tiktok.com/@tu_usuario"
                    value={tiktokUrl}
                    onChange={(e) => setTiktokUrl(e.target.value)}
                    data-testid="input-tiktok-url"
                    className="form-control w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                    YouTube
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/@tu_canal"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    data-testid="input-youtube-url"
                    className="form-control w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                    X (Twitter)
                  </label>
                  <input
                    type="url"
                    placeholder="https://x.com/tu_usuario"
                    value={xUrl}
                    onChange={(e) => setXUrl(e.target.value)}
                    data-testid="input-x-url"
                    className="form-control w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                    {tx(
                      'Perfil estadístico o web externa (Transfermarkt, LinkedIn, Soccerway, etc.)',
                      'Stats or external profile (Transfermarkt, LinkedIn, Soccerway, etc.)'
                    )}
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.transfermarkt.com.ar/... o https://www.linkedin.com/in/..."
                    value={statsProfileUrl}
                    onChange={(e) => setStatsProfileUrl(e.target.value)}
                    data-testid="input-stats-profile-url"
                    className="form-control w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              data-testid="btn-save-biometrics"
              className="w-full py-3.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-sm transition-colors flex items-center justify-center gap-2"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-[#0A0D0C]/30 border-t-[#0A0D0C] rounded-full animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{tx('Guardar datos biométricos', 'Save biometric details')}</span>
            </button>
          </form>
        )}

        {/* TAB 2: TRAYECTORIA DEPORTIVA (US-2.2) */}
        {activeTab === 'trayectoria' && (
          <div className="space-y-6">
            <form onSubmit={handleSaveExperience} className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8 space-y-4">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
                  {editingExpId
                    ? tx('Editar experiencia', 'Edit club experience')
                    : tx('Agregar club o escuela de fútbol', 'Add club or football academy')}
                </h2>
                <p className="text-xs text-[#A0A8A3] mt-1">
                  {tx(
                    'Registra tu trayectoria cronológica sin adjuntar certificados ni archivos.',
                    'Log your chronological career history cleanly without uploading heavy files.'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Nombre del club *', 'Club name *')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={tx('Ej. Club Atlético Huracán', 'e.g. Club Atlético Huracán')}
                    data-testid="input-exp-club"
                    value={expClubName}
                    onChange={(e) => setExpClubName(e.target.value)}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Categoría / División *', 'Category / Division *')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={tx(
                      'Ej. Reserva / Cuarta División / Liga Regional',
                      'e.g. Reserve Squad / U-19 Academy / Regional League'
                    )}
                    data-testid="input-exp-division"
                    value={expDivision}
                    onChange={(e) => setExpDivision(e.target.value)}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Año inicio *', 'Start year *')}
                  </label>
                  <input
                    type="number"
                    min={1990}
                    max={new Date().getFullYear() + 1}
                    required
                    value={expStartYear}
                    onChange={(e) => setExpStartYear(Number(e.target.value))}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                {!expIsCurrent && (
                  <div>
                    <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                      {tx('Año fin', 'End year')}
                    </label>
                    <input
                      type="number"
                      min={1990}
                      max={new Date().getFullYear() + 1}
                      value={expEndYear}
                      onChange={(e) => setExpEndYear(Number(e.target.value))}
                      className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                    />
                  </div>
                )}

                <div className="pt-5">
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#ECEAE4] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={expIsCurrent}
                      onChange={(e) => setExpIsCurrent(e.target.checked)}
                      className="w-4 h-4 rounded-none accent-[#22C55E] cursor-pointer border-white/[0.2] bg-[#0E1311]"
                    />
                    <span>{tx('Actualmente aquí', 'Currently here')}</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Logros o notas breves (Máx 300 caracteres)', 'Achievements or brief notes (Max 300 characters)')}
                </label>
                <input
                  type="text"
                  maxLength={300}
                  placeholder={tx(
                    'Ej. Titular indiscutido, 14 goles en temporada...',
                    'e.g. Regular starter, 14 goals during the season...'
                  )}
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  data-testid="btn-save-experience"
                  className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {editingExpId
                      ? tx('Actualizar registro', 'Update record')
                      : tx('Añadir a mi trayectoria', 'Add to career history')}
                  </span>
                </button>
                {editingExpId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingExpId(null);
                      setExpClubName('');
                      setExpDivision('');
                      setExpNotes('');
                    }}
                    className="px-4 py-2.5 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] text-[#ECEAE4] font-semibold text-xs transition-colors"
                  >
                    {tx('Cancelar', 'Cancel')}
                  </button>
                )}
              </div>
            </form>

            {/* Lista de Experiencias */}
            <div className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8">
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.03em] mb-4">
                {tx('Historial registrado', 'Recorded club history')} ({profile?.experiences?.length || 0})
              </h3>

              {profile?.experiences && profile.experiences.length > 0 ? (
                <div className="divide-y divide-white/[0.08] border border-white/[0.08]" data-testid="experience-list">
                  {profile.experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-4 bg-[#0E1311] hover:bg-[#161D1A] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-[#ECEAE4] text-sm">{exp.club_name}</span>
                          <span className="text-xs text-[#22C55E] font-mono bg-[#121715] px-2 py-0.5 rounded-none border border-white/[0.09] tabular-nums">
                            {exp.start_year} — {exp.is_current ? tx('Presente', 'Present') : exp.end_year}
                          </span>
                        </div>
                        <div className="text-xs text-[#A0A8A3] mt-0.5">{exp.division_category}</div>
                        {exp.achievements_notes && (
                          <div className="text-xs text-[#6D7671] mt-1 italic">{exp.achievements_notes}</div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleEditExperience(exp)}
                          className="p-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] transition-colors"
                          title={tx('Editar', 'Edit')}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteExperience(exp.id)}
                          className="p-2 rounded-none border border-rose-400/30 bg-[#121715] hover:bg-rose-950/30 text-rose-400 transition-colors"
                          title={tx('Eliminar', 'Delete')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6D7671] text-center py-6 border border-dashed border-white/[0.09] bg-[#0E1311]">
                  {tx('Aún no has agregado clubes a tu trayectoria.', 'You have not added any clubs to your career history yet.')}
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: VIDEOS DE JUGADAS POR ENLACE EXTERNO (US-2.3) */}
        {activeTab === 'videos' && (
          <div className="space-y-6">
            <form onSubmit={handleAddVideo} className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8 space-y-4">
              <div className="border-b border-white/[0.08] pb-3">
                <div className="flex items-center justify-between">
                  <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
                    {tx('Vincular compilado de jugadas', 'Link highlight reel')}
                  </h2>
                  <span className="text-xs font-mono text-[#ECEAE4] bg-[#0E1311] px-2.5 py-1 rounded-none border border-white/[0.09] tabular-nums">
                    {profile?.videos?.length || 0} / 5 {tx('enlaces', 'links')}
                  </span>
                </div>
                <p className="text-xs text-[#A0A8A3] mt-1">
                  {tx(
                    'Comparte tus jugadas pegando directamente el enlace de tu compilado en YouTube, Vimeo o Google Drive.',
                    'Share your football highlights by pasting your public YouTube, Vimeo, or Google Drive link.'
                  )}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Título del video *', 'Video title *')}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder={tx(
                    'Ej. Highlights Temporada 2024 / Goles y Asistencias',
                    'e.g. 2024 Season Highlights / Goals & Assists'
                  )}
                  data-testid="input-video-title"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('URL del video (YouTube, Vimeo o Google Drive) *', 'Video URL (YouTube, Vimeo or Google Drive) *')}
                </label>
                <input
                  type="url"
                  required
                  placeholder={tx(
                    'https://www.youtube.com/watch?v=... o https://youtu.be/... o Google Drive',
                    'https://www.youtube.com/watch?v=... or https://youtu.be/... or Google Drive'
                  )}
                  data-testid="input-video-url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] font-mono text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={saving || (profile?.videos && profile.videos.length >= 5)}
                data-testid="btn-add-video"
                className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center gap-1.5 disabled:opacity-40"
              >
                <Plus className="w-4 h-4" />
                <span>{tx('Vincular video', 'Link video')}</span>
              </button>
            </form>

            {/* Lista de Videos Vinculados */}
            <div className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8">
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.03em] mb-4">
                {tx('Videos vinculados', 'Linked videos')}
              </h3>

              {profile?.videos && profile.videos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" data-testid="video-list">
                  {profile.videos.map((vid) => (
                    <div
                      key={vid.id}
                      className={`p-4 bg-[#0E1311] rounded-none border transition-colors ${
                        vid.is_featured ? 'border-[#22C55E]' : 'border-white/[0.09]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div>
                          <span className="font-bold text-[#ECEAE4] text-sm block">{vid.title}</span>
                          <span className="text-[11px] text-[#6D7671] font-mono uppercase">
                            {vid.provider} · ID: {vid.video_id}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideo(vid.id)}
                          className="p-1.5 text-[#6D7671] hover:text-rose-400 rounded-none hover:bg-[#161D1A] transition-colors"
                          title={tx('Eliminar', 'Delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="pt-2.5 flex items-center justify-between border-t border-white/[0.08]">
                        {vid.is_featured ? (
                          <span className="inline-flex items-center gap-1 text-xs text-[#22C55E] font-bold">
                            <Star className="w-3.5 h-3.5 fill-[#22C55E] text-[#22C55E]" />
                            <span>{tx('Video principal', 'Featured video')}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetFeaturedVideo(vid.id)}
                            className="text-xs text-[#A0A8A3] hover:text-[#ECEAE4] flex items-center gap-1 font-semibold transition-colors"
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>{tx('Elegir como principal', 'Set as featured')}</span>
                          </button>
                        )}

                        <a
                          href={vid.clean_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#ECEAE4] hover:text-[#22C55E] font-mono transition-colors"
                        >
                          {tx('Abrir ↗', 'Open ↗')}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6D7671] text-center py-6 border border-dashed border-white/[0.09] bg-[#0E1311]">
                  {tx('Aún no has vinculado ningún video de jugadas.', 'You have not linked any highlight videos yet.')}
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PREVISUALIZACIÓN DE LA FICHA TÉCNICA (US-2.4) */}
        {activeTab === 'preview' && (
          <div className="space-y-6">
            {profile ? (
              <DigitalCvCard
                player={{
                  ...profile,
                  avatar_url: user?.avatar_url || profile.avatar_url,
                }}
                isOwner={true}
              />
            ) : (
              <div className="bg-[#121715] border border-white/[0.09] rounded-none text-[#A0A8A3] p-12 text-center">
                <p className="text-sm">
                  {tx(
                    'Guarda tus datos biométricos en la primera pestaña para generar tu ficha técnica.',
                    'Save your biometric details in the first tab to generate your digital player profile.'
                  )}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Modal para subir / cambiar foto de perfil */}
        <AvatarUploadModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
        />
      </div>
    </div>
  );
}

export default function FichaTecnicaWizardPage() {
  const { tx } = useLanguage();
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[60vh] bg-[#0A0D0C] flex flex-col items-center justify-center text-center p-8 text-[#A0A8A3]">
          <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin mb-3" />
          <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
            {tx('Cargando asistente de ficha técnica...', 'Loading player profile wizard...')}
          </p>
        </div>
      }
    >
      <FichaTecnicaWizardContent />
    </Suspense>
  );
}
