export interface PlayerPositionHub {
  slug:
    | 'arqueros'
    | 'defensores'
    | 'laterales'
    | 'volantes'
    | 'delanteros'
    | 'sub-20'
    | 'sub-18'
    | 'pasaporte-ue';
  filterPosition?: string;
  filterMaxAge?: number;
  filterEuPassport?: boolean;
  shortLabel: { es: string; en: string };
  title: { es: string; en: string };
  description: { es: string; en: string };
  h1: { es: string; en: string };
  answerFirst: { es: string; en: string };
  keywords: string[];
}

export const PLAYER_POSITION_HUBS: PlayerPositionHub[] = [
  {
    slug: 'arqueros',
    filterPosition: 'Arquero',
    shortLabel: { es: 'Arqueros', en: 'Goalkeepers' },
    title: {
      es: 'Arqueros Libres con Pase Libre: Fichas, Altura y Videos',
      en: 'Free Agent Football Goalkeepers: Scouting Profiles, Height & Videos',
    },
    description: {
      es: 'Directorio de arqueros libres disponibles para clubes y academias: filtrá por estatura mínima, edad, pierna hábil, pasaporte UE y videos de atajadas.',
      en: 'Scout available free-agent goalkeepers with verified height, age, preferred foot, EU passport status, and highlight reels.',
    },
    h1: {
      es: 'Arqueros Libres Disponibles para Clubes y Pruebas',
      en: 'Free-Agent Goalkeepers Available for Clubs & Trials',
    },
    answerFirst: {
      es: 'Explorá el padrón actualizado de arqueros con pase libre listos para sumarse a pretemporada o pruebas oficiales. Los clubes y entrenadores de arqueros pueden filtrar por estatura en centímetros, categoría Sub-20/Sub-23, pasaporte europeo y contactar directo o invitar a prueba.',
      en: 'Browse our live directory of free-agent goalkeepers ready for club trials or immediate signing. Clubs and goalkeeper coaches can filter by minimum height, age bracket, and EU passport, watch highlight videos, and send direct trial invitations.',
    },
    keywords: ['arqueros libres', 'porteros libres futbol', 'buscar arquero para club', 'goalkeepers free agents'],
  },
  {
    slug: 'defensores',
    filterPosition: 'Defensor Central',
    shortLabel: { es: 'Defensores Centrales', en: 'Center-Backs' },
    title: {
      es: 'Defensores Centrales Libres: Zurdos, Diestros y Videos',
      en: 'Free Agent Center-Backs & Defenders: Profiles & Highlight Videos',
    },
    description: {
      es: 'Encontrá marcadores y defensores centrales libres para reforzar tu plantel: filtrá centrales zurdos o diestros, altura, experiencia en clubes y videos.',
      en: 'Find free-agent center-backs for your squad: filter left-footed or right-footed defenders, height, career history, and video highlights.',
    },
    h1: {
      es: 'Defensores y Marcadores Centrales Libres',
      en: 'Free-Agent Center-Backs & Defenders',
    },
    answerFirst: {
      es: 'Listado directo de marcadores centrales con libertad de acción para clubes profesionales, ascenso y formativas. Filtrá rápidamente centrales zurdos, estatura superior a 1.85 m, disponibilidad de traslado y videos en partido real.',
      en: 'Direct scouting list of free-agent center-backs across senior, lower-league, and academy tiers. Quickly filter left-footed center-backs, height above 185 cm, relocation readiness, and match footage.',
    },
    keywords: ['defensores centrales libres', 'central zurdo libre', 'marcador central pase libre'],
  },
  {
    slug: 'laterales',
    filterPosition: 'Lateral Derecho',
    shortLabel: { es: 'Laterales', en: 'Full-Backs' },
    title: {
      es: 'Laterales Libres (Derechos e Izquierdos): Fichas y Videos',
      en: 'Free Agent Full-Backs & Wing-Backs: Scouting Profiles & Videos',
    },
    description: {
      es: 'Base de datos de laterales y carrileros libres con ficha biométrica, pierna hábil, trayectoria deportiva y videos de jugadas para secretarías técnicas.',
      en: 'Database of free-agent full-backs and wing-backs with biometric metrics, preferred foot, club history, and highlight reels.',
    },
    h1: {
      es: 'Laterales y Carrileros Libres en Búsqueda de Club',
      en: 'Free-Agent Full-Backs & Wing-Backs Seeking Club',
    },
    answerFirst: {
      es: 'Seleccioná laterales derechos e izquierdos disponibles para incorporación inmediata o prueba en campo. Podés combinar el filtro de perfil zurdo/diestro, edad y país de residencia para armar tu carpeta de preseleccionados.',
      en: 'Scout right-backs and left-backs available for immediate signing or pitch trials. Combine preferred foot, age, and country filters to build a shareable shortlist for your coaching staff.',
    },
    keywords: ['laterales libres futbol', 'lateral izquierdo libre', 'lateral derecho pase libre'],
  },
  {
    slug: 'volantes',
    filterPosition: 'Volante Central',
    shortLabel: { es: 'Mediocampistas', en: 'Midfielders' },
    title: {
      es: 'Volantes y Mediocampistas Libres: Centrales, Mixtos y Enganches',
      en: 'Free Agent Football Midfielders: Defensive, Box-to-Box & Playmakers',
    },
    description: {
      es: 'Buscá volantes centrales, mediocampistas mixtos y enganches libres con pase en su poder, historial de clubes verificable y compilados en video.',
      en: 'Scout free-agent holding midfielders, box-to-box midfielders, and attacking playmakers with club history and video highlights.',
    },
    h1: {
      es: 'Volantes y Mediocampistas Libres Disponibles',
      en: 'Free-Agent Midfielders Available for Scouting',
    },
    answerFirst: {
      es: 'Directorio abierto de volantes de contención, internos mixtos y mediapuntas sin contrato vigente. Revisá su trayectoria por división, pierna hábil y videos antes de citarlos a entrenamiento.',
      en: 'Open directory of defensive midfielders, central midfielders, and playmakers currently out of contract. Review division history, preferred foot, and match clips before inviting them to training.',
    },
    keywords: ['volantes libres futbol', 'mediocampista libre', 'enganche libre futbol'],
  },
  {
    slug: 'delanteros',
    filterPosition: 'Delantero Centro',
    shortLabel: { es: 'Delanteros', en: 'Strikers & Forwards' },
    title: {
      es: 'Delanteros Libres y Extremos con Pase Libre: Goles y Videos',
      en: 'Free Agent Strikers, Center-Forwards & Wingers: Profiles & Videos',
    },
    description: {
      es: 'Captación directa de delanteros centro (9), segundos delanteros y extremos libres con videos de goles, parámetros físicos y contacto directo.',
      en: 'Direct scouting of free-agent center-forwards, second strikers, and wingers with goal reels, physical attributes, and direct contact.',
    },
    h1: {
      es: 'Delanteros Centro y Extremos Libres',
      en: 'Free-Agent Strikers & Wingers',
    },
    answerFirst: {
      es: 'Encontrá centrodelanteros de área, mediapuntas ofensivos y extremos veloces disponibles para reforzar tu ataque. Filtrá por altura, edad, pasaporte comunitario y compartí una carpeta PDF con los mejores candidatos.',
      en: 'Discover target strikers, mobile forwards, and wingers available to strengthen your attack. Filter by height, age, and EU passport, and export a clean PDF shortlist of top candidates.',
    },
    keywords: ['delanteros libres', 'nueve de area libre', 'extremos libres futbol'],
  },
  {
    slug: 'sub-20',
    filterMaxAge: 20,
    shortLabel: { es: 'Proyección Sub-20', en: 'U-20 Prospects' },
    title: {
      es: 'Jugadores Libres Sub-20 y Reserva: Jóvenes Promesas con Video',
      en: 'Free Agent U-20 Football Players: Reserve & Academy Prospects',
    },
    description: {
      es: 'Talento joven Sub-20 disponible para Reserva, Cuarta División y primeros planteles: fichas biométricas completas, trayectoria formativa y videos.',
      en: 'Available U-20 football prospects for Reserve squads, U-19/U-21 academies, and first teams with biometrics and video reels.',
    },
    h1: {
      es: 'Futbolistas Libres Sub-20 (Reserva y Proyección)',
      en: 'Free-Agent U-20 Football Prospects',
    },
    answerFirst: {
      es: 'Padrón específico de futbolistas libres de hasta 20 años listos para integrarse a planteles de Reserva, Liga de Proyección o divisiones formativas superiores en América y Europa.',
      en: 'Dedicated scouting pool of free-agent players aged 20 and under ready for Reserve squads, development leagues, and senior pathways across the Americas and Europe.',
    },
    keywords: ['jugadores libres sub 20', 'futbolistas libres reserva', 'jovenes promesas futbol libre'],
  },
  {
    slug: 'sub-18',
    filterMaxAge: 18,
    shortLabel: { es: 'Juveniles Sub-18', en: 'U-18 Youth' },
    title: {
      es: 'Jugadores Juveniles Sub-18 Libres para Inferiores y Academias',
      en: 'Free Agent U-18 Youth Football Players for Academies',
    },
    description: {
      es: 'Captación juvenil Sub-18 para divisiones inferiores, fuerzas básicas y canteras: filtrá por posición, pierna hábil, ciudad y videos.',
      en: 'Youth U-18 scouting directory for club academies: filter by position, preferred foot, location, and highlight videos.',
    },
    h1: {
      es: 'Talento Juvenil Sub-18 Disponible para Captación',
      en: 'U-18 Youth Football Talent Available for Academies',
    },
    answerFirst: {
      es: 'Explorá fichas juveniles de hasta 18 años con autorización y datos deportivos estructurados para coordinadores de divisiones inferiores, fuerzas básicas y academias formativas.',
      en: 'Explore structured youth profiles aged 18 and under built for academy directors, youth heads of coaching, and regional talent scouts.',
    },
    keywords: ['jugadores juveniles libres', 'sub 18 futbolistas libres', 'captacion inferiores futbol'],
  },
  {
    slug: 'pasaporte-ue',
    filterEuPassport: true,
    shortLabel: { es: 'Pasaporte UE', en: 'EU Passport' },
    title: {
      es: 'Futbolistas Libres con Pasaporte Comunitario Europeo (UE)',
      en: 'Free Agent Football Players with EU Passport (No Foreign Quota)',
    },
    description: {
      es: 'Directorio de jugadores libres con ciudadanía o pasaporte de la Unión Europea que no ocupan cupo de extracomunitario en ligas de España, Italia y Europa.',
      en: 'Directory of free-agent football players holding European Union citizenship/passports eligible to sign in Spain, Italy, and EU leagues without non-EU quota limits.',
    },
    h1: {
      es: 'Jugadores Libres con Pasaporte Comunitario Europeo',
      en: 'Free-Agent Players with European Union (EU) Passport',
    },
    answerFirst: {
      es: 'Selección de futbolistas libres que cuentan con pasaporte comunitario europeo vigente y disponibilidad para viajar, ideal para clubes de RFEF (España), Serie D/Lega Pro (Italia) y ligas europeas sin cupo extracomunitario.',
      en: 'Curated pool of free-agent players holding valid EU passports and relocation availability—ideal for clubs in Spain (RFEF), Italy, Germany, and European leagues avoiding non-EU registration quotas.',
    },
    keywords: ['futbolistas con pasaporte comunitario', 'jugadores libres pasaporte europeo', 'eu passport free agent players'],
  },
];

export function getPlayerPositionHubBySlug(slug: string): PlayerPositionHub | undefined {
  return PLAYER_POSITION_HUBS.find((h) => h.slug === slug);
}
