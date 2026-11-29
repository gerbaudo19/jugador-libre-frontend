export interface StaffDepartment {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  roles: string[];
  toolsLabel: string;
  toolsPlaceholder: string;
  toolsHelpText: string;
  suggestedTools: string[];
  licensesLabel: string;
  licensesPlaceholder: string;
}

export const STAFF_DEPARTMENTS: StaffDepartment[] = [
  {
    id: 'cuerpo-tecnico',
    icon: '',
    name: 'Cuerpo Técnico y Dirección Deportiva',
    shortName: 'Cuerpo Técnico',
    description: 'Dirección táctica, estrategia de partidos, preparación física, arqueros y cantera.',
    roles: [
      'Director Técnico (DT) / Entrenador Principal',
      'Ayudante de Campo / Segundo Entrenador',
      'Preparador Físico (PF)',
      'Entrenador de Arqueros',
      'Analista de Video / Analista Táctico',
      'Director Deportivo / Manager',
      'Coordinador de Divisiones Inferiores / Cantera',
    ],
    toolsLabel: 'Software Táctico, Análisis Audiovisual y GPS',
    toolsPlaceholder: 'Ej: Wyscout, LongoMatch, GPS Catapult / Wimu, KlipDraw, NacSport, Hudl, Spiideo...',
    toolsHelpText: 'Herramientas digitales de análisis de rendimiento, métricas GPS y pizarras interactivas.',
    suggestedTools: ['Wyscout', 'LongoMatch', 'Catapult GPS', 'KlipDraw', 'NacSport', 'Spiideo', 'Hudl', 'Kinovea'],
    licensesLabel: 'Licencias y Títulos Oficiales (ATFA, CONMEBOL, Terciarios)',
    licensesPlaceholder: 'Ej: Licencia PRO ATFA / CONMEBOL · Preparador Físico Universitario (ISEF / UNLP)...',
  },
  {
    id: 'cuerpo-medico',
    icon: '',
    name: 'Departamento Médico y Rendimiento (Cuerpo Médico)',
    shortName: 'Cuerpo Médico',
    description: 'Diagnóstico, traumatología, kinesiología, nutrición, psicología y recuperación física.',
    roles: [
      'Médico Deportólogo / Traumatólogo',
      'Kinesiólogo / Fisioterapeuta',
      'Nutricionista Deportivo',
      'Psicólogo Deportivo',
      'Masajista / Masoterapeuta',
    ],
    toolsLabel: 'Equipamiento Médico, Técnicas Terapéuticas y Especialidades',
    toolsPlaceholder: 'Ej: Fisioterapia Invasiva (EPI/EPTE), TECAR Terapia (Indiba), Ecografía Musculoesquelética, ISAK Nivel 2, Ondas de Choque...',
    toolsHelpText: 'Tecnología aplicada a la rehabilitación física, aparatología médica y metodologías diagnósticas.',
    suggestedTools: ['Ecografía Musculoesquelética', 'TECAR Terapia (Indiba)', 'Fisioterapia Invasiva (EPI)', 'ISAK Nivel 2', 'Ondas de Choque', 'EasyDiet / Nutrición', 'Crioterapia'],
    licensesLabel: 'Matrícula Profesional y Especializaciones Oficiales',
    licensesPlaceholder: 'Ej: Matrícula Nacional Kinesiólogo MN 12345 · Especialista en Kinesiología y Traumatología Deportiva...',
  },
  {
    id: 'logistica',
    icon: '',
    name: 'Logística y Soporte Operativo',
    shortName: 'Logística & Campo',
    description: 'Utilería, indumentaria, nexo con autoridades de partido, traslados y mantenimiento de canchas.',
    roles: [
      'Utilero / Encargado de Material',
      'Delegado de Campo / de Equipo',
      'Chofer de Plantel',
      'Personal de Mantenimiento de Césped (Greenkeeper)',
    ],
    toolsLabel: 'Equipamiento de Trabajo, Carnets Habilitantes y Maquinarias',
    toolsPlaceholder: 'Ej: Carnet de Conducir Profesional D2 (Transporte Pasajeros CNRT), Maquinaria de corte helicoidal Allett/John Deere, Logística de utilería...',
    toolsHelpText: 'Habilitaciones para transporte, maquinaria especializada para césped o gestión de utilería/campo.',
    suggestedTools: ['Carnet Profesional CNRT (D2)', 'Maquinarias Helicoidales', 'Cuidado de Césped Híbrido', 'Logística de Vestuario Oficial', 'Control de Indumentaria AFA', 'Primeros Auxilios'],
    licensesLabel: 'Habilitaciones Oficiales, Carnets de Transporte o Certificaciones Técnicas',
    licensesPlaceholder: 'Ej: Licencia Nacional de Conducir D2 / CNRT · Certificado en Manejo de Césped Deportivo...',
  },
  {
    id: 'scouting',
    icon: '',
    name: 'Captación y Gestión de Talentos (Scouting)',
    shortName: 'Scouting & Datos',
    description: 'Detección en territorio, análisis de métricas y Big Data, y representación legal.',
    roles: [
      'Ojeador / Scout / Visor',
      'Data Scout / Analista de Datos',
      'Agente de Jugadores / Intermediario',
    ],
    toolsLabel: 'Plataformas de Scouting, Big Data y Análisis de Jugadores',
    toolsPlaceholder: 'Ej: Wyscout, InStat / Hudl, Opta Analytics, Video Scouting, Sistema COMET, Informes de Scouting...',
    toolsHelpText: 'Bases de datos deportivas, videoanálisis de rivales y filtros cuantitativos de detección de talentos.',
    suggestedTools: ['Wyscout', 'InStat / Hudl', 'Opta Analytics', 'Sistema COMET', 'Tableau / Power BI Deportivo', 'Informes Audiovisuales', 'Métricas xG / xA'],
    licensesLabel: 'Credenciales de Ojeador, Licencias de Intermediario / Agente',
    licensesPlaceholder: 'Ej: Agente FIFA Licenciado · Certificación Internacional de Scouting Deportivo...',
  },
  {
    id: 'administracion',
    icon: '',
    name: 'Área Administrativa, Comercial y Comunicación',
    shortName: 'Admin & Comunicación',
    description: 'Redes sociales, diseño gráfico, prensa, marketing, patrocinios y asesoría legal deportiva.',
    roles: [
      'Community Manager / Diseñador Gráfico',
      'Jefe de Prensa y Comunicación',
      'Gerente de Marketing / Comercial',
      'Abogado Deportivo',
    ],
    toolsLabel: 'Herramientas Digitales, Software de Edición y Gestión Legal/Comercial',
    toolsPlaceholder: 'Ej: Adobe Premiere / Photoshop, Meta Business Suite, Sistema FIFA TMS / COMET, Gestión de Contratos Deportivos, CRM Comercial...',
    toolsHelpText: 'Suites creativas, plataformas de traspaso internacional de federaciones y gestión institucional.',
    suggestedTools: ['Adobe Premiere / Photoshop', 'Meta Business Suite', 'Sistema FIFA TMS', 'Sistema COMET', 'Gestión de Contratos y Cesiones', 'Canva Pro', 'Google Workspace'],
    licensesLabel: 'Título Universitario, Matrícula de Abogacía o Registro Profesional',
    licensesPlaceholder: 'Ej: Abogado Deportivo (CPACF T° 120 F° 45) · Licenciado en Marketing Deportivo / Periodista Acreditado...',
  },
];

export const ALL_STAFF_ROLES: string[] = STAFF_DEPARTMENTS.flatMap((d) => d.roles);

export const POSICIONES_FUTBOL = [
  'Arquero',
  'Marcador Central',
  'Lateral Derecho',
  'Lateral Izquierdo',
  'Volante Defensivo',
  'Volante Mixto',
  'Enganche / Mediapunta',
  'Extremo Derecho',
  'Extremo Izquierdo',
  'Delantero Centro',
  'Segundo Delantero',
];

export const DEPARTAMENTOS_STAFF = STAFF_DEPARTMENTS;

export function getStaffDepartmentConfig(departmentName?: string | null): StaffDepartment {
  if (!departmentName) return STAFF_DEPARTMENTS[0];
  const found = STAFF_DEPARTMENTS.find(
    (d) => d.name.toLowerCase() === departmentName.toLowerCase() ||
           d.shortName.toLowerCase() === departmentName.toLowerCase() ||
           d.id.toLowerCase() === departmentName.toLowerCase()
  );
  return found || STAFF_DEPARTMENTS[0];
}
