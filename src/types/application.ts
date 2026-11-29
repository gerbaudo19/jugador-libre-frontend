import { CompletePlayerProfile } from './player';
import { JobOffer } from './job';

export type ApplicationStatus = 'recibido' | 'revision' | 'preseleccionado' | 'descartado';

export interface Application {
  id: string;
  job_offer_id: string;
  player_id: string;
  cover_message?: string | null;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
}

export interface CandidateItem extends Application {
  player: CompletePlayerProfile;
}

export interface PlayerApplicationItem extends Application {
  job: JobOffer & {
    club_name?: string;
    organization_name?: string;
  };
}

export interface CreateApplicationPayload {
  jobOfferId: string;
  coverMessage?: string;
}

export interface CandidateFilters {
  preferredFoot?: string;
  minHeight?: number;
  status?: ApplicationStatus;
}

export const APPLICATION_STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; badgeClass: string; dotClass: string; description: string }
> = {
  recibido: {
    label: 'Recibido',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    dotClass: 'bg-slate-400',
    description: 'Ficha enviada, pendiente de revisión inicial por el cuerpo técnico.',
  },
  revision: {
    label: 'En Evaluación',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
    description: 'El club o reclutador está visualizando tu ficha y videos de jugadas.',
  },
  preseleccionado: {
    label: '¡Preseleccionado para prueba!',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold',
    dotClass: 'bg-emerald-500 animate-pulse',
    description: 'Tu perfil fue seleccionado favorablemente para citación o prueba presencial.',
  },
  descartado: {
    label: 'Cerrada sin selección',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-400',
    description: 'El club completó el cupo o seleccionó a otro postulante para esta posición.',
  },
};
