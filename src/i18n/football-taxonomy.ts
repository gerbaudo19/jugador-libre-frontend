import { Locale } from './types';
import { STAFF_DEPARTMENTS, StaffDepartment } from '../constants/staff-departments';

const POSITION_EN_MAP: Record<string, string> = {
  'Arquero': 'Goalkeeper (GK)',
  'Marcador Central': 'Center-Back (CB)',
  'Lateral Derecho': 'Right-Back (RB)',
  'Lateral Izquierdo': 'Left-Back (LB)',
  'Volante Defensivo': 'Defensive Midfielder (CDM)',
  'Volante Mixto': 'Central / Box-to-Box Midfielder (CM)',
  'Enganche / Mediapunta': 'Attacking Midfielder (CAM)',
  'Extremo Derecho': 'Right Winger (RW)',
  'Extremo Izquierdo': 'Left Winger (LW)',
  'Delantero Centro': 'Center Forward / Striker (ST)',
  'Segundo Delantero': 'Second Striker (SS)',
  'Todas las posiciones': 'All Positions',
  'Todas las posiciones (Prueba abierta)': 'All Positions (Open Trial)',

  // Staff roles (25)
  'Director Técnico (DT) / Entrenador Principal': 'Head Coach / Manager',
  'Ayudante de Campo / Segundo Entrenador': 'Assistant Coach',
  'Preparador Físico (PF)': 'Strength & Conditioning Coach',
  'Entrenador de Arqueros': 'Goalkeeping Coach',
  'Analista de Video / Analista Táctico': 'Video & Tactical Analyst',
  'Director Deportivo / Manager': 'Sporting Director',
  'Coordinador de Divisiones Inferiores / Cantera': 'Youth Academy Coordinator',
  'Médico Deportólogo / Traumatólogo': 'Sports Physician / Orthopedic Doctor',
  'Kinesiólogo / Fisioterapeuta': 'Sports Physiotherapist',
  'Nutricionista Deportivo': 'Sports Nutritionist',
  'Psicólogo Deportivo': 'Sports Psychologist',
  'Masajista / Masoterapeuta': 'Sports Massage Therapist',
  'Utilero / Encargado de Material': 'Kit Manager',
  'Delegado de Campo / de Equipo': 'Team Delegate / Operations Liaison',
  'Chofer de Plantel': 'Team Bus / Squad Driver',
  'Personal de Mantenimiento de Césped (Greenkeeper)': 'Groundskeeper / Pitch Specialist',
  'Ojeador / Scout / Visor': 'Talent Scout',
  'Data Scout / Analista de Datos': 'Data Scout / Performance Data Analyst',
  'Agente de Jugadores / Intermediario': 'Licensed Football Agent / Intermediary',
  'Community Manager / Diseñador Gráfico': 'Social Media Manager / Graphic Designer',
  'Jefe de Prensa y Comunicación': 'Head of Press & Communications',
  'Gerente de Marketing / Comercial': 'Marketing & Commercial Manager',
  'Abogado Deportivo': 'Sports Lawyer',
};

const FOOT_EN_MAP: Record<string, string> = {
  'Derecha': 'Right',
  'Izquierda': 'Left',
  'Ambidiestro': 'Two-footed',
  'Cualquiera': 'Any',
};

const COMPENSATION_EN_MAP: Record<string, { label: string; description: string }> = {
  amateur: {
    label: 'Amateur / Sporting Only',
    description: 'Youth development, regional leagues or federated amateur competition',
  },
  viaticos: {
    label: 'Travel & Expenses Covered',
    description: 'Transport, meals, housing or relocation expenses covered',
  },
  semi_pro: {
    label: 'Semi-Professional',
    description: 'Monthly stipend plus performance bonuses',
  },
  profesional: {
    label: 'Professional Contract',
    description: 'Full-time professional football employment contract',
  },
};

const OFFER_TYPE_EN_MAP: Record<string, { label: string; shortLabel: string }> = {
  prueba: {
    label: 'Open Club Trial',
    shortLabel: 'Open Trial',
  },
  oferta_club: {
    label: 'Direct Club Offer',
    shortLabel: 'Club Offer',
  },
  staff: {
    label: 'Coaching & Staff Vacancy',
    shortLabel: 'Staff Vacancy',
  },
};

const JOB_STATUS_EN_MAP: Record<string, string> = {
  active: 'Active',
  paused: 'Paused',
  closed: 'Closed',
};

const APP_STATUS_EN_MAP: Record<string, { label: string; description: string }> = {
  recibido: {
    label: 'Received',
    description: 'Your player profile was successfully delivered to the club',
  },
  revision: {
    label: 'Under Review',
    description: 'The scout or coaching staff is reviewing your profile and highlight videos',
  },
  preseleccionado: {
    label: 'Shortlisted',
    description: 'Great news! You are on the shortlist for a trial or direct contact',
  },
  descartado: {
    label: 'Declined',
    description: 'The club filled the spot or opted for a different tactical profile',
  },
};

