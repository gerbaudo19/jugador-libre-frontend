'use client';
import { getAvatarUrl } from '@/utils/avatar';
import { toDateInputValue, cleanDisplayCity } from '@/utils/date';
import { useLanguage } from '@/context/LanguageContext';
import { translatePosition, translateStaffDepartment } from '@/i18n/football-taxonomy';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { playerApi } from '../../../lib/api';
import { CompletePlayerProfile, PlayerExperience } from '../../../types/player';
import { StaffCvCard } from '../../../components/cv/StaffCvCard';
import { GeoLocationFilter } from '../../../components/common/GeoLocationFilter';
import { AvatarUploadModal } from '../../../components/layout/AvatarUploadModal';
import { STAFF_DEPARTMENTS } from '../../../constants/staff-departments';
import {
  Briefcase,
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
} from 'lucide-react';

function StaffWizardContent() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, updateUser, switchProfileMode } = useAuth();
  const [switchingToPlayer, setSwitchingToPlayer] = useState(false);
  const { locale, tx } = useLanguage();

  const [activeTab, setActiveTab] = useState<'perfil' | 'trayectoria' | 'portafolio' | 'preview'>('perfil');
  const [profile, setProfile] = useState<CompletePlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  // Formulario Perfil Profesional de Staff
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('1988-06-15');
  const [departmentId, setDepartmentId] = useState<string>('cuerpo-tecnico');
  const [primaryPosition, setPrimaryPosition] = useState('Director Técnico (DT) / Entrenador Principal');
  const [secondaryPosition, setSecondaryPosition] = useState('');
  const [licensesCredentials, setLicensesCredentials] = useState('');
  const [toolsSoftware, setToolsSoftware] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [nationality, setNationality] = useState('Argentina');
  const [currentCity, setCurrentCity] = useState('Buenos Aires');
  const [currentState, setCurrentState] = useState('CABA (Ciudad Autónoma)');
  const [currentCountry, setCurrentCountry] = useState('Argentina');
  const [currentAddress, setCurrentAddress] = useState('');
  const [hasEuPassport, setHasEuPassport] = useState(false);
  const [canRelocate, setCanRelocate] = useState(true);
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [bioSummary, setBioSummary] = useState('');

  // Consentimientos
  const [consentDirectoryVisibility, setConsentDirectoryVisibility] = useState(true);
  const [consentClubNotifications, setConsentClubNotifications] = useState(true);
  const [consentImageRights, setConsentImageRights] = useState(true);
  const [consentDirectWhatsapp, setConsentDirectWhatsapp] = useState(true);

  // Formulario Trayectoria
  const [expClubName, setExpClubName] = useState('');
  const [expDivision, setExpDivision] = useState('');
  const [expStartYear, setExpStartYear] = useState(2020);
  const [expEndYear, setExpEndYear] = useState(2024);
  const [expIsCurrent, setExpIsCurrent] = useState(false);
  const [expNotes, setExpNotes] = useState('');
  const [editingExpId, setEditingExpId] = useState<string | null>(null);

  // Formulario Portafolio & Videos
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const currentDept = STAFF_DEPARTMENTS.find((d) => d.id === departmentId) || STAFF_DEPARTMENTS[0];
  const localizedDept = translateStaffDepartment(currentDept, locale);

  const calculateAge = (dateStr: string) => {
    if (!dateStr) return 0;
    const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return 0;
    const by = parseInt(m[1], 10);
    const bm = parseInt(m[2], 10) - 1;
    const bd = parseInt(m[3], 10);
    const today = new Date();
    let age = today.getFullYear() - by;
    const md = today.getMonth() - bm;
    if (md < 0 || (md === 0 && today.getDate() < bd)) age--;
    return age > 0 ? age : 0;
  };

  const calculatedAge = calculateAge(birthDate);

  // Cargar perfil existente
  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await playerApi.getMyProfile();
      if (res.data) {
        const p = res.data;
        setProfile(p);
        setFirstName(p.first_name || '');
        setLastName(p.last_name || '');
        setBirthDate(toDateInputValue(p.birth_date, '1988-06-15'));
        setPrimaryPosition(p.primary_position || 'Director Técnico (DT) / Entrenador Principal');
        setSecondaryPosition(p.secondary_position || '');
        setLicensesCredentials(p.licenses_credentials || '');
        setToolsSoftware(p.tools_software || '');
        setLinkedinUrl(p.linkedin_url || (p as any).linkedinUrl || '');
        setWebsiteUrl(p.website_url || (p as any).websiteUrl || '');
        setPortfolioUrl(p.portfolio_url || (p as any).portfolioUrl || '');
        setNationality(p.nationality || 'Argentina');
        setCurrentCity(cleanDisplayCity(p.current_city) || '');
        setCurrentState(p.current_state || '');
        setCurrentCountry(p.current_country || 'Argentina');
        setCurrentAddress(p.current_address || '');
        setHasEuPassport(p.has_eu_passport ?? false);
        setCanRelocate(p.can_relocate ?? true);
        setPhoneWhatsapp(p.phone_whatsapp || '');
        setBioSummary(p.bio_summary || '');
        setConsentDirectoryVisibility(p.consent_directory_visibility ?? true);
        setConsentClubNotifications(p.consent_club_notifications ?? true);
        setConsentImageRights(p.consent_image_rights ?? true);
        setConsentDirectWhatsapp(p.consent_direct_whatsapp ?? true);

        if (p.staff_department) {
          const match = STAFF_DEPARTMENTS.find(
            (d) => d.name.toLowerCase() === p.staff_department?.toLowerCase() || d.shortName.toLowerCase() === p.staff_department?.toLowerCase()
          );
          if (match) setDepartmentId(match.id);
        } else {
          for (const d of STAFF_DEPARTMENTS) {
            if (d.roles.includes(p.primary_position)) {
              setDepartmentId(d.id);
              break;
            }
          }
        }
      } else if (user) {
        setFirstName(user.first_name || '');
        setLastName(user.last_name || '');
      }
    } catch (err: any) {
      console.error('Error cargando perfil de staff:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadProfile();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading]);

  // Guardar Datos del Perfil Profesional de Staff
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (secondaryPosition && secondaryPosition.trim().toLowerCase() === primaryPosition.trim().toLowerCase()) {
      setMessage({
        type: 'error',
        text: tx(
          'El rol secundario no puede ser idéntico al principal.',
          'Secondary role cannot be identical to primary role.'
        ),
      });
      return;
    }

    setSaving(true);
    try {
      const res = await playerApi.saveProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate,
        primaryPosition: primaryPosition.trim(),
        secondaryPosition: secondaryPosition.trim() || undefined,
        staffDepartment: currentDept.name,
        licensesCredentials: licensesCredentials.trim() || undefined,
        toolsSoftware: toolsSoftware.trim() || undefined,
        linkedinUrl: linkedinUrl.trim() || undefined,
        websiteUrl: websiteUrl.trim() || undefined,
        portfolioUrl: portfolioUrl.trim() || undefined,
        nationality: currentCountry.trim() || nationality || 'Argentina',
        currentCity: currentCity.trim() || 'A especificar',
        currentState: currentState.trim() || undefined,
        currentCountry: currentCountry.trim() || 'Argentina',
        currentAddress: currentAddress.trim() || undefined,
        hasEuPassport,
        canRelocate,
        phoneWhatsapp: phoneWhatsapp.trim() || undefined,
        bioSummary: bioSummary.trim() || undefined,
        consentDirectoryVisibility,
        consentClubNotifications,
        consentImageRights,
        consentDirectWhatsapp,
      } as any);

      if (res.data) {
        setProfile(res.data);
        if (user && user.role === 'player') {
          updateUser({ ...user, role: 'staff' });
        }
        setMessage({
          type: 'success',
          text: tx(
            '¡Perfil profesional de Staff guardado exitosamente!',
            'Professional coaching & staff profile saved successfully!'
          ),
        });
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al guardar los datos del perfil.', 'Error saving profile details.'),
      });
    } finally {
      setSaving(false);
    }
  };

  // Guardar / Editar Trayectoria
  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!expClubName.trim() || !expDivision.trim()) {
      setMessage({
        type: 'error',
        text: tx(
          'Ingresa el nombre de la institución y el cargo/función.',
          'Please enter the organization name and role/position held.'
        ),
      });
      return;
    }

    setSaving(true);
    try {
      if (editingExpId) {
        await playerApi.updateExperience(editingExpId, {
          clubName: expClubName.trim(),
          divisionCategory: expDivision.trim(),
          startYear: Number(expStartYear),
          endYear: expIsCurrent ? undefined : Number(expEndYear),
          isCurrent: expIsCurrent,
          achievementsNotes: expNotes.trim() || undefined,
        });
        setMessage({
          type: 'success',
          text: tx('Experiencia actualizada con éxito.', 'Experience updated successfully.'),
        });
        setEditingExpId(null);
      } else {
        await playerApi.addExperience({
          clubName: expClubName.trim(),
          divisionCategory: expDivision.trim(),
          startYear: Number(expStartYear),
          endYear: expIsCurrent ? undefined : Number(expEndYear),
          isCurrent: expIsCurrent,
          achievementsNotes: expNotes.trim() || undefined,
        });
        setMessage({
          type: 'success',
          text: tx('Experiencia agregada a tu historial.', 'Experience added to your career history.'),
        });
      }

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
    setExpEndYear(exp.end_year || exp.start_year);
    setExpIsCurrent(exp.is_current);
    setExpNotes(exp.achievements_notes || '');
    setActiveTab('trayectoria');
  };

  const handleDeleteExperience = async (id: string) => {
    if (!window.confirm(tx('¿Deseas eliminar esta experiencia de tu historial?', 'Do you want to delete this experience from your history?'))) return;
    try {
      await playerApi.deleteExperience(id);
      await loadProfile();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al eliminar experiencia.', 'Error deleting experience.'),
      });
    }
  };

  // Guardar Portafolio
  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!videoTitle.trim() || !videoUrl.trim()) {
      setMessage({
        type: 'error',
        text: tx(
          'Ingresa un título y el enlace público a YouTube, Vimeo o Google Drive.',
          'Please enter a title and a public YouTube, Vimeo, or Google Drive link.'
        ),
      });
      return;
    }

    setSaving(true);
    try {
      await playerApi.addVideoLink({
        title: videoTitle.trim(),
        url: videoUrl.trim(),
      });
      setMessage({
        type: 'success',
        text: tx('¡Enlace de portafolio vinculado con éxito!', 'Portfolio link added successfully!'),
      });
      setVideoTitle('');
      setVideoUrl('');
      await loadProfile();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al vincular el enlace.', 'Error linking portfolio URL.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!window.confirm(tx('¿Deseas desvincular este enlace de tu perfil?', 'Do you want to remove this link from your profile?'))) return;
    try {
      await playerApi.deleteVideoLink(id);
      await loadProfile();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al eliminar el enlace.', 'Error removing link.'),
      });
    }
  };

  const handleSetFeaturedVideo = async (id: string) => {
    try {
      await playerApi.setFeaturedVideo(id);
      await loadProfile();
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || tx('Error al fijar enlace principal.', 'Error setting featured link.'),
      });
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-[60vh] bg-[#0A0D0C] flex flex-col items-center justify-center text-center p-8 text-[#A0A8A3]">
        <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin mb-3" />
        <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
          {tx('Cargando ficha profesional de Staff...', 'Loading coaching & staff profile...')}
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
              {tx('Cuerpo técnico y especialistas', 'Coaching Staff & Specialists')}
            </span>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
              {tx('Ficha profesional de staff deportivo', 'Coaching & Technical Staff Profile')}
            </h1>
            <p className="text-xs text-[#A0A8A3] mt-1">
              {tx(
                'Datos profesionales, licencias habilitantes, trayectoria en clubes y portafolio de trabajo.',
                'Professional credentials, coaching licenses, club career history, and work portfolio.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {(user?.role === 'player' || user?.role === 'staff') && (
              <button
                type="button"
                data-testid="switch-to-player-btn"
                onClick={async () => {
                  try {
                    setSwitchingToPlayer(true);
                    if (user?.role === 'staff') {
                      await switchProfileMode('player');
                    }
                    router.push('/wizard/ficha-tecnica');
                  } catch (err: any) {
                    setMessage({
                      type: 'error',
                      text:
                        err.message ||
                        tx('No se pudo cambiar a ficha de futbolista.', 'Could not switch to player profile.'),
                    });
                    setSwitchingToPlayer(false);
                  }
                }}
                disabled={switchingToPlayer}
                className="px-4 py-2 rounded-none border border-white/[0.15] bg-[#0E1311] hover:bg-[#161D1A] text-[#A0A8A3] hover:text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-60"
              >
                <span>
                  {switchingToPlayer
                    ? tx('Cambiando...', 'Switching...')
                    : tx('¿Sos futbolista? Cambiar ficha', 'Player? Switch profile')}
                </span>
              </button>
            )}
            {profile && (
              <Link
                href={`/perfil/${profile.id}`}
                target="_blank"
                className="px-4 py-2 rounded-none border border-white/[0.12] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-[#A0A8A3]" />
                <span>{tx('Ver ficha pública', 'View public profile')}</span>
                <ExternalLink className="w-3 h-3 text-[#6D7671]" />
              </Link>
            )}
          </div>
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

        {/* Tabs de Navegación del Wizard de Staff */}
        <div className="flex border-b border-white/[0.09] gap-0 mb-8 overflow-x-auto no-scrollbar scroll-smooth -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            type="button"
            data-testid="tab-perfil"
            onClick={() => setActiveTab('perfil')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs uppercase tracking-wider font-mono border-b-2 rounded-none transition-colors whitespace-nowrap ${
              activeTab === 'perfil'
                ? 'border-[#22C55E] text-[#ECEAE4] bg-[#121715] font-bold'
                : 'border-transparent text-[#6D7671] hover:text-[#ECEAE4] hover:bg-[#121715]/50'
            }`}
          >
            <Briefcase className={`w-3.5 h-3.5 ${activeTab === 'perfil' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
            <span>{tx('01. Función y licencias', '01. Role & Licenses')}</span>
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
            data-testid="tab-portafolio"
            onClick={() => setActiveTab('portafolio')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs uppercase tracking-wider font-mono border-b-2 rounded-none transition-colors whitespace-nowrap ${
              activeTab === 'portafolio'
                ? 'border-[#22C55E] text-[#ECEAE4] bg-[#121715] font-bold'
                : 'border-transparent text-[#6D7671] hover:text-[#ECEAE4] hover:bg-[#121715]/50'
            }`}
          >
            <Video className={`w-3.5 h-3.5 ${activeTab === 'portafolio' ? 'text-[#22C55E]' : 'text-[#6D7671]'}`} />
            <span>
              {tx('03. Portafolio', '03. Portfolio')} ({profile?.videos?.length || 0}/5)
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
            <span>{tx('04. Vista previa', '04. Preview')}</span>
          </button>
        </div>

        {/* TAB 1: FUNCIÓN, DEPARTAMENTO Y LICENCIAS */}
        {activeTab === 'perfil' && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-white/[0.08] pb-6">
                <div className="relative group shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsAvatarModalOpen(true)}
                    className="relative block w-20 h-20 sm:w-24 sm:h-24 rounded-full border border-white/[0.15] overflow-hidden bg-[#0E1311] focus:outline-none group-hover:border-[#22C55E] transition-colors"
                    title={tx('Cambiar foto de perfil', 'Change profile photo')}
                  >
                    {user?.avatar_url ? (
                      <img
                        src={getAvatarUrl(user.avatar_url) || ''}
                        alt={tx('Foto de perfil', 'Profile photo')}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#0E1311] text-[#ECEAE4] font-bold text-2xl flex items-center justify-center uppercase">
                        {(firstName?.[0] || 'S')}{(lastName?.[0] || 'T')}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[#ECEAE4]">
                      <Camera className="w-4 h-4" />
                      <span className="text-[10px] font-semibold">{tx('Cambiar', 'Change')}</span>
                    </div>
                  </button>
                </div>

                <div className="flex-1 w-full space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                        {tx('Nombre *', 'First name *')}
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
                        {tx('Apellido *', 'Last name *')}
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

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => setIsAvatarModalOpen(true)}
                      className="text-[#ECEAE4] hover:text-[#22C55E] font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#A0A8A3]" />
                      <span>
                        {user?.avatar_url
                          ? tx('Modificar foto de perfil', 'Edit profile photo')
                          : tx('Subir foto de perfil', 'Upload profile photo')}
                      </span>
                    </button>
                    <span className="text-[11px] text-[#6D7671] font-mono tabular-nums">
                      {tx('Edad calculada:', 'Calculated age:')}{' '}
                      <strong className="text-[#ECEAE4]">
                        {calculatedAge} {tx('años', 'yrs')}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* SELECCIÓN DE DEPARTAMENTO DEL CLUB */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] font-bold mb-2.5">
                  {tx('01. Selecciona tu departamento de especialización *', '01. Select your area of specialization *')}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {STAFF_DEPARTMENTS.map((dept) => {
                    const isSelected = departmentId === dept.id;
                    const locDept = translateStaffDepartment(dept, locale);
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => {
                          setDepartmentId(dept.id);
                          if (!dept.roles.includes(primaryPosition)) {
                            setPrimaryPosition(dept.roles[0]);
                          }
                        }}
                        className={`p-4 rounded-none border text-left transition-colors ${
                          isSelected
                            ? 'border-[#22C55E] bg-[#161D1A]'
                            : 'border-white/[0.09] bg-[#0E1311] hover:bg-[#161D1A]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-[#ECEAE4]">{locDept.shortName}</span>
                          {isSelected && <span className="w-2 h-2 rounded-none bg-[#22C55E]" />}
                        </div>
                        <div className="text-[11px] text-[#6D7671] leading-snug line-clamp-2">
                          {locDept.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CARGO / ROL EN EL DEPARTAMENTO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx(`Rol principal en ${localizedDept.shortName} *`, `Primary role in ${localizedDept.shortName} *`)}
                  </label>
                  <select
                    value={primaryPosition}
                    onChange={(e) => setPrimaryPosition(e.target.value)}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
                    required
                  >
                    {currentDept.roles.map((r) => (
                      <option key={r} value={r}>
                        {translatePosition(r, locale)}
                      </option>
                    ))}
                    <option value="Otro Rol Técnico">
                      {tx('Otro Rol Especializado (Especificar en Bio)', 'Other Specialized Role (Specify in Bio)')}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Rol secundario / complementario (Opcional)', 'Secondary / complementary role (Optional)')}
                  </label>
                  <select
                    value={secondaryPosition}
                    onChange={(e) => setSecondaryPosition(e.target.value)}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
                  >
                    <option value="">{tx('Ninguno', 'None')}</option>
                    {currentDept.roles
                      .filter((r) => r !== primaryPosition)
                      .map((r) => (
                        <option key={r} value={r}>
                          {translatePosition(r, locale)}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* LICENCIAS OFICIALES Y MATRÍCULAS HABILITANTES */}
              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1 flex items-center justify-between">
                  <span>{localizedDept.licensesLabel}</span>
                  <span className="text-[11px] text-[#6D7671] font-mono">
                    {tx('Recomendado', 'Recommended')}
                  </span>
                </label>
                <input
                  type="text"
                  maxLength={300}
                  placeholder={localizedDept.licensesPlaceholder}
                  value={licensesCredentials}
                  onChange={(e) => setLicensesCredentials(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
                <p className="text-[11px] text-[#6D7671] mt-1">
                  {tx(
                    'Indica tus títulos habilitantes para ejercer en clubes oficiales, torneos federales o ligas de primera división.',
                    'List your official licenses and certifications to work in federated clubs, academies, or professional leagues.'
                  )}
                </p>
              </div>

              {/* SOFTWARE Y HERRAMIENTAS TÉCNICAS */}
              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1 flex items-center justify-between">
                  <span>{localizedDept.toolsLabel}</span>
                  <span className="text-[11px] text-[#6D7671] font-normal">{localizedDept.toolsHelpText}</span>
                </label>
                <input
                  type="text"
                  maxLength={300}
                  placeholder={localizedDept.toolsPlaceholder}
                  value={toolsSoftware}
                  onChange={(e) => setToolsSoftware(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
              </div>

              {/* FECHA DE NACIMIENTO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] cursor-pointer"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#ECEAE4]">
                    <input
                      type="checkbox"
                      checked={hasEuPassport}
                      onChange={(e) => setHasEuPassport(e.target.checked)}
                      className="w-4 h-4 rounded-none accent-[#22C55E] cursor-pointer border-white/[0.2] bg-[#0E1311]"
                    />
                    <span>{tx('Posee pasaporte comunitario (UE)', 'Holds EU passport')}</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#ECEAE4]">
                    <input
                      type="checkbox"
                      checked={canRelocate}
                      onChange={(e) => setCanRelocate(e.target.checked)}
                      className="w-4 h-4 rounded-none accent-[#22C55E] cursor-pointer border-white/[0.2] bg-[#0E1311]"
                    />
                    <span>{tx('Disponibilidad de traslado', 'Willing to relocate')}</span>
                  </label>
                </div>
              </div>

              {/* LOCALIZACIÓN GEOGRÁFICA */}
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
                    placeholder={tx(
                      'Detalla tu país o localidad si no figura en los listados anteriores',
                      'Enter your country or city if not listed above'
                    )}
                    className="form-control rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] text-xs"
                  />
                </div>
              </div>

              {/* TELÉFONO WHATSAPP */}
              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Teléfono WhatsApp de contacto profesional *', 'Professional WhatsApp contact number *')}
                </label>
                <input
                  type="text"
                  required
                  placeholder="+5491112345678"
                  value={phoneWhatsapp}
                  onChange={(e) => setPhoneWhatsapp(e.target.value.replace(/\s+/g, ''))}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
                <p className="text-[11px] text-[#6D7671] font-mono mt-1">
                  {tx(
                    'Visible únicamente para clubes y reclutadores registrados con fines de contratación.',
                    'Visible exclusively to registered clubs and recruiters for hiring purposes.'
                  )}
                </p>
              </div>

              {/* RESUMEN PROFESIONAL */}
              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx(
                    'Resumen profesional, modelo de juego y metodología (Máximo 600 caracteres)',
                    'Professional summary, game model & methodology (Max 600 characters)'
                  )}
                </label>
                <textarea
                  rows={4}
                  maxLength={600}
                  placeholder={tx(
                    'Director Técnico con Licencia ATFA PRO. Metodología basada en periodización táctica, análisis audiovisual con software y formación integral de planteles...',
                    'Head Coach with PRO License. Methodology grounded in tactical periodization, video analysis software, and comprehensive squad development...'
                  )}
                  value={bioSummary}
                  onChange={(e) => setBioSummary(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-sm transition-colors flex items-center justify-center gap-2"
            >
              {saving ? (
                <span className="font-mono text-xs">
                  {tx('Guardando perfil profesional...', 'Saving professional profile...')}
                </span>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{tx('Guardar función y perfil profesional', 'Save role & professional profile')}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* TAB 2: TRAYECTORIA INSTITUCIONAL */}
        {activeTab === 'trayectoria' && (
          <div className="space-y-6">
            <form onSubmit={handleSaveExperience} className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8 space-y-4">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
                  {editingExpId
                    ? tx('Editar cargo institucional', 'Edit institutional role')
                    : tx('Agregar experiencia o club', 'Add experience or club')}
                </h2>
                <p className="text-xs text-[#A0A8A3] mt-1">
                  {tx(
                    'Clubes, academias, selecciones o entidades deportivas donde te hayas desempeñado.',
                    'Clubs, academies, national teams, or sports organizations where you have worked.'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Institución / Club / Entidad *', 'Club / Organization / Institution *')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={tx(
                      'Ej. Club Atlético Lanús / Secretaría de Deportes',
                      'e.g. Club Atlético Lanús / High Performance Academy'
                    )}
                    value={expClubName}
                    onChange={(e) => setExpClubName(e.target.value)}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Cargo / Función desempeñada *', 'Role / Position held *')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={tx(
                      'Ej. DT Plantel Superior / Coordinador de PF / Kinesiólogo Jefe',
                      'e.g. First Team Head Coach / Lead Fitness Coach / Head Physiotherapist'
                    )}
                    value={expDivision}
                    onChange={(e) => setExpDivision(e.target.value)}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Año de inicio *', 'Start year *')}
                  </label>
                  <input
                    type="number"
                    required
                    min={1980}
                    max={new Date().getFullYear() + 1}
                    value={expStartYear}
                    onChange={(e) => setExpStartYear(Number(e.target.value))}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                    {tx('Año de finalización', 'End year')} {expIsCurrent ? tx('(Actual)', '(Current)') : '*'}
                  </label>
                  <input
                    type="number"
                    disabled={expIsCurrent}
                    min={expStartYear}
                    max={new Date().getFullYear() + 1}
                    value={expEndYear}
                    onChange={(e) => setExpEndYear(Number(e.target.value))}
                    className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] disabled:opacity-40"
                  />
                </div>

                <div className="pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#ECEAE4]">
                    <input
                      type="checkbox"
                      checked={expIsCurrent}
                      onChange={(e) => setExpIsCurrent(e.target.checked)}
                      className="w-4 h-4 rounded-none accent-[#22C55E] cursor-pointer border-white/[0.2] bg-[#0E1311]"
                    />
                    <span>{tx('Cargo actual', 'Current role')}</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx(
                    'Logros, proyectos o referencias (Opcional, máx. 300 caracteres)',
                    'Achievements, projects or references (Optional, max 300 characters)'
                  )}
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  placeholder={tx(
                    'Ej. Clasificación a playoffs, reducción del 40% en lesiones musculares, diseño de modelo táctico...',
                    'e.g. Playoff qualification, 40% reduction in muscle injuries, academy tactical methodology design...'
                  )}
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {editingExpId ? tx('Actualizar experiencia', 'Update experience') : tx('Guardar cargo', 'Save role')}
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

            {/* Historial Registrado */}
            <div className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8">
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.03em] mb-4">
                {tx('Historial registrado', 'Recorded career history')} ({profile?.experiences?.length || 0})
              </h3>

              {profile?.experiences && profile.experiences.length > 0 ? (
                <div className="divide-y divide-white/[0.08] border border-white/[0.08]">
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
                        <div className="text-xs text-[#A0A8A3] mt-0.5 font-medium">{exp.division_category}</div>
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
                  {tx(
                    'Aún no has agregado instituciones a tu trayectoria.',
                    'You have not added any organizations to your career history yet.'
                  )}
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PORTAFOLIO Y CV DIGITAL */}
        {activeTab === 'portafolio' && (
          <div className="space-y-6">
            <form onSubmit={handleAddVideo} className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8 space-y-4">
              <div className="border-b border-white/[0.08] pb-3">
                <div className="flex items-center justify-between">
                  <h2 className="jl-display text-xl font-bold text-[#ECEAE4] tracking-[-0.03em]">
                    {tx('Vincular enlace o portafolio digital', 'Link digital portfolio or video')}
                  </h2>
                  <span className="text-xs font-mono text-[#ECEAE4] bg-[#0E1311] px-2.5 py-1 rounded-none border border-white/[0.09] tabular-nums">
                    {profile?.videos?.length || 0} / 5 {tx('enlaces', 'links')}
                  </span>
                </div>
                <p className="text-xs text-[#A0A8A3] mt-1">
                  {tx(
                    'Comparte tu perfil de LinkedIn, portfolio web y enlaces a carpetas de trabajo o documentos en la nube.',
                    'Share tactical presentations, match analysis reels, certifications, or cloud portfolio folders.'
                  )}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('Título del enlace *', 'Link title *')}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder={tx(
                    'Ej. Análisis Táctico Rival / Certificaciones y Diplomas / Conferencia Prensa',
                    'e.g. Opposition Tactical Analysis / Coaching Licenses & Diplomas / Press Conference'
                  )}
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A0A8A3] mb-1">
                  {tx('URL pública (YouTube, Vimeo o Google Drive) *', 'Public URL (YouTube, Vimeo or Google Drive) *')}
                </label>
                <input
                  type="url"
                  required
                  placeholder={tx(
                    'https://www.youtube.com/watch?v=... o https://drive.google.com/file/d/...',
                    'https://www.youtube.com/watch?v=... or https://drive.google.com/file/d/...'
                  )}
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="form-control rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] font-mono text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={saving || (profile?.videos && profile.videos.length >= 5)}
                className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-xs transition-colors flex items-center gap-1.5 disabled:opacity-40"
              >
                <Plus className="w-4 h-4" />
                <span>{tx('Vincular portafolio', 'Link portfolio')}</span>
              </button>
            </form>

            {/* Lista de Enlaces Vinculados */}
            <div className="bg-[#121715] border border-white/[0.09] rounded-none text-[#ECEAE4] p-6 sm:p-8">
              <h3 className="jl-display text-base font-bold text-[#ECEAE4] tracking-[-0.03em] mb-4">
                {tx('Enlaces y portafolio vinculado', 'Linked portfolio & media')}
              </h3>

              {profile?.videos && profile.videos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                            <span>{tx('Destacado', 'Featured')}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetFeaturedVideo(vid.id)}
                            className="text-xs text-[#A0A8A3] hover:text-[#ECEAE4] flex items-center gap-1 font-semibold transition-colors"
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>{tx('Destacar', 'Set featured')}</span>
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
                  {tx(
                    'Aún no has vinculado ningún enlace a tu portafolio.',
                    'You have not linked any portfolio items yet.'
                  )}
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PREVIEW DE FICHA TÉCNICA */}
        {activeTab === 'preview' && (
          <div className="space-y-6">
            {profile ? (
              <StaffCvCard
                staff={{
                  ...profile,
                  avatar_url: user?.avatar_url || profile.avatar_url,
                }}
                isOwner={true}
              />
            ) : (
              <div className="bg-[#121715] border border-white/[0.09] rounded-none text-[#A0A8A3] p-12 text-center">
                <p className="text-sm">
                  {tx(
                    'Guarda tus datos de perfil en la primera pestaña para previsualizar tu ficha profesional de staff.',
                    'Save your profile details in the first tab to preview your professional staff card.'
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

export default function StaffWizardPage() {
  const { tx } = useLanguage();
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[60vh] bg-[#0A0D0C] flex flex-col items-center justify-center text-center p-8 text-[#A0A8A3]">
          <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin mb-3" />
          <p className="text-xs font-mono text-[#6D7671] uppercase tracking-wider">
            {tx('Cargando asistente de Staff...', 'Loading staff wizard...')}
          </p>
        </div>
      }
    >
      <StaffWizardContent />
    </Suspense>
  );
}
