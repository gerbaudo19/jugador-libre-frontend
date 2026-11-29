export type ScoutType = 'club' | 'agente' | 'academia' | 'independiente';

export interface ScoutUserSummary {
  id: string;
  email: string;
  fullName: string;
  organizationName?: string | null;
}

export interface ScoutProfile {
  id: string;
  userId: string;
  organizationName: string;
  scoutType: ScoutType;
  competitionCategory?: string | null;
  city: string;
  country: string;
  websiteOrSocial?: string | null;
  contactPhone?: string | null;
  bioSummary?: string | null;
  isVerified: boolean;
  avatar_url?: string | null;
  createdAt?: string;
  user?: ScoutUserSummary;
}

export interface SaveScoutProfileDTO {
  organizationName: string;
  scoutType: ScoutType;
  competitionCategory?: string;
  city: string;
  country: string;
  websiteOrSocial?: string;
  contactPhone?: string;
  bioSummary?: string;
}

export const SCOUT_TYPE_CONFIG: Record<
  ScoutType,
  { label: string; tag: string; description: string; icon: string; badgeClass: string }
> = {
  club: {
    label: 'Club Oficial',
    tag: 'Oficial',
    description: 'Institución deportiva profesional, formativa o de liga regional.',
    icon: '🛡️',
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  agente: {
    label: 'Agente / Intermediario',
    tag: 'Agencia',
    description: 'Representante con licencia oficial o intermediario deportivo registrado.',
    icon: '🤝',
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  academia: {
    label: 'Academia / Escuela',
    tag: 'Academia',
    description: 'Escuela de fútbol base, centro de alto rendimiento o proyecto formativo.',
    icon: '⚽',
    badgeClass: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  },
  independiente: {
    label: 'DT / Scout Independiente',
    tag: 'Independiente',
    description: 'Cuerpo técnico, observador o analista deportivo profesional independiente.',
    icon: '📋',
    badgeClass: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  },
};
