export type CompensationType = 'sueldo' | 'viaticos' | 'hospedaje' | 'amateur';
export type JobOfferStatus = 'active' | 'paused' | 'closed';
export type JobOfferType = 'prueba' | 'oferta_club' | 'staff';
export type JobTargetGender = 'masculino' | 'femenino' | 'mixto';
export type ApplicationActionType = 'in_app' | 'google_form' | 'whatsapp' | 'email' | 'in_person';

export const STAFF_POSITIONS = [
  'Director Técnico (DT)',
  'Ayudante de Campo',
  'Preparador Físico (PF)',
  'Entrenador de Arqueros',
  'Analista de Video / Táctico',
  'Kinesiólogo / Fisioterapeuta',
  'Médico / Nutricionista Deportivo',
  'Psicólogo Deportivo',
  'Coordinador de Inferiores / Captador',
  'Utilero / Logística Deportiva',
] as const;

export function isStaffPosition(pos?: string | null): boolean {
  if (!pos) return false;
  const p = pos.toLowerCase();
  return (
    p.includes('director técnico') ||
    p.includes('director tecnico') ||
    p.includes('ayudante de campo') ||
    p.includes('preparador físico') ||
    p.includes('preparador fisico') ||
    p.includes('entrenador de arqueros') ||
    p.includes('analista de video') ||
    p.includes('kinesiólogo') ||
    p.includes('kinesiologo') ||
    p.includes('fisioterapeuta') ||
    p.includes('nutricionista') ||
    p.includes('psicólogo') ||
    p.includes('psicologo') ||
    p.includes('coordinador de inferiores') ||
    p.includes('utilero')
  );
}

export interface JobScoutSummary {
  id: string;
  organizationName: string;
  scoutType: string;
  competitionCategory?: string | null;
  city: string;
  country: string;
  websiteOrSocial?: string | null;
  contactPhone?: string | null;
  isVerified: boolean;
  avatar_url?: string | null;
}

export interface JobOffer {
  id: string;
  scoutId: string;
  title: string;
  description: string;
  positionSought: string;
  minAge: number;
  maxAge: number;
  preferredFoot: 'Cualquiera' | 'Derecha' | 'Izquierda' | 'Ambidiestro';
  locationCity: string;
  locationCountry: string;
  locationState?: string | null;
  locationAddress?: string | null;
  compensationType: CompensationType;
  staffDepartment?: string | null;
  offerType?: JobOfferType;
  targetGender?: JobTargetGender;
  applicationType?: ApplicationActionType | null;
  applicationUrl?: string | null;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
  flyerImageUrl?: string | null;
  status: JobOfferStatus;
  deadline?: string | null;
  createdAt: string;
  updatedAt: string;
  isFeatured?: boolean;
  featuredUntil?: string | null;
  applicationsCount?: number;
  scout?: JobScoutSummary;
}

export interface CreateJobOfferDTO {
  title: string;
  description: string;
  positionSought: string;
  minAge: number;
  maxAge: number;
  preferredFoot?: 'Cualquiera' | 'Derecha' | 'Izquierda' | 'Ambidiestro';
  locationCity: string;
  locationCountry: string;
  locationState?: string | null;
  locationAddress?: string | null;
  compensationType: CompensationType;
  staffDepartment?: string | null;
  offerType?: JobOfferType;
  targetGender?: JobTargetGender;
  applicationType?: ApplicationActionType;
  applicationUrl?: string | null;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
  flyerImageUrl?: string | null;
  deadline?: string | null;
}

export const OFFER_TYPE_CONFIG: Record<
  JobOfferType,
  { label: string; shortLabel: string; badgeClass: string; description: string }
> = {
  prueba: {
    label: 'Convocatoria de Prueba',
    shortLabel: 'Prueba Abierta',
    badgeClass: 'bg-indigo-950/70 text-indigo-300 border-indigo-500/30',
    description: 'Llamado a prueba masiva o visoría presencial en predio deportivo.',
  },
  oferta_club: {
    label: 'Oferta Directa de Club',
    shortLabel: 'Oferta de Club',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/30',
    description: 'Búsqueda puntual de institución registrada para incorporar al plantel.',
  },
  staff: {
    label: 'Bolsa de Empleo Staff',
    shortLabel: 'Staff / CT',
    badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-500/30',
    description: 'Búsqueda de DT, Preparador Físico, Analista de Video, Kinesiólogo o Utilero.',
  },
};

export function resolveClientOfferType(job: JobOffer): JobOfferType {
  if (job.offerType === 'prueba' || job.offerType === 'oferta_club' || job.offerType === 'staff') {
    return job.offerType;
  }
  if (isStaffPosition(job.positionSought)) {
    return 'staff';
  }
  const org = (job.scout?.organizationName || '').toLowerCase();
  const pos = (job.positionSought || '').toLowerCase();
  const desc = (job.description || '').toLowerCase();
  if (
    org === 'jugador libre oficial' ||
    pos.includes('prueba abierta') ||
    desc.includes('radar de pruebas')
  ) {
    return 'prueba';
  }
  return 'oferta_club';
}

export const COMPENSATION_CONFIG: Record<
  CompensationType,
  { label: string; badgeClass: string; icon: string; description: string }
> = {
  sueldo: {
    label: 'Contrato / Sueldo',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/30',
    icon: '💼',
    description: 'Remuneración contractual fija o viático profesional.',
  },
  viaticos: {
    label: 'Viáticos Cubiertos',
    badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-500/30',
    icon: '🎟️',
    description: 'Gastos de pasajes, traslados o alimentación bonificados.',
  },
  hospedaje: {
    label: 'Pensión / Hospedaje',
    badgeClass: 'bg-sky-950/70 text-sky-300 border-sky-500/30',
    icon: '🏠',
    description: 'Alojamiento en pensión del club o residencia deportiva incluida.',
  },
  amateur: {
    label: 'Solo Deportivo / Amateur',
    badgeClass: 'bg-[#060B0A] text-slate-300 border-emerald-500/20',
    icon: '⚽',
    description: 'Prueba formativa o competencia sin contraprestación monetaria.',
  },
};

export const STATUS_CONFIG: Record<
  JobOfferStatus,
  { label: string; badgeClass: string; icon: string }
> = {
  active: {
    label: 'Activa',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/30',
    icon: '🟢',
  },
  paused: {
    label: 'Pausada',
    badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-500/30',
    icon: '⏸️',
  },
  closed: {
    label: 'Cerrada',
    badgeClass: 'bg-rose-950/70 text-rose-300 border-rose-500/30',
    icon: '🔴',
  },
};