const SCOUT_TYPE_EN_MAP: Record<string, { label: string; description: string }> = {
  club: {
    label: 'Official Football Club',
    description: 'Federated football clubs across youth, regional and first-team divisions',
  },
  academia: {
    label: 'Youth Academy / Training Center',
    description: 'High-performance football academies and development centers',
  },
  agente: {
    label: 'Agent / Intermediary',
    description: 'FIFA-licensed agents and international representation agencies',
  },
  ojeador: {
    label: 'Independent Scout',
    description: 'Regional talent scouts and external club recruiters',
  },
};

const STAFF_DEPT_EN_MAP: Record<
  string,
  {
    name: string;
    shortName: string;
    description: string;
    toolsLabel: string;
    toolsPlaceholder: string;
    toolsHelpText: string;
    licensesLabel: string;
    licensesPlaceholder: string;
  }
> = {
  'cuerpo-tecnico': {
    name: 'Coaching Staff & Sporting Direction',
    shortName: 'Coaching Staff',
    description: 'Tactical management, match strategy, fitness coaching, goalkeeping and youth academy.',
    toolsLabel: 'Tactical Software, Video Analysis & GPS Systems',
    toolsPlaceholder: 'e.g. Wyscout, LongoMatch, Catapult / Wimu GPS, KlipDraw, NacSport, Hudl, Spiideo...',
    toolsHelpText: 'Digital performance analysis suites, GPS tracking and tactical boards.',
    licensesLabel: 'Official Coaching Licenses & Degrees (CONMEBOL, UEFA, ATFA)',
    licensesPlaceholder: 'e.g. CONMEBOL / UEFA PRO License · University Degree in Physical Education...',
  },
  'cuerpo-medico': {
    name: 'Medical & Performance Department',
    shortName: 'Medical Staff',
    description: 'Diagnostics, sports medicine, physiotherapy, nutrition, psychology and recovery.',
    toolsLabel: 'Medical Equipment, Therapeutic Techniques & Specialties',
    toolsPlaceholder: 'e.g. Invasive Physiotherapy (EPI/EPTE), TECAR Therapy, Musculoskeletal Ultrasound, ISAK Level 2...',
    toolsHelpText: 'Rehabilitation technology, medical equipment and clinical methodologies.',
    licensesLabel: 'Professional Medical License & Certifications',
    licensesPlaceholder: 'e.g. National Physiotherapy License · Sports Medicine Specialist...',
  },
  logistica: {
    name: 'Operations, Kit & Pitch Management',
    shortName: 'Operations & Pitch',
    description: 'Kit management, matchday delegation, squad transport and pitch maintenance.',
    toolsLabel: 'Operational Equipment, Driving Permits & Pitch Machinery',
    toolsPlaceholder: 'e.g. Commercial Passenger License, Cylinder Mowers (Allett/John Deere), Kit room logistics...',
    toolsHelpText: 'Transport permits, turf maintenance machinery or locker-room operations.',
    licensesLabel: 'Official Permits, Transport Licenses & Technical Certificates',
    licensesPlaceholder: 'e.g. Commercial Driver License · Sports Turf Management Certificate...',
  },
  scouting: {
    name: 'Talent Identification & Scouting',
    shortName: 'Scouting & Data',
    description: 'On-site scouting, performance metrics, Big Data analytics and representation.',
    toolsLabel: 'Scouting Platforms, Big Data & Player Analytics',
    toolsPlaceholder: 'e.g. Wyscout, InStat / Hudl, Opta Analytics, FIFA COMET, Video Scouting...',
    toolsHelpText: 'Global player databases, opposition analysis and quantitative talent filters.',
    licensesLabel: 'Scouting Credentials & FIFA Agent Licenses',
    licensesPlaceholder: 'e.g. FIFA Licensed Football Agent · International Scouting Certification...',
  },
  administracion: {
    name: 'Management, Commercial & Media',
    shortName: 'Media & Management',
    description: 'Social media, graphic design, press relations, sponsorships and sports law.',
    toolsLabel: 'Digital Suites, Editing Software & Legal/Commercial Systems',
    toolsPlaceholder: 'e.g. Adobe Premiere / Photoshop, Meta Business Suite, FIFA TMS / COMET, Sports Contracts...',
    toolsHelpText: 'Creative tools, federation transfer systems and institutional management.',
    licensesLabel: 'University Degree, Bar Association Registration or Accreditation',
    licensesPlaceholder: 'e.g. Sports Lawyer · Sports Marketing Degree / Accredited Journalist...',
  },
};

const ARTICLE_CATEGORY_EN_MAP: Record<string, string> = {
  'Todos': 'All',
  'Pruebas y Captación': 'Trials & Scouting',
  'CV y Ficha Técnica': 'Player CV & Profile',
  'Pase Libre y Mercado': 'Free Agency & Market',
  'Familias y Formativo': 'Youth & Families',
  'Físico y Nutrición': 'Fitness & Nutrition',
  'Clubes y Ojeadores': 'Clubs & Scouts',
  'Inspiración y Tendencias': 'Stories & Trends',
  'Staff y Cuerpo Técnico': 'Coaching & Staff',
};

