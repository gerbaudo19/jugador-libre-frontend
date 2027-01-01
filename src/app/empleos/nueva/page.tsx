'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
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
import {
  JobOffer,
  CompensationType,
  JobOfferType,
  JobTargetGender,
  ApplicationActionType,
  COMPENSATION_CONFIG,
  OFFER_TYPE_CONFIG,
} from '../../../types/job';
import { DEPARTAMENTOS_STAFF, ALL_STAFF_ROLES } from '../../../constants/staff-departments';
import { JobShareModal } from '../../../components/jobs/JobShareModal';
import { GeoLocationFilter } from '../../../components/common/GeoLocationFilter';
import { getGeoCountries, getGeoStates, getGeoCities } from '../../../data/geo-locations';
import {
  Trophy,
  AlertCircle,
  PlusCircle,
  Shield,
  ArrowRight,
  ClipboardList,
  Briefcase,
  Users,
  MessageCircle,
  Mail,
  ExternalLink,
  MapPin,
  Upload,
  Trash2,
  Sparkles,
  Check,
  Image as ImageIcon,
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

const QUICK_REQUIREMENT_CHIPS: Array<{ es: string; en: string; textEs: string; textEn: string }> = [
  {
    es: '+ DNI físico',
    en: '+ Original ID',
    textEs: '• Presentarse con DNI físico original.',
    textEn: '• Bring valid original government ID / passport.',
  },
  {
    es: '+ Apto médico / ECG',
    en: '+ Medical / ECG',
    textEs: '• Certificado médico de aptitud física vigente (con ECG).',
    textEn: '• Up-to-date medical fitness certificate (including ECG).',
  },
  {
    es: '+ Ropa neutra',
    en: '+ Neutral kit',
    textEs: '• Ropa deportiva neutra (sin escudos de otros clubes), medias largas y canilleras.',
    textEn: '• Neutral training kit (no other club crests), long socks, and shin guards.',
  },
  {
    es: '+ Pase libre en mano',
    en: '+ Free agency',
    textEs: '• Contar con libertad de acción (pase libre en mano) o autorización vigente.',
    textEn: '• Must hold official free-agency release papers or transfer clearance.',
  },
  {
    es: '+ Video highlights',
    en: '+ Highlight reel',
    textEs: '• Adjuntar o incluir video de jugadas destacadas (highlights) en tu Ficha Técnica.',
    textEn: '• Include a recent highlight video reel in your Digital Profile.',
  },
  {
    es: '+ Licencia ATFA / Título',
    en: '+ Coaching license',
    textEs: '• Contar con licencia habilitante (ATFA / CONMEBOL) o título profesional vigente.',
    textEn: '• Valid coaching license (UEFA / CONMEBOL / ATFA) or professional degree required.',
  },
];

function NuevaConvocatoriaForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const duplicateId = searchParams.get('duplicate');
  const sourceJobId = editId || duplicateId;

  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { locale, isEn, tx } = useLanguage();

  const [scoutProfile, setScoutProfile] = useState<any>(null);
  const [quickOrgName, setQuickOrgName] = useState('');
  const [quickScoutType, setQuickScoutType] = useState<'club' | 'academia' | 'agente' | 'independiente'>('club');
  const [quickCompetitionCategory, setQuickCompetitionCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingFlyer, setUploadingFlyer] = useState(false);
  const [autofilledNotice, setAutofilledNotice] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [createdJob, setCreatedJob] = useState<JobOffer | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const [offerType, setOfferType] = useState<JobOfferType>('oferta_club');
  const [targetGender, setTargetGender] = useState<'masculino' | 'femenino'>('masculino');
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
  const [applicationType, setApplicationType] = useState<ApplicationActionType>('in_app');
  const [deadline, setDeadline] = useState('');
  const [contactWhatsapp, setContactWhatsapp] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [flyerImageUrl, setFlyerImageUrl] = useState('');

  // Extractor Inteligente de Flyer + Descripción (Instagram -> Convocatoria)
  const [isExtractorOpen, setIsExtractorOpen] = useState(false);
  const [extractFile, setExtractFile] = useState<File | null>(null);
  const [extractPreviewUrl, setExtractPreviewUrl] = useState<string>('');
  const [extractCaption, setExtractCaption] = useState('');
  const [extractSourceUrl, setExtractSourceUrl] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractSuccessMsg, setExtractSuccessMsg] = useState<string | null>(null);

  const handleExtractFromInstagram = async (
    overrideFile?: File | null,
    overrideCaption?: string,
    overrideSourceUrl?: string
  ) => {
    const effectiveFile = overrideFile !== undefined ? overrideFile : extractFile;
    const effectiveCaption = overrideCaption !== undefined ? overrideCaption : extractCaption;
    const effectiveSourceUrl = overrideSourceUrl !== undefined ? overrideSourceUrl : extractSourceUrl;

    setErrorMessage(null);
    setExtractSuccessMsg(null);
    if (!effectiveFile && !effectiveCaption.trim()) {
      setErrorMessage(
        tx(
          'Adjunta la imagen del flyer o pega la descripción de Instagram para extraer los datos.',
          'Attach a flyer image or paste the Instagram caption to extract trial details.'
        )
      );
      return;
    }

    setExtracting(true);
    try {
      const res = await jobApi.extractFromFlyer({
        file: effectiveFile,
        caption: effectiveCaption,
        sourceUrl: effectiveSourceUrl.trim() || undefined,
      });
      if (res.data?.extracted) {
        const d = res.data.extracted;
        const norm = (s: string) =>
          (s || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();
        const matchOption = (target: string | undefined, options: string[]): string | undefined => {
          if (!target) return undefined;
          const nt = norm(target);
          return (
            options.find((o) => norm(o) === nt) ||
            options.find((o) => norm(o).includes(nt) || nt.includes(norm(o)))
          );
        };

        const resolvedOfferType: JobOfferType =
          d.offerType === 'prueba' || d.offerType === 'staff' || d.offerType === 'oferta_club'
            ? d.offerType
            : 'prueba';
        setOfferType(resolvedOfferType);
        if (d.targetGender === 'femenino' || d.targetGender === 'masculino') {
          setTargetGender(d.targetGender);
        }

        let resolvedStaffDep = staffDepartment;
        let matchedPos: string | undefined;

        if (resolvedOfferType === 'staff') {
          const roleQuery = [d.positionSought, d.title].filter(Boolean).join(' ');
          const nr = norm(roleQuery);

          // Buscar coincidencia exacta o parcial en TODOS los departamentos
          for (const dep of DEPARTAMENTOS_STAFF) {
            const found = matchOption(d.positionSought, dep.roles) ||
              dep.roles.find((r) => nr && (nr.includes(norm(r.split('/')[0])) || norm(r).includes(norm(d.positionSought || ''))));
            if (found) {
              resolvedStaffDep = dep.name;
              matchedPos = found;
              break;
            }
          }

          // Sinónimos frecuentes de staff en flyers si no coincidió directo
          if (!matchedPos && nr) {
            const synMap: Array<[RegExp, string]> = [
              [/preparador\s*f[ií]sico|\bpf\b|profe\b/, 'Preparador Físico (PF)'],
              [/entrenador.*arquero|arqueros/, 'Entrenador de Arqueros'],
              [/analista.*video|video.*analista/, 'Analista de Video / Analista Táctico'],
              [/ayudante.*campo|segundo.*entrenador/, 'Ayudante de Campo / Segundo Entrenador'],
              [/coordinador/, 'Coordinador de Divisiones Inferiores / Cantera'],
              [/director\s*deportivo|manager/, 'Director Deportivo / Manager'],
              [/kinesi[oó]log|fisioterapeuta/, 'Kinesiólogo'],
              [/nutricion/, 'Nutricionista Deportivo'],
              [/psic[oó]log/, 'Psicólogo Deportivo'],
              [/utiler/, 'Utilero'],
              [/scout|ojeador|captador/, 'Scout / Captador'],
              [/\bdt\b|director\s*t[eé]cnico|entrenador/, 'Director Técnico (DT) / Entrenador Principal'],
            ];
            for (const [rx, targetRole] of synMap) {
              if (rx.test(nr)) {
                for (const dep of DEPARTAMENTOS_STAFF) {
                  const found = matchOption(targetRole, dep.roles);
                  if (found) {
                    resolvedStaffDep = dep.name;
                    matchedPos = found;
                    break;
                  }
                }
                if (matchedPos) break;
              }
            }
          }

          if (!matchedPos) {
            const matchedDep = matchOption(
              d.staffDepartment,
              DEPARTAMENTOS_STAFF.map((dep) => dep.name)
            );
            resolvedStaffDep = matchedDep || DEPARTAMENTOS_STAFF[0].name;
          }
          setStaffDepartment(resolvedStaffDep);
        }

        const positionOptions =
          resolvedOfferType === 'staff'
            ? DEPARTAMENTOS_STAFF.find((dep) => dep.name === resolvedStaffDep)?.roles || ALL_STAFF_ROLES
            : POSICIONES_STANDARD;
        const finalPos =
          matchedPos ||
          matchOption(d.positionSought, positionOptions) ||
          (resolvedOfferType === 'prueba' ? 'Todas las posiciones (Prueba abierta)' : positionOptions[0]);
        setPositionSought(finalPos);

        setTitle(d.title || '');
        setMinAge(Number(d.minAge) || 15);
        setMaxAge(Number(d.maxAge) || 23);

        const resolvedFoot =
          matchOption(d.preferredFoot, ['Cualquiera', 'Derecha', 'Izquierda', 'Ambidiestro']) || 'Cualquiera';
        setPreferredFoot(resolvedFoot as any);

        const resolvedComp: CompensationType =
          d.compensationType === 'sueldo' ||
          d.compensationType === 'hospedaje' ||
          d.compensationType === 'viaticos' ||
          d.compensationType === 'amateur'
            ? d.compensationType
            : 'amateur';
        setCompensationType(resolvedComp);

        // Normalizar País -> Provincia/Estado -> Localidad para que GeoLocationFilter seleccione los <select>
        const normalizeGeoAlias = (val: string | undefined): string => {
          const n = norm(val || '');
          if (!n) return '';
          if (n === 'caba' || n === 'capital federal' || n.includes('ciudad autonoma de buenos aires')) {
            return 'Ciudad Autónoma de Buenos Aires (CABA)';
          }
          if (n === 'bs as' || n === 'bs. as.' || n === 'provincia de buenos aires' || n === 'gba') {
            return 'Buenos Aires';
          }
          if (n === 'cdmx' || n === 'df' || n === 'ciudad de mexico') {
            return 'Ciudad de México';
          }
          return val || '';
        };

        const countries = getGeoCountries().map((c) => c.name);
        const matchedCountry = matchOption(d.locationCountry, countries) || 'Argentina';
        const states = getGeoStates(matchedCountry).map((s) => s.name);

        let matchedState = matchOption(normalizeGeoAlias(d.locationState), states) || '';
        let matchedCity = '';

        const rawCityAlias = normalizeGeoAlias(d.locationCity);
        if (matchedState) {
          const stateCities = getGeoCities(matchedCountry, matchedState);
          matchedCity = matchOption(rawCityAlias, stateCities) || '';
        }

        // Si no se encontró provincia o ciudad, buscar en todas las provincias del país
        if (!matchedCity && rawCityAlias && norm(rawCityAlias) !== 'a confirmar') {
          for (const st of states) {
            const stCities = getGeoCities(matchedCountry, st);
            const foundCity = matchOption(rawCityAlias, stCities);
            if (foundCity) {
              matchedState = st;
              matchedCity = foundCity;
              break;
            }
          }
        }

        // Si la ciudad extraída es CABA / Capital Federal y no estaba en matchedState
        if (!matchedState && norm(rawCityAlias).includes('ciudad autonoma de buenos aires')) {
          matchedState = matchOption('Ciudad Autónoma de Buenos Aires (CABA)', states) || '';
        }

        // Fallback a "Otra Localidad / A especificar" si hay ciudad extraída pero no está en la lista
        if (matchedState && !matchedCity && d.locationCity && norm(d.locationCity) !== 'a confirmar') {
          const stateCities = getGeoCities(matchedCountry, matchedState);
          matchedCity =
            stateCities.find((c) => norm(c).includes('otra localidad')) || '';
        }

        setLocationCountry(matchedCountry);
        setLocationState(matchedState);
        setLocationCity(matchedCity);
        setLocationAddress(
          (d.locationAddress || '').trim() ||
            (d.locationCity && norm(d.locationCity) !== 'a confirmar' ? d.locationCity : '')
        );

        // Seleccionar botón de recepción de postulaciones
        const resolvedAppType: ApplicationActionType =
          d.applicationType === 'whatsapp' ||
          d.applicationType === 'email' ||
          d.applicationType === 'google_form' ||
          d.applicationType === 'in_person' ||
          d.applicationType === 'in_app'
            ? d.applicationType
            : d.contactPhone
            ? 'whatsapp'
            : d.contactEmail
            ? 'email'
            : d.applicationUrl
            ? 'google_form'
            : resolvedOfferType === 'prueba'
            ? 'in_person'
            : 'in_app';
        setApplicationType(resolvedAppType);

        setDeadline(d.deadline || '');
        const cleanSource = effectiveSourceUrl.trim();
        const rawAppUrl = (d.applicationUrl || '').trim();
        const resolvedAppUrl =
          cleanSource && (!rawAppUrl.startsWith('http') || cleanSource.includes('instagram.com/'))
            ? rawAppUrl.includes('docs.google.com/forms') || rawAppUrl.includes('forms.gle')
              ? rawAppUrl
              : cleanSource
            : rawAppUrl;

        const baseDesc = (d.description || '').trim();
        const finalDesc =
          cleanSource && !baseDesc.includes(cleanSource)
            ? `${baseDesc}\n\n🔗 Publicación oficial:\n${cleanSource}`.trim()
            : baseDesc;

        setDescription(finalDesc);
        setContactWhatsapp(d.contactPhone || '');
        setContactEmail(d.contactEmail || '');
        setApplicationUrl(resolvedAppUrl);
        if (resolvedAppUrl && !d.contactPhone && !d.contactEmail) {
          setApplicationType('google_form');
        }

        if (res.data.flyerUrl) {
          setFlyerImageUrl(res.data.flyerUrl);
          setExtractPreviewUrl(res.data.flyerUrl);
        } else if (effectiveFile) {
          try {
            const up = await jobApi.uploadFlyer(effectiveFile);
            if (up.data?.url) {
              setFlyerImageUrl(up.data.url);
              setExtractPreviewUrl(up.data.url);
            }
          } catch {
            // noop
          }
        }
        if (d.ocrText && !effectiveCaption.trim()) {
          setExtractCaption(d.ocrText);
        }
        setExtractSuccessMsg(
          d.extractionMode === 'gemini-vision'
            ? tx(
                '¡Datos leídos del flyer y descripción con IA! Revisa los campos abajo y publica.',
                'Data extracted from flyer & caption with AI! Review the fields below and publish.'
              )
            : d.ocrText
            ? tx(
                '¡Texto leído de la imagen del flyer con OCR y campos completados! Revisa y publica.',
                'Text read from the flyer image with OCR and fields filled! Review and publish.'
              )
            : tx(
                '¡Datos extraídos desde la descripción! Revisa los campos abajo y publica.',
                'Data extracted from the caption! Review the fields below and publish.'
              )
        );
      }
    } catch (err: any) {
      setErrorMessage(err?.message || tx('No se pudieron extraer los datos.', 'Failed to extract trial data.'));
    } finally {
      setExtracting(false);
    }
  };

  const pendingAutoExtractRef = React.useRef<{
    file: File | null;
    caption: string;
    sourceUrl: string;
    localExtracted?: any;
  } | null>(null);
  const lastCaptureSignatureRef = React.useRef<string>('');

  useEffect(() => {
    const applyCapturedPayload = async (payload: any) => {
      if (!payload || typeof payload !== 'object') return;
      const nextSourceUrl = typeof payload.sourceUrl === 'string' ? payload.sourceUrl.trim() : '';
      const nextCaption = typeof payload.caption === 'string' ? payload.caption.trim() : '';
      const signature = `${nextSourceUrl}::${nextCaption.slice(0, 80)}`;
      if (lastCaptureSignatureRef.current === signature) return;
      lastCaptureSignatureRef.current = signature;

      setIsExtractorOpen(true);
      if (nextSourceUrl) setExtractSourceUrl(nextSourceUrl);
      if (nextCaption) setExtractCaption(nextCaption);

      let nextFile: File | null = null;
      if (typeof payload.imageDataUrl === 'string' && payload.imageDataUrl.startsWith('data:image/')) {
        setExtractPreviewUrl(payload.imageDataUrl);
        try {
          const commaIdx = payload.imageDataUrl.indexOf(',');
          const header = payload.imageDataUrl.slice(0, commaIdx);
          const base64 = payload.imageDataUrl.slice(commaIdx + 1);
          const mimeMatch = header.match(/data:([^;]+);base64/);
          const mime = mimeMatch?.[1] || 'image/jpeg';
          const binary = window.atob(base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: mime });
          const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
          nextFile = new File([blob], `instagram-flyer.${ext}`, { type: mime });
          setExtractFile(nextFile);
        } catch {
          nextFile = null;
        }
      }

      if (nextFile || nextCaption) {
        pendingAutoExtractRef.current = {
          file: nextFile,
          caption: nextCaption,
          sourceUrl: nextSourceUrl,
          localExtracted: payload.localExtracted || undefined,
        };
        setExtractSuccessMsg(
          tx(
            payload.localExtracted
              ? '¡Datos preparados con IA local! Subiendo imagen y aplicando al formulario...'
              : '¡Publicación capturada desde Instagram! Procesando imagen y completando formulario automáticamente...',
            payload.localExtracted
              ? 'Data prepared with local AI! Uploading image and filling form...'
              : 'Post captured from Instagram! Uploading image and autofilling form automatically...'
          )
        );
      }
    };

    try {
      const raw = window.sessionStorage.getItem('jl_ig_capture');
      if (raw) {
        window.sessionStorage.removeItem('jl_ig_capture');
        applyCapturedPayload(JSON.parse(raw));
      }
    } catch {
      // ignorar storage inválido
    }

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'JL_IG_CAPTURE' && event.data?.payload) {
        try {
          window.sessionStorage.removeItem('jl_ig_capture');
        } catch {
          // noop
        }
        applyCapturedPayload(event.data.payload);
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (authLoading || !isAuthenticated || !pendingAutoExtractRef.current) return;
    const email = (user?.email || '').toLowerCase();
    const isCuratorOrSupport =
      user?.role === 'curator' ||
      user?.role === 'admin' ||
      email === 'soportejugadorlibre@gmail.com' ||
      email.endsWith('@jugadorlibre.com');
    if (!isCuratorOrSupport) {
      pendingAutoExtractRef.current = null;
      return;
    }
    const job = pendingAutoExtractRef.current;
    pendingAutoExtractRef.current = null;
    if (job.localExtracted && !job.file) {
      // Aplicar datos ya extraídos por Ollama local y subir flyer en paralelo
      (async () => {
        try {
          setExtracting(true);
          const d = job.localExtracted;
          const norm = (s: string) =>
            (s || '')
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .trim();
          const matchOption = (target: string | undefined, options: string[]): string | undefined => {
            if (!target) return undefined;
            const nt = norm(target);
            return (
              options.find((o) => norm(o) === nt) ||
              options.find((o) => norm(o).includes(nt) || nt.includes(norm(o)))
            );
          };

          const resolvedOfferType: JobOfferType =
            d.offerType === 'prueba' || d.offerType === 'staff' || d.offerType === 'oferta_club'
              ? d.offerType
              : 'prueba';
          setOfferType(resolvedOfferType);
          if (d.targetGender === 'femenino' || d.targetGender === 'masculino') {
            setTargetGender(d.targetGender);
          }

          const positionOptions =
            resolvedOfferType === 'staff' ? ALL_STAFF_ROLES : POSICIONES_STANDARD;
          setPositionSought(
            matchOption(d.positionSought, positionOptions) ||
              (resolvedOfferType === 'prueba' ? 'Todas las posiciones (Prueba abierta)' : positionOptions[0])
          );
          if (d.title) setTitle(d.title);
          if (d.minAge) setMinAge(Math.max(12, Math.min(50, Number(d.minAge) || 15)));
          if (d.maxAge) setMaxAge(Math.max(12, Math.min(55, Number(d.maxAge) || 23)));
          setPreferredFoot(
            (matchOption(d.preferredFoot, ['Cualquiera', 'Derecha', 'Izquierda', 'Ambidiestro']) ||
              'Cualquiera') as any
          );
          const resolvedComp: CompensationType =
            d.compensationType === 'sueldo' ||
            d.compensationType === 'hospedaje' ||
            d.compensationType === 'viaticos' ||
            d.compensationType === 'amateur'
              ? d.compensationType
              : 'amateur';
          setCompensationType(resolvedComp);

          const countries = getGeoCountries().map((c) => c.name);
          const matchedCountry = matchOption(d.locationCountry, countries) || 'Argentina';
          const states = getGeoStates(matchedCountry).map((s) => s.name);
          let matchedState = matchOption(d.locationState, states) || '';
          let matchedCity = '';
          if (matchedState) {
            matchedCity = matchOption(d.locationCity, getGeoCities(matchedCountry, matchedState)) || '';
          }
          if (!matchedCity && d.locationCity) {
            for (const st of states) {
              const found = matchOption(d.locationCity, getGeoCities(matchedCountry, st));
              if (found) {
                matchedState = st;
                matchedCity = found;
                break;
              }
            }
          }
          setLocationCountry(matchedCountry);
          setLocationState(matchedState);
          setLocationCity(matchedCity);
          setLocationAddress((d.locationAddress || d.locationCity || '').trim());
          if (d.deadline && /^\d{4}-\d{2}-\d{2}$/.test(d.deadline)) {
            setDeadline(d.deadline);
          }

          const cleanSource = (job.sourceUrl || '').trim();
          const baseDesc = (d.description || job.caption || '').trim();
          setDescription(
            cleanSource && !baseDesc.includes(cleanSource)
              ? `${baseDesc}\n\n🔗 Publicación oficial:\n${cleanSource}`.trim()
              : baseDesc
          );
          if (d.contactPhone) setContactWhatsapp(d.contactPhone);
          if (d.contactEmail) setContactEmail(d.contactEmail);
          if (cleanSource) {
            setApplicationUrl(cleanSource);
            if (!d.contactPhone && !d.contactEmail) setApplicationType('google_form');
          }

          if (job.file) {
            const up = await jobApi.uploadFlyer(job.file);
            if (up.data?.url) {
              setFlyerImageUrl(up.data.url);
              setExtractPreviewUrl(up.data.url);
            }
          }
          setExtractSuccessMsg(
            tx(
              '¡Datos completados con tu modelo local (Ollama) e imagen subida! Revisá y publicá.',
              'Data filled with your local model (Ollama) and image uploaded! Review and publish.'
            )
          );
        } catch {
          handleExtractFromInstagram(job.file, job.caption, job.sourceUrl);
        } finally {
          setExtracting(false);
        }
      })();
    } else {
      handleExtractFromInstagram(job.file, job.caption, job.sourceUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, isAuthenticated, user?.role, user?.email, extractCaption, extractFile, extractSourceUrl]);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const res = await scoutApi.getMyProfile();
        if (res.data) {
          setScoutProfile(res.data);
          const fromExt = searchParams.get('fromExtension') === '1';
          if (!sourceJobId && !fromExt && !lastCaptureSignatureRef.current) {
            setLocationCity(res.data.city || '');
            setLocationCountry(res.data.country || 'Argentina');
          }
        }

        if (sourceJobId) {
          const jobRes = await jobApi.getById(sourceJobId);
          if (jobRes.data) {
            const j = jobRes.data;
            const resolvedType: JobOfferType =
              j.offerType === 'prueba' || j.offerType === 'oferta_club' || j.offerType === 'staff'
                ? j.offerType
                : 'oferta_club';
            setOfferType(resolvedType);
            if (j.targetGender === 'femenino' || j.targetGender === 'masculino') {
              setTargetGender(j.targetGender);
            }
            setTitle(duplicateId ? `${j.title} (Copia)` : j.title);
            setDescription(j.description || '');
            if (j.staffDepartment) setStaffDepartment(j.staffDepartment);
            setPositionSought(j.positionSought || 'Delantero Centro');
            setMinAge(j.minAge || 18);
            setMaxAge(j.maxAge || 23);
            setPreferredFoot(j.preferredFoot || 'Cualquiera');
            setLocationCity(j.locationCity || '');
            setLocationState(j.locationState || '');
            setLocationAddress(j.locationAddress || '');
            setLocationCountry(j.locationCountry || 'Argentina');
            setCompensationType(j.compensationType || 'sueldo');
            setApplicationType(j.applicationType || 'in_app');
            setContactWhatsapp(j.contactWhatsapp || '');
            setContactEmail(j.contactEmail || '');
            setApplicationUrl(j.applicationUrl || '');
            setFlyerImageUrl(j.flyerImageUrl || '');
            setDeadline(j.deadline || '');
          }
        }
      } catch (err) {
        console.error('Error al cargar datos iniciales de convocatoria:', err);
      } finally {
        setLoading(false);
      }
    }

    if (isAuthenticated) {
      if (user?.organization_name && !quickOrgName) {
        setQuickOrgName(user.organization_name);
      }
      loadInitialData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading, sourceJobId, duplicateId]);

  const handleAutofillFromClub = () => {
    if (!scoutProfile) return;
    if (scoutProfile.city) setLocationCity(scoutProfile.city);
    if (scoutProfile.country) setLocationCountry(scoutProfile.country);
    if (scoutProfile.contactPhone && !contactWhatsapp.trim()) {
      setContactWhatsapp(scoutProfile.contactPhone);
    }
    if (scoutProfile.websiteOrSocial && !applicationUrl.trim() && /^https?:\/\//i.test(scoutProfile.websiteOrSocial)) {
      setApplicationUrl(scoutProfile.websiteOrSocial);
    }
    setAutofilledNotice(true);
    setTimeout(() => setAutofilledNotice(false), 2500);
  };

  const handleAppendRequirementChip = (line: string) => {
    setDescription((prev) => {
      const trimmed = prev.trim();
      if (trimmed.includes(line)) return prev;
      return trimmed ? `${trimmed}\n${line}` : line;
    });
  };

  const handleFlyerFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    setUploadingFlyer(true);
    try {
      const res = await jobApi.uploadFlyer(file);
      if (res.data?.url) {
        setFlyerImageUrl(res.data.url);
      }
    } catch (err: any) {
      setErrorMessage(
        err.message || tx('No se pudo subir la imagen del flyer.', 'Could not upload flyer image.')
      );
    } finally {
      setUploadingFlyer(false);
      e.target.value = '';
    }
  };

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

    const cleanWa = contactWhatsapp.trim();
    const cleanMail = contactEmail.trim();
    const cleanAppUrl = applicationUrl.trim();
    const cleanFlyer = flyerImageUrl.trim();

    if (applicationType === 'whatsapp' && !cleanWa) {
      setErrorMessage(
        tx(
          'Seleccionaste WhatsApp directo como recepción principal: ingresá el número de WhatsApp.',
          'You selected Direct WhatsApp as primary method: please enter a WhatsApp number.'
        )
      );
      return;
    }

    if (applicationType === 'email' && !cleanMail) {
      setErrorMessage(
        tx(
          'Seleccionaste Email directo como recepción principal: ingresá el correo de contacto.',
          'You selected Direct Email as primary method: please enter a contact email.'
        )
      );
      return;
    }

    if (applicationType === 'google_form' && !cleanAppUrl) {
      setErrorMessage(
        tx(
          'Seleccionaste Formulario / Web oficial: pegá el enlace https:// correspondiente.',
          'You selected External Form / Website: please paste the https:// link.'
        )
      );
      return;
    }

    if (!scoutProfile && quickOrgName.trim().length < 2) {
      setErrorMessage(
        tx(
          'Ingresá el nombre oficial de tu club, academia o agencia (mínimo 2 caracteres) para publicar.',
          'Please enter your official club, academy, or agency name (at least 2 characters) to publish.'
        )
      );
      return;
    }

    setSubmitting(true);

    try {
      if (!scoutProfile) {
        const savedScout = await scoutApi.saveProfile({
          organizationName: quickOrgName.trim(),
          scoutType: quickScoutType,
          competitionCategory:
            quickCompetitionCategory.trim().length >= 2
              ? quickCompetitionCategory.trim()
              : undefined,
          city: locationCity.trim().length >= 2 ? locationCity.trim() : 'Ciudad Principal',
          country: locationCountry.trim().length >= 2 ? locationCountry.trim() : 'Argentina',
          contactPhone: cleanWa || undefined,
        });
        if (savedScout.data) {
          setScoutProfile(savedScout.data);
        }
      }

      const payload = {
        title: title.trim(),
        description: description.trim(),
        positionSought,
        minAge,
        maxAge,
        preferredFoot: offerType === 'staff' ? ('Cualquiera' as const) : preferredFoot,
        locationCity: locationCity.trim() || 'A especificar',
        locationState: locationState.trim() || null,
        locationCountry: locationCountry.trim(),
        locationAddress: locationAddress.trim(),
        compensationType,
        offerType,
        targetGender: (offerType === 'staff' ? 'mixto' : targetGender) as JobTargetGender,
        staffDepartment: offerType === 'staff' ? staffDepartment : null,
        applicationType,
        contactWhatsapp: cleanWa || null,
        contactEmail: cleanMail || null,
        applicationUrl: cleanAppUrl || null,
        flyerImageUrl: cleanFlyer || null,
        deadline: deadline || null,
      };

      const res = editId
        ? await jobApi.update(editId, payload)
        : await jobApi.create({
            ...payload,
            locationState: payload.locationState || undefined,
            staffDepartment: payload.staffDepartment || undefined,
            contactWhatsapp: payload.contactWhatsapp || undefined,
            contactEmail: payload.contactEmail || undefined,
            applicationUrl: payload.applicationUrl || undefined,
            flyerImageUrl: payload.flyerImageUrl || undefined,
            deadline: payload.deadline || undefined,
          });

      if (res.success && res.data) {
        setCreatedJob(res.data);
        setIsShareModalOpen(true);
      }
    } catch (err: any) {
      setErrorMessage(
        err.message ||
          tx('Error al guardar la convocatoria.', 'Error saving listing.')
      );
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

  if (!isAuthenticated || (user?.role !== 'scout' && user?.role !== 'curator' && user?.role !== 'admin')) {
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

  const receptionOptions: Array<{
    value: ApplicationActionType;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }> = [
    {
      value: 'in_app',
      label: tx('Panel Jugador Libre (ATS)', 'Jugador Libre Panel (ATS)'),
      desc: tx(
        'Recibe las fichas con QR y video ordenadas en tu panel (puedes sumar WhatsApp/Email abajo).',
        'Receive QR & video profiles in your dashboard (plus optional WhatsApp/Email below).'
      ),
      icon: <Trophy className="w-4 h-4" />,
    },
    {
      value: 'whatsapp',
      label: tx('WhatsApp Directo', 'Direct WhatsApp'),
      desc: tx(
        'El jugador/staff envía el link de su Ficha Técnica directo a tu WhatsApp.',
        'Candidates send their Digital Profile link directly to your WhatsApp.'
      ),
      icon: <MessageCircle className="w-4 h-4" />,
    },
    {
      value: 'email',
      label: tx('Correo Electrónico', 'Direct Email'),
      desc: tx(
        'El botón abre el correo con el enlace oficial de la ficha del postulante.',
        'Applicants open an email prefilled with their Digital Profile link.'
      ),
      icon: <Mail className="w-4 h-4" />,
    },
    {
      value: 'google_form',
      label: tx('Formulario / Web Oficial', 'External Form / Site'),
      desc: tx(
        'Redirige a Google Forms, portal oficial del club o publicación externa.',
        'Redirects to Google Forms, club registration site, or official post.'
      ),
      icon: <ExternalLink className="w-4 h-4" />,
    },
    {
      value: 'in_person',
      label: tx('Presencial en Predio', 'In-Person at Venue'),
      desc: tx(
        'Muestra dirección exacta, requisitos de asistencia y acceso rápido a la ficha.',
        'Highlights exact ground address, requirements, and quick profile access.'
      ),
      icon: <MapPin className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="border-b border-white/[0.09] pb-6 flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#6D7671] block mb-1">
              {editId
                ? tx('Editar publicación', 'Edit Listing')
                : duplicateId
                ? tx('Duplicar publicación', 'Duplicate Listing')
                : tx('Nueva publicación', 'New Listing')}
            </span>
            <h1 className="jl-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#ECEAE4]">
              {editId
                ? tx('Editar búsqueda o convocatoria', 'Edit Player Trial or Staff Vacancy')
                : tx('Publicar búsqueda de jugadores o staff', 'Publish Player Trial or Staff Vacancy')}
            </h1>
            <p className="text-xs sm:text-sm text-[#A0A8A3] mt-1">
              <span className="text-[#ECEAE4] font-semibold">
                {scoutProfile?.organizationName ||
                  quickOrgName.trim() ||
                  tx('Tu institución deportiva', 'Your organization')}
              </span>{' '}
              —{' '}
              {tx(
                'Configura modalidad, canales directos de recepción de fichas, flyer y requisitos.',
                'Configure listing type, direct profile reception channels, flyer, and requirements.'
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

        {/* Asistente de Importación desde Instagram / Flyer (solo curador/soporte/admin) */}
        {!editId &&
          (user?.role === 'curator' ||
            user?.role === 'admin' ||
            (user?.email || '').toLowerCase() === 'soportejugadorlibre@gmail.com' ||
            (user?.email || '').toLowerCase().endsWith('@jugadorlibre.com')) && (
          <div className="bg-[#121715] border border-white/[0.12] rounded-none p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-[#22C55E] shrink-0" />
                <div>
                  <h2 className="text-sm font-bold text-[#ECEAE4]">
                    {tx(
                      'Importar desde Instagram o Flyer (Autocompletar)',
                      'Import from Instagram or Flyer (Auto-fill)'
                    )}
                  </h2>
                  <p className="text-xs text-[#A0A8A3]">
                    {tx(
                      'Sube la captura/foto del flyer y pega la descripción para armar la convocatoria automáticamente.',
                      'Upload the flyer image and paste the caption to auto-fill the listing.'
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsExtractorOpen((v) => !v)}
                className="px-4 py-2 rounded-none border border-[#22C55E]/40 bg-[#0E1311] hover:bg-[#161D1A] text-[#22C55E] text-xs font-bold transition-colors shrink-0 cursor-pointer"
              >
                {isExtractorOpen
                  ? tx('Cerrar importador', 'Close importer')
                  : tx('Cargar desde foto / texto', 'Import from photo / text')}
              </button>
            </div>

            {isExtractorOpen && (
              <div className="pt-4 border-t border-white/[0.08] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                      {tx('Imagen del flyer (JPEG, PNG, WebP)', 'Flyer image (JPEG, PNG, WebP)')}
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        setExtractFile(f);
                        if (f) {
                          setExtractPreviewUrl(URL.createObjectURL(f));
                        }
                      }}
                      className="block w-full text-xs text-[#A0A8A3] file:mr-3 file:py-2 file:px-3 file:rounded-none file:border-0 file:text-xs file:font-semibold file:bg-[#22C55E] file:text-[#0A0D0C] hover:file:bg-[#ECEAE4] bg-[#0E1311] border border-white/[0.12] p-1.5 cursor-pointer"
                    />
                    {(extractPreviewUrl || flyerImageUrl) && (
                      <div className="mt-2 flex items-center gap-2.5 p-2 bg-[#0E1311] border border-[#22C55E]/35">
                        <img
                          src={flyerImageUrl || extractPreviewUrl}
                          alt="Flyer capturado"
                          className="w-12 h-12 object-cover border border-white/[0.1]"
                        />
                        <div className="text-[11px] leading-snug">
                          <div className="font-semibold text-[#22C55E]">
                            {flyerImageUrl
                              ? tx('Imagen subida y adjunta a la oferta', 'Image uploaded and attached to listing')
                              : tx('Imagen capturada (lista para subir)', 'Image captured (ready to upload)')}
                          </div>
                          {flyerImageUrl && (
                            <div className="text-[#8A948E] truncate max-w-[210px]">{flyerImageUrl}</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                      {tx('Enlace del post (opcional)', 'Post URL (optional)')}
                    </label>
                    <input
                      type="url"
                      value={extractSourceUrl}
                      onChange={(e) => setExtractSourceUrl(e.target.value)}
                      placeholder="https://www.instagram.com/p/..."
                      className="form-control w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                    {tx('Descripción / texto del post de Instagram', 'Instagram caption / post description')}
                  </label>
                  <textarea
                    rows={4}
                    value={extractCaption}
                    onChange={(e) => setExtractCaption(e.target.value)}
                    placeholder={tx(
                      'Pega aquí el texto completo de la publicación (categorías, predio, horarios, requisitos, WhatsApp)...',
                      'Paste the full post caption here (age groups, venue, schedule, requirements, WhatsApp)...'
                    )}
                    className="form-control w-full rounded-none bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] text-xs"
                  />
                </div>

                {extractSuccessMsg && (
                  <div className="p-3 rounded-none border border-[#22C55E]/40 bg-[#0E1311] text-[#22C55E] text-xs font-medium">
                    {extractSuccessMsg}
                  </div>
                )}

                <button
                  type="button"
                  disabled={extracting}
                  onClick={() => handleExtractFromInstagram()}
                  className="px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {extracting ? (
                    <div className="w-3.5 h-3.5 border-2 border-[#0A0D0C]/30 border-t-[#0A0D0C] rounded-full animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {extracting
                      ? tx('Analizando flyer y descripción...', 'Extracting flyer & caption...')
                      : tx('Extraer datos y rellenar formulario', 'Extract data & auto-fill form')}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-[#121715] border border-white/[0.09] rounded-none p-6 sm:p-8 text-[#ECEAE4] space-y-6">
          {/* Paso rápido en 1 solo envío si aún no cargó su membrete institucional */}
          {!scoutProfile && (
            <fieldset
              data-testid="inline-club-setup-fieldset"
              className="p-5 bg-[#0E1311] border border-[#22C55E]/40 space-y-4"
            >
              <legend className="px-2 text-[11px] font-mono uppercase tracking-wider text-[#22C55E] font-bold">
                {tx(
                  'Identificación rápida de tu Club o Agencia (1 sola vez)',
                  'Quick Club or Agency Identification (one-time)'
                )}
              </legend>
              <p className="text-xs text-[#A0A8A3]">
                {tx(
                  'Completá el nombre de tu entidad aquí mismo: al publicar esta búsqueda se creará tu perfil institucional automáticamente sin salir de esta pantalla.',
                  'Enter your organization details right here: submitting this vacancy automatically creates your club profile in a single step.'
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="quick-scout-type" className="block text-xs font-medium text-[#ECEAE4] mb-1.5">
                    {tx('Tipo de entidad *', 'Organization type *')}
                  </label>
                  <select
                    id="quick-scout-type"
                    name="quickScoutType"
                    value={quickScoutType}
                    onChange={(e) => setQuickScoutType(e.target.value as any)}
                    className="form-control w-full h-10 px-3 rounded-none bg-[#121715] border border-white/[0.14] text-xs text-[#ECEAE4]"
                  >
                    <option value="club">{tx('Club Oficial', 'Official Club')}</option>
                    <option value="academia">{tx('Academia / Escuela', 'Youth Academy')}</option>
                    <option value="agente">{tx('Agencia / Representante', 'Agency / Agent')}</option>
                    <option value="independiente">{tx('DT / Captador', 'Coach / Scout')}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="quick-org-name" className="block text-xs font-medium text-[#ECEAE4] mb-1.5">
                    {tx('Nombre del club o agencia *', 'Club or agency name *')}
                  </label>
                  <input
                    id="quick-org-name"
                    name="quickOrgName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={quickOrgName}
                    onChange={(e) => setQuickOrgName(e.target.value)}
                    placeholder={tx('Ej: Club Atlético Lanús', 'E.g. Bochum Football Academy')}
                    className="form-control w-full h-10 px-3 rounded-none bg-[#121715] border border-white/[0.14] text-xs text-[#ECEAE4]"
                  />
                </div>

                <div>
                  <label htmlFor="quick-comp-cat" className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
                    {tx('Liga / Categoría (opcional)', 'League / Tier (optional)')}
                  </label>
                  <input
                    id="quick-comp-cat"
                    name="quickCompetitionCategory"
                    type="text"
                    maxLength={100}
                    value={quickCompetitionCategory}
                    onChange={(e) => setQuickCompetitionCategory(e.target.value)}
                    placeholder={tx('Ej: Primera Nacional / AFA', 'E.g. RFEF / Youth Academy')}
                    className="form-control w-full h-10 px-3 rounded-none bg-[#121715] border border-white/[0.14] text-xs text-[#ECEAE4]"
                  />
                </div>
              </div>
            </fieldset>
          )}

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

          {/* Rama / Género buscado (solo para Jugadores/Pruebas; Staff es indistinto/mixto) */}
          {offerType !== 'staff' && (
            <div className="p-4 rounded-none border border-white/[0.09] bg-[#0E1311]">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-2">
                {tx('Rama futbolística buscada *', 'Target Football Division *')}
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { value: 'masculino', es: 'Fútbol Masculino', en: 'Men’s Football' },
                    { value: 'femenino', es: 'Fútbol Femenino', en: 'Women’s Football' },
                  ] as const
                ).map((opt) => {
                  const selected = targetGender === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      data-testid={`btn-target-gender-${opt.value}`}
                      onClick={() => setTargetGender(opt.value)}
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
            </div>
          )}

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
                  {tx('Formato de perfil recibido', 'Candidate Profile Format')}
                </label>
                <div className="form-control rounded-none bg-[#0E1311] text-[#A0A8A3] text-xs flex items-center border border-white/[0.09]">
                  {tx('Ficha profesional digital (con QR y trayectoria)', 'Digital staff profile (with QR & career history)')}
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
            <div className="flex flex-wrap items-center justify-between gap-2">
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

              <button
                type="button"
                onClick={handleAutofillFromClub}
                className="px-3 py-1.5 rounded-none border border-white/[0.14] bg-[#121715] hover:bg-[#161D1A] hover:border-[#22C55E]/50 text-[#ECEAE4] text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {autofilledNotice ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                    <span className="text-[#22C55E]">{tx('Datos aplicados', 'Club data applied')}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[#22C55E]" />
                    <span>{tx('Usar datos de mi club', 'Autofill from my club')}</span>
                  </>
                )}
              </button>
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

          {/* Selector explícito de Recepción de Fichas y Canales Directos */}
          <div className="p-4 sm:p-5 rounded-none border border-white/[0.09] bg-[#0E1311] space-y-5">
            <div>
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[#ECEAE4] font-bold mb-0.5">
                {tx('¿Cómo querés recibir las postulaciones y fichas? *', 'How do you want to receive player/staff profiles? *')}
              </span>
              <p className="text-[11px] text-[#6D7671]">
                {tx(
                  'Elegí el canal principal y, si querés, sumá botones de contacto directo para que el futbolista mande su Ficha QR al instante.',
                  'Choose the primary channel and optionally add direct contact buttons so candidates can send their QR Profile immediately.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {receptionOptions.map((opt) => {
                const active = applicationType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    data-testid={`btn-app-type-${opt.value}`}
                    onClick={() => setApplicationType(opt.value)}
                    className={`text-left p-3.5 rounded-none border transition-colors flex items-start gap-2.5 cursor-pointer ${
                      active
                        ? 'border-[#22C55E] bg-[#161D1A] text-[#ECEAE4]'
                        : 'border-white/[0.09] bg-[#121715] text-[#A0A8A3] hover:bg-[#161D1A]'
                    }`}
                  >
                    <span className={`mt-0.5 shrink-0 ${active ? 'text-[#22C55E]' : 'text-[#6D7671]'}`}>
                      {opt.icon}
                    </span>
                    <div>
                      <div className="font-semibold text-xs text-[#ECEAE4]">{opt.label}</div>
                      <p className="text-[11px] text-[#6D7671] mt-0.5 leading-snug">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.08]">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3] mb-1.5">
                  {applicationType === 'whatsapp'
                    ? tx('WhatsApp de contacto *', 'Contact WhatsApp *')
                    : tx('WhatsApp directo del club (Opcional)', 'Club Direct WhatsApp (Optional)')}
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
                  {applicationType === 'email'
                    ? tx('Email de recepción *', 'Contact Email *')
                    : tx('Email de recepción (Opcional)', 'Contact Email (Optional)')}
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
                  {applicationType === 'google_form'
                    ? tx('Enlace oficial / formulario *', 'Official Post / Form URL *')
                    : tx('Enlace oficial / formulario (Opcional)', 'Official Post / Form URL (Optional)')}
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

            {/* Carga de Flyer / Afiche Oficial */}
            <div className="pt-3 border-t border-white/[0.08] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3]">
                    {tx('Flyer / Afiche oficial de la convocatoria (Opcional)', 'Official Trial / Vacancy Flyer Image (Optional)')}
                  </span>
                  <p className="text-[11px] text-[#6D7671]">
                    {tx(
                      'Subí la imagen del flyer desde tu celular/PC o pegá una URL pública.',
                      'Upload a flyer image from your device or paste a public image URL.'
                    )}
                  </p>
                </div>

                <label className="px-3.5 py-2 rounded-none border border-white/[0.16] bg-[#121715] hover:bg-[#161D1A] hover:border-[#22C55E]/50 text-[#ECEAE4] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>
                    {uploadingFlyer
                      ? tx('Subiendo flyer...', 'Uploading flyer...')
                      : tx('Subir imagen', 'Upload image')}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploadingFlyer}
                    onChange={handleFlyerFileChange}
                  />
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={flyerImageUrl}
                  onChange={(e) => setFlyerImageUrl(e.target.value)}
                  placeholder="https://... (opcional)"
                  className="form-control rounded-none bg-[#121715] border-white/[0.12] text-[#ECEAE4] text-xs flex-1"
                />
                {flyerImageUrl && (
                  <button
                    type="button"
                    onClick={() => setFlyerImageUrl('')}
                    className="p-2.5 rounded-none border border-rose-500/30 bg-[#121715] hover:bg-[#161D1A] text-rose-400 transition-colors"
                    title={tx('Quitar flyer', 'Remove flyer')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {flyerImageUrl && (
                <div className="p-2.5 bg-[#121715] border border-white/[0.09] inline-flex items-center gap-3">
                  <img
                    src={flyerImageUrl}
                    alt={tx('Vista previa del flyer', 'Flyer preview')}
                    className="w-16 h-20 object-cover border border-white/[0.12]"
                  />
                  <div className="text-xs text-[#A0A8A3] space-y-1">
                    <div className="flex items-center gap-1.5 text-[#ECEAE4] font-semibold">
                      <ImageIcon className="w-3.5 h-3.5 text-[#22C55E]" />
                      <span>{tx('Flyer adjuntado', 'Flyer attached')}</span>
                    </div>
                    <p className="text-[11px] text-[#6D7671] max-w-xs truncate">{flyerImageUrl}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Descripción del Puesto + Chips Rápidos */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A0A8A3]">
                {tx('Descripción y requisitos de la búsqueda *', 'Description & Requirements *')}
              </label>
              <span className="text-[11px] text-[#6D7671]">
                {tx('Toca para sumar requisitos rápidos:', 'Click to insert quick requirements:')}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_REQUIREMENT_CHIPS.map((chip) => (
                <button
                  key={chip.es}
                  type="button"
                  onClick={() => handleAppendRequirementChip(isEn ? chip.textEn : chip.textEs)}
                  className="px-2.5 py-1 rounded-none border border-white/[0.12] bg-[#0E1311] hover:bg-[#161D1A] hover:border-[#22C55E]/50 text-[11px] text-[#A0A8A3] hover:text-[#ECEAE4] transition-colors cursor-pointer"
                >
                  {isEn ? chip.en : chip.es}
                </button>
              ))}
            </div>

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
            <p className="text-[11px] text-[#6D7671] font-mono tabular-nums text-right">
              {description.length}/4000 {tx('caracteres', 'characters')}
            </p>
          </div>

          {/* Vista previa rápida de botones de acción que verá el candidato */}
          <div className="p-4 rounded-none bg-[#0E1311] border border-white/[0.09] space-y-2.5">
            <span className="block text-[11px] font-mono uppercase tracking-wider text-[#6D7671]">
              {tx('Vista previa de los botones que verá el postulante:', 'Preview of candidate action buttons:')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {applicationType === 'in_app' && offerType !== 'prueba' && (
                <span className="px-4 py-2 rounded-none bg-[#22C55E] text-[#0A0D0C] font-bold text-xs">
                  {offerType === 'staff'
                    ? tx('Postularme con mi perfil de staff', '1-Click Apply with my staff profile')
                    : tx('Postularme con mi ficha técnica', '1-Click Apply with my player profile')}
                </span>
              )}
              {contactWhatsapp.trim() && (
                <span className="px-3.5 py-2 rounded-none bg-[#121715] border border-white/[0.16] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>{tx('Enviar mi ficha por WhatsApp', 'Send my profile via WhatsApp')}</span>
                </span>
              )}
              {contactEmail.trim() && (
                <span className="px-3.5 py-2 rounded-none bg-[#121715] border border-white/[0.16] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#A0A8A3]" />
                  <span>{tx('Enviar mi ficha por Email', 'Send my profile via Email')}</span>
                </span>
              )}
              {applicationUrl.trim() && (
                <span className="px-3.5 py-2 rounded-none bg-[#121715] border border-white/[0.16] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-[#A0A8A3]" />
                  <span>{tx('Formulario / sitio oficial', 'Official form / website')}</span>
                </span>
              )}
              {!contactWhatsapp.trim() && !contactEmail.trim() && !applicationUrl.trim() && (offerType === 'prueba' || applicationType === 'in_person') && (
                <span className="px-3.5 py-2 rounded-none bg-[#121715] border border-white/[0.16] text-[#ECEAE4] font-semibold text-xs inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>{tx('Presentación presencial con Ficha QR', 'In-person attendance with QR Profile')}</span>
                </span>
              )}
            </div>
          </div>

          {/* Botón de Publicar / Guardar */}
          <div className="pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-[#6D7671] font-mono">
              {editId
                ? tx('Los cambios se reflejan de inmediato', 'Changes apply immediately')
                : tx('Publicación inmediata y visible', 'Immediate public listing')}
            </span>
            <button
              type="submit"
              disabled={submitting || uploadingFlyer}
              data-testid="btn-submit-job"
              className="px-6 py-3.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-bold text-sm transition-colors flex items-center justify-center gap-2 w-full sm:w-auto disabled:opacity-50"
            >
              <PlusCircle className="w-4 h-4" />
              <span>
                {submitting
                  ? tx('Guardando...', 'Saving...')
                  : editId
                  ? tx('Guardar cambios', 'Save changes')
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

export default function NuevaConvocatoriaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0D0C] flex items-center justify-center p-4">
          <div className="w-8 h-8 border-2 border-white/[0.12] border-t-[#22C55E] rounded-full animate-spin" />
        </div>
      }
    >
      <NuevaConvocatoriaForm />
    </Suspense>
  );
}