export function translatePosition(position?: string | null, locale: Locale = 'es'): string {
  if (!position) return '';
  if (locale === 'es') return position;
  if (POSITION_EN_MAP[position]) return POSITION_EN_MAP[position];
  if (position.toLowerCase().includes('todas las posiciones')) {
    return position.toLowerCase().includes('prueba') ? 'All Positions (Open Trial)' : 'All Positions';
  }
  return position;
}

export function translateFoot(foot?: string | null, locale: Locale = 'es'): string {
  if (!foot) return '';
  if (locale === 'es') return foot;
  return FOOT_EN_MAP[foot] || foot;
}

export function translateCompensation(
  type?: string | null,
  locale: Locale = 'es'
): { label: string; description: string } | null {
  if (!type) return null;
  if (locale === 'en' && COMPENSATION_EN_MAP[type]) {
    return COMPENSATION_EN_MAP[type];
  }
  return null;
}

export function translateOfferType(
  type: 'prueba' | 'oferta_club' | 'staff',
  locale: Locale = 'es',
  short = false
): string {
  if (locale === 'en' && OFFER_TYPE_EN_MAP[type]) {
    return short ? OFFER_TYPE_EN_MAP[type].shortLabel : OFFER_TYPE_EN_MAP[type].label;
  }
  const esMap = {
    prueba: { label: 'Convocatoria de Prueba', shortLabel: 'Prueba Abierta' },
    oferta_club: { label: 'Oferta Directa de Club', shortLabel: 'Oferta de Club' },
    staff: { label: 'Búsqueda de Staff y Profesionales', shortLabel: 'Vacante Staff' },
  };
  return short ? esMap[type].shortLabel : esMap[type].label;
}

export function translateJobStatus(status?: string | null, locale: Locale = 'es'): string {
  if (!status) return '';
  if (locale === 'en') return JOB_STATUS_EN_MAP[status] || status;
  const es: Record<string, string> = { active: 'Activa', paused: 'Pausada', closed: 'Cerrada' };
  return es[status] || status;
}

export function translateApplicationStatus(
  status?: string | null,
  locale: Locale = 'es'
): { label: string; description: string } {
  const key = status || 'recibido';
  if (locale === 'en' && APP_STATUS_EN_MAP[key]) {
    return APP_STATUS_EN_MAP[key];
  }
  const es: Record<string, { label: string; description: string }> = {
    recibido: {
      label: 'Recibida',
      description: 'Tu ficha técnica fue entregada exitosamente al club',
    },
    revision: {
      label: 'En Revisión',
      description: 'El reclutador está evaluando tu perfil y videos de jugadas',
    },
    preseleccionado: {
      label: 'Preseleccionado',
      description: '¡Excelente! Estás en la lista corta para prueba o contacto',
    },
    descartado: {
      label: 'Descartado',
      description: 'El club cubrió la vacante u optó por otro perfil táctico',
    },
  };
  return es[key] || es.recibido;
}

export function translateScoutType(
  scoutType?: string | null,
  locale: Locale = 'es'
): { label: string; description: string } {
  const key = scoutType || 'club';
  if (locale === 'en' && SCOUT_TYPE_EN_MAP[key]) {
    return SCOUT_TYPE_EN_MAP[key];
  }
  const es: Record<string, { label: string; description: string }> = {
    club: {
      label: 'Club Oficial',
      description: 'Clubes federados de divisiones formativas, ascenso o primera división',
    },
    academia: {
      label: 'Academia / Escuela',
      description: 'Centros de formación deportiva y alto rendimiento',
    },
    agente: {
      label: 'Agente / Intermediario',
      description: 'Representantes FIFA y agencias de colocación internacional',
    },
    ojeador: {
      label: 'Ojeador Independiente',
      description: 'Captadores de talentos regionales y visores externos',
    },
  };
  return es[key] || es.club;
}

export function translateStaffDepartment(
  deptOrName?: StaffDepartment | string | null,
  locale: Locale = 'es'
): StaffDepartment {
  const base: StaffDepartment =
    typeof deptOrName === 'object' && deptOrName !== null
      ? deptOrName
      : STAFF_DEPARTMENTS.find(
          (d) =>
            d.id.toLowerCase() === String(deptOrName || '').toLowerCase() ||
            d.name.toLowerCase() === String(deptOrName || '').toLowerCase() ||
            d.shortName.toLowerCase() === String(deptOrName || '').toLowerCase()
        ) || STAFF_DEPARTMENTS[0];

  if (locale === 'es') return base;
  const en = STAFF_DEPT_EN_MAP[base.id];
  if (!en) return base;
  return {
    ...base,
    ...en,
  };
}

export function translateArticleCategory(category?: string | null, locale: Locale = 'es'): string {
  if (!category) return '';
  if (locale === 'es') return category;
  return ARTICLE_CATEGORY_EN_MAP[category] || category;
}
