export interface GeoCountryLeagueRow {
  division: { es: string; en: string };
  window: { es: string; en: string };
  requirements: { es: string; en: string };
}

export interface GeoCountryFaq {
  question: { es: string; en: string };
  answer: { es: string; en: string };
}

export interface GeoCountryHub {
  slug: 'argentina' | 'mexico' | 'espana' | 'chile' | 'peru' | 'colombia' | 'uruguay';
  isoRegion: 'AR' | 'MX' | 'ES' | 'CL' | 'PE' | 'CO' | 'UY';
  countryName: { es: string; en: string };
  flagCode: string;
  queryFilter: string;
  matchTokens: string[];
  cities: string[];
  title: { es: string; en: string };
  description: { es: string; en: string };
  h1: { es: string; en: string };
  answerFirst: { es: string; en: string };
  localTerms: string[];
  leagues: GeoCountryLeagueRow[];
  faqs: GeoCountryFaq[];
  relatedArticleSlugs: string[];
}

export const GEO_COUNTRIES: GeoCountryHub[] = [
  {
    slug: 'argentina',
    isoRegion: 'AR',
    countryName: { es: 'Argentina', en: 'Argentina' },
    flagCode: 'AR',
    queryFilter: 'Argentina',
    matchTokens: ['argentina', 'buenos aires', 'caba', 'rosario', 'córdoba', 'cordoba', 'mendoza', 'la plata', 'santa fe'],
    cities: ['Buenos Aires (AMBA)', 'Rosario', 'Córdoba', 'La Plata', 'Mendoza', 'Santa Fe', 'Tucumán', 'Mar del Plata'],
    title: {
      es: 'Pruebas de Fútbol en Argentina 2027: AFA e Interior',
      en: 'Football Trials in Argentina 2027: AFA & Regional Clubs',
    },
    description: {
      es: 'Calendario actualizado de pruebas de jugadores y jugadoras en Argentina 2027: clubes AFA, Primera Nacional, Reserva, Inferiores, Femenino y vacantes de Staff.',
      en: 'Updated 2027 football trials in Argentina across AFA divisions, Reserve, Youth academies, Women’s football, and coaching staff vacancies.',
    },
    h1: {
      es: 'Pruebas de Fútbol y Convocatorias en Argentina (Temporada 2027)',
      en: 'Football Trials & Club Openings in Argentina (2027 Season)',
    },
    answerFirst: {
      es: 'Las pruebas de fútbol en Argentina para 2027 concentran sus ventanas principales entre noviembre y marzo (pretemporada de verano) y junio-julio (receso invernal), abarcando clubes de Liga Profesional, Primera Nacional, Primera B/C, Torneo Federal A, Fútbol Femenino AFA y divisiones inferiores (4ta a 9na). La postulación en Jugador Libre es 100% gratuita.',
      en: 'Football trials in Argentina for the 2027 season run primarily from November to March and June to July across Liga Profesional, Primera Nacional, Primera B/C, Federal A, AFA Women’s divisions, and youth academies (U14–U20). Applying on Jugador Libre is 100% free.',
    },
    localTerms: ['pruebas de jugadores AFA', 'convocatorias fútbol argentino', 'inferiores AFA', 'futbolistas libres Argentina', 'pruebas fútbol femenino AFA'],
    leagues: [
      {
        division: { es: 'Liga Profesional, Reserva y Juveniles AFA (4ta a 9na)', en: 'Liga Profesional, Reserve & AFA Youth' },
        window: { es: 'Noviembre – Febrero / Junio – Julio', en: 'November – February / June – July' },
        requirements: { es: 'DNI original, apto médico + ECG vigente, indumentaria neutra', en: 'National ID, medical clearance + ECG, neutral kit' },
      },
      {
        division: { es: 'Primera Nacional, B Metropolitana y Primera C', en: 'Primera Nacional, Primera B & C' },
        window: { es: 'Diciembre – Marzo / Mediados de año', en: 'December – March / Mid-year window' },
        requirements: { es: 'Pase libre / libertad de acción, ficha técnica con video', en: 'Free-agent release letter, profile with highlight video' },
      },
      {
        division: { es: 'Torneo Federal A, Regional Amateur y Ligas del Interior', en: 'Federal A & Regional Interior Leagues' },
        window: { es: 'Enero – Abril y ventanas pre-torneo', en: 'January – April & pre-tournament windows' },
        requirements: { es: 'Disponibilidad de traslado provincial y apto físico', en: 'Regional relocation availability & medical clearance' },
      },
      {
        division: { es: 'Fútbol Femenino AFA (Primera A, B, C y Sub-19/Sub-16)', en: 'AFA Women’s Football (A, B, C & U19/U16)' },
        window: { es: 'Diciembre – Marzo / Julio', en: 'December – March / July' },
        requirements: { es: 'DNI, apto médico con ECG y perfil en /jugadoras', en: 'ID, medical clearance + ECG, profile in /jugadoras' },
      },
    ],
    faqs: [
      {
        question: {
          es: '¿Qué piden los clubes de AFA para entrar a una prueba de jugadores?',
          en: 'What do AFA clubs require to attend an open football trial?',
        },
        answer: {
          es: 'Todos los predios de clubes afiliados a AFA exigen DNI físico original, certificado de apto médico deportivo con electrocardiograma (ECG) vigente, canilleras, medias largas e indumentaria neutra sin escudos de otros clubes.',
          en: 'AFA-affiliated clubs require original ID, a valid sports medical certificate with electrocardiogram (ECG), shin guards, long socks, and neutral training gear without other club crests.',
        },
      },
      {
        question: {
          es: '¿Cómo me postulo si vivo en el interior de Argentina?',
          en: 'How can I apply if I live outside Buenos Aires?',
        },
        answer: {
          es: 'Creá gratis tu ficha técnica con video de jugadas en Jugador Libre indicando tu provincia, ciudad y disponibilidad para viajar. Así los captadores de AFA y del Consejo Federal pueden evaluarte antes de citarte presencialmente.',
          en: 'Create your free technical profile with highlight video on Jugador Libre indicating your province, city, and willingness to relocate so AFA and regional scouts can evaluate you before inviting you in person.',
        },
      },
    ],
    relatedArticleSlugs: [
      'calendario-pruebas-futbol-afa-interior-requisitos-inscripcion',
      'pruebas-futbol-buenos-aires-interior-calendario',
      'como-prepararse-para-una-prueba-de-futbol-afa',
      'pruebas-futbol-femenino-afa-liga-profesional-interior-2027',
    ],
  },
  {
    slug: 'mexico',
    isoRegion: 'MX',
    countryName: { es: 'México', en: 'Mexico' },
    flagCode: 'MX',
    queryFilter: 'México',
    matchTokens: ['méxico', 'mexico', 'cdmx', 'guadalajara', 'monterrey', 'puebla', 'querétaro', 'jalisco', 'nuevo león', 'liga mx'],
    cities: ['Ciudad de México (CDMX)', 'Guadalajara', 'Monterrey', 'Puebla', 'Querétaro', 'León', 'Tijuana', 'Toluca'],
    title: {
      es: 'Visorías de Fútbol en México 2027: Liga MX, TDP y Femenil',
      en: 'Football Trials (Visorías) in Mexico 2027: Liga MX & TDP',
    },
    description: {
      es: 'Visorías oficiales de fútbol en México 2027: fuerzas básicas Liga MX, Liga de Expansión, Liga TDP (Tercera División), Liga MX Femenil y becas universitarias.',
      en: 'Official 2027 football trials (visorías) in Mexico across Liga MX youth academies, Liga de Expansión, Liga TDP, Liga MX Femenil, and college scholarships.',
    },
    h1: {
      es: 'Visorías de Fútbol y Fuerzas Básicas en México (2027)',
      en: 'Football Trials (Visorías) & Youth Academies in Mexico (2027)',
    },
    answerFirst: {
      es: 'Las visorías de fútbol en México para 2027 se abren principalmente en mayo-julio (Apertura) y noviembre-enero (Clausura) para Fuerzas Básicas de Liga MX (Sub-15, Sub-17, Sub-19, Sub-23), Liga de Expansión, Liga Premier, Liga TDP y Liga MX Femenil. Registrarte y postularte en Jugador Libre es 100% gratuito y sin promotores intermediarios.',
      en: 'Football trials (visorías) in Mexico for 2027 open mainly in May–July (Apertura) and November–January (Clausura) across Liga MX academies (U15–U23), Liga de Expansión, Liga TDP, and Liga MX Femenil. Registration on Jugador Libre is 100% free.',
    },
    localTerms: ['visorías de fútbol México 2027', 'fuerzas básicas Liga MX', 'visorías Liga TDP', 'visorías Liga MX Femenil', 'pruebas de fútbol CDMX Monterrey Guadalajara'],
    leagues: [
      {
        division: { es: 'Fuerzas Básicas Liga MX (Sub-15, Sub-17, Sub-19, Sub-23)', en: 'Liga MX Youth Academies (U15–U23)' },
        window: { es: 'Mayo – Julio (Apertura) / Noviembre – Enero (Clausura)', en: 'May – July / November – January' },
        requirements: { es: 'CURP, identificación oficial, carta responsiva firmada por padres y certificado médico', en: 'CURP, ID, signed parental waiver & medical certificate' },
      },
      {
        division: { es: 'Liga TDP (Tercera División Profesional) y Liga Premier', en: 'Liga TDP & Liga Premier' },
        window: { es: 'Junio – Agosto / Diciembre – Enero', en: 'June – August / December – January' },
        requirements: { es: 'Registro NUI / situación federativa FMF clara y playera neutra blanca', en: 'Clear FMF registration status & plain white kit' },
      },
      {
        division: { es: 'Liga MX Femenil (Primer Equipo y Sub-19) y Universitario CONADEIP', en: 'Liga MX Femenil & CONADEIP University' },
        window: { es: 'Diciembre – Febrero / Mayo – Julio', en: 'December – February / May – July' },
        requirements: { es: 'CURP, certificado médico y ficha digital con video en /jugadoras', en: 'CURP, medical clearance & video profile in /jugadoras' },
      },
    ],
    faqs: [
      {
        question: {
          es: '¿Tienen costo las visorías oficiales de clubes de Liga MX o Liga TDP?',
          en: 'Do official Liga MX or Liga TDP trials charge a fee?',
        },
        answer: {
          es: 'Las visorías oficiales de fuerzas básicas de clubes afiliados a la FMF son gratuitas. Desconfía de falsos promotores que piden depósitos en efectivo garantizando registro en Primera División.',
          en: 'Official youth academy trials hosted by FMF-affiliated clubs are free. Never pay cash deposits to unverified promoters promising guaranteed roster spots.',
        },
      },
      {
        question: {
          es: '¿Qué debo llevar a una visoria de fútbol en México?',
          en: 'What documents and gear should I bring to a trial in Mexico?',
        },
        answer: {
          es: 'Debes presentar identificación oficial, CURP impreso, certificado médico reciente, carta responsiva firmada por padre o tutor (si eres menor de 18 años), hidratación y uniforme neutro blanco sin escudos.',
          en: 'Bring official ID, printed CURP, recent medical certificate, signed parental consent form if under 18, hydration, and plain white training gear without club badges.',
        },
      },
    ],
    relatedArticleSlugs: [
      'pruebas-futbol-mexico-2027-visorias-liga-mx-expansion-tdp',
      'visorias-futbol-femenino-mexico-2027-liga-mx-femenil-universitario',
      'como-detectar-pruebas-falsas-estafas',
    ],
  },
  {
    slug: 'espana',
    isoRegion: 'ES',
    countryName: { es: 'España', en: 'Spain' },
    flagCode: 'ES',
    queryFilter: 'España',
    matchTokens: ['españa', 'espana', 'spain', 'madrid', 'barcelona', 'valencia', 'sevilla', 'málaga', 'malaga', 'rfef'],
    cities: ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Málaga', 'Bilbao', 'Zaragoza', 'Alicante'],
    title: {
      es: 'Pruebas de Fútbol en España 2027: RFEF, Canteras y Empleo',
      en: 'Football Trials in Spain 2027: RFEF Clubs, Academies & Jobs',
    },
    description: {
      es: 'Pruebas de captación de fútbol en España 2027: Primera, Segunda y Tercera Federación RFEF, División de Honor Juvenil, Liga F, pasaporte UE y vacantes de entrenador.',
      en: '2027 football trials in Spain across RFEF Federation divisions, División de Honor Youth, Women’s football, EU passport rules, and UEFA coaching vacancies.',
    },
    h1: {
      es: 'Pruebas de Captación y Empleo de Fútbol en España (2027)',
      en: 'Football Trials, RFEF Scouting & Coaching Jobs in Spain (2027)',
    },
    answerFirst: {
      es: 'En España, las pruebas de captación de fútbol para la temporada 2027/2028 tienen su pico principal entre mayo y agosto (pretemporada europea) y una ventana invernal en diciembre-enero, cubriendo Segunda y Tercera Federación RFEF, Preferente Autonómica, División de Honor Juvenil y fútbol femenino. Contar con pasaporte UE o residencia legal y perfil bilingüe con vídeo acelera el fichaje.',
      en: 'In Spain, football trials for the 2027/2028 campaign peak from May to August with a winter window in December–January across Segunda and Tercera Federación RFEF, regional Preferente, División de Honor Youth, and women’s divisions. Holding an EU passport or valid residency and a bilingual video profile accelerates signing.',
    },
    localTerms: ['pruebas de fútbol España 2027', 'pruebas de captación RFEF', 'Tercera Federación fichajes', 'canteras División de Honor Juvenil', 'pasaporte comunitario fútbol España'],
    leagues: [
      {
        division: { es: 'Primera, Segunda y Tercera Federación RFEF', en: 'Primera, Segunda & Tercera Federación RFEF' },
        window: { es: 'Junio – Agosto / Mercado invernal (Enero)', en: 'June – August / January winter window' },
        requirements: { es: 'Pasaporte UE o permiso de trabajo/residencia, CTI FIFA y vídeo highlights', en: 'EU passport or work permit, FIFA ITC & highlight video' },
      },
      {
        division: { es: 'Regional Preferente y Ligas Autonómicas (Madrid, Cataluña, Valencia, Andalucía)', en: 'Regional Preferente & Autonomous Leagues' },
        window: { es: 'Mayo – Septiembre / Todo el invierno para jugadores libres', en: 'May – September / Winter free-agent signings' },
        requirements: { es: 'NIE/DNI o visado de estudios vigente y libertad federativa', en: 'Valid NIE/DNI or student visa & federation clearance' },
      },
      {
        division: { es: 'Fútbol Base y División de Honor Juvenil (Sub-19 / Cadete)', en: 'División de Honor Youth (U19 / U16)' },
        window: { es: 'Abril – Junio (captación de canteras)', en: 'April – June (academy recruitment)' },
        requirements: { es: 'Residencia familiar acreditada (Art. 19 FIFA en menores) y reconocimiento médico', en: 'Verified family residency (FIFA Art. 19 for minors) & medical exam' },
      },
    ],
    faqs: [
      {
        question: {
          es: '¿Puedo fichar en un club de España siendo extranjero sin pasaporte europeo?',
          en: 'Can I sign with a Spanish club without an EU passport?',
        },
        answer: {
          es: 'En categorías profesionales requiere cupo extracomunitario y visa de deportista, mientras que en Tercera Federación y categorías autonómicas muchos futbolistas compiten contando con residencia legal previa o visado de estudios vigente y tramitando el CTI FIFA.',
          en: 'Professional divisions require non-EU roster slots and an athlete visa, whereas in Tercera Federación and regional leagues foreign players commonly compete with existing legal residency or a valid student visa plus FIFA ITC clearance.',
        },
      },
      {
        question: {
          es: '¿Cómo activar el filtro de Pasaporte Comunitario (UE) para directores deportivos españoles?',
          en: 'How do I highlight my EU Passport for Spanish sporting directors?',
        },
        answer: {
          es: 'Dentro de tu ficha técnica en Jugador Libre puedes marcar la casilla Pasaporte UE / Comunitario y compartir tu enlace tanto en español (/perfil/...) como en inglés (/en/perfil/...).',
          en: 'Inside your Jugador Libre technical profile you can enable the EU Passport badge and share your link in both Spanish (/perfil/...) and English (/en/perfil/...).',
        },
      },
    ],
    relatedArticleSlugs: [
      'pruebas-y-empleo-futbol-espana-2027-clubes-academias-rfef',
      'pruebas-futbol-femenino-espana-2027-liga-f-rfef-becas-eeuu',
      'pasaporte-comunitario-futbolistas-ventajas-tramite',
    ],
  },
  {
    slug: 'chile',
    isoRegion: 'CL',
    countryName: { es: 'Chile', en: 'Chile' },
    flagCode: 'CL',
    queryFilter: 'Chile',
    matchTokens: ['chile', 'santiago', 'valparaíso', 'valparaiso', 'concepción', 'concepcion', 'anfp'],
    cities: ['Santiago', 'Valparaíso / Viña del Mar', 'Concepción', 'La Serena', 'Temuco', 'Antofagasta'],
    title: {
      es: 'Pruebas de Fútbol en Chile 2027: ANFP, Tercera A/B y Joven',
      en: 'Football Trials in Chile 2027: ANFP, Tercera A/B & Youth',
    },
    description: {
      es: 'Convocatorias y pruebas masivas de fútbol en Chile 2027: Fútbol Joven ANFP, Segunda División, Tercera A y Tercera B ANFA, Campeonato Femenino y cuerpo técnico.',
      en: '2027 football trials in Chile across ANFP Youth, Segunda División, Tercera A & B ANFA, Women’s Championship, and coaching staff vacancies.',
    },
    h1: {
      es: 'Pruebas de Jugadores y Fútbol Joven en Chile (2027)',
      en: 'Football Trials & ANFP Youth Scouting in Chile (2027)',
    },
    answerFirst: {
      es: 'Las pruebas masivas de fútbol en Chile para la temporada 2027 se desarrollan principalmente entre diciembre y marzo en Santiago y regiones, abarcando Fútbol Joven ANFP (Proyección, Sub-18, Sub-16, Sub-15), Tercera División A y B (ANFA) y Campeonato Femenino. Puedes crear tu ficha gratuita con video en Jugador Libre para postular directo.',
      en: 'Open football trials in Chile for the 2027 season run primarily from December to March in Santiago and regional hubs across ANFP Youth (U15–U21), Tercera División A & B (ANFA), and Women’s divisions.',
    },
    localTerms: ['pruebas de jugadores Chile 2027', 'fútbol joven ANFP pruebas', 'pruebas Tercera División A y B Chile', 'pruebas fútbol femenino Chile'],
    leagues: [
      {
        division: { es: 'Fútbol Joven ANFP (Proyección Sub-21, Sub-18, Sub-16, Sub-15)', en: 'ANFP Youth Football (U21–U15)' },
        window: { es: 'Noviembre – Febrero', en: 'November – February' },
        requirements: { es: 'Cédula de identidad vigente, certificado médico y ropa neutra', en: 'Valid ID card, medical clearance & neutral kit' },
      },
      {
        division: { es: 'Segunda División Profesional y Tercera División A / B (ANFA)', en: 'Segunda División & Tercera A / B (ANFA)' },
        window: { es: 'Enero – Marzo (Sub-23)', en: 'January – March (U23 focus)' },
        requirements: { es: 'Pase libre ANFP/ANFA y ficha deportiva con video actualizado', en: 'ANFP/ANFA release & updated highlight video' },
      },
    ],
    faqs: [
      {
        question: {
          es: '¿En qué meses hacen pruebas Tercera A y Tercera B en Chile?',
          en: 'Which months do Tercera A and Tercera B clubs hold trials in Chile?',
        },
        answer: {
          es: 'La mayoría de los clubes de Tercera A y Tercera B (ANFA) convocan pruebas abiertas Sub-23 entre enero y marzo antes del arranque del torneo anual.',
          en: 'Most Tercera A and Tercera B (ANFA) clubs host open U23 trials between January and March ahead of the annual championship kickoff.',
        },
      },
    ],
    relatedArticleSlugs: [
      'pruebas-futbol-chile-peru-colombia-2027-captacion-sudamerica',
      'pruebas-futbol-femenino-chile-peru-colombia-sudamerica-2027',
    ],
  },
  {
    slug: 'peru',
    isoRegion: 'PE',
    countryName: { es: 'Perú', en: 'Peru' },
    flagCode: 'PE',
    queryFilter: 'Perú',
    matchTokens: ['perú', 'peru', 'lima', 'arequipa', 'trujillo', 'cusco', 'fpf'],
    cities: ['Lima', 'Callao', 'Arequipa', 'Trujillo', 'Chiclayo', 'Cusco', 'Piura'],
    title: {
      es: 'Pruebas de Fútbol en Perú 2027: Liga 1, Copa Federación y DT',
      en: 'Football Trials in Peru 2027: Liga 1, Copa Federación & Staff',
    },
    description: {
      es: 'Convocatorias de fútbol en Perú 2027: pruebas de menores Copa Federación, Reserva Liga 1, Liga 2, Copa Perú, Liga Femenina FPF y vacantes para entrenadores.',
      en: '2027 football trials and coaching vacancies in Peru across Copa Federación youth, Liga 1 Reserve, Liga 2, Copa Perú, and Liga Femenina FPF.',
    },
    h1: {
      es: 'Convocatorias y Pruebas de Fútbol en Perú (Temporada 2027)',
      en: 'Football Trials & Coaching Jobs in Peru (2027 Season)',
    },
    answerFirst: {
      es: 'En Perú, las convocatorias de fútbol para 2027 se concentran entre diciembre y marzo para Reserva de Liga 1, Liga 2, Liga 3, Copa Perú, Copa Federación (Oro, Plata) y Liga Femenina FPF, además de búsquedas activas de entrenadores con Licencia FPF/CONMEBOL y preparadores físicos.',
      en: 'In Peru, 2027 football trials peak between December and March across Liga 1 Reserve, Liga 2, Liga 3, Copa Perú, Copa Federación youth categories, and Liga Femenina FPF, alongside coaching vacancies.',
    },
    localTerms: ['convocatorias de fútbol Perú 2027', 'pruebas Copa Federación Lima', 'pruebas Liga 1 y Copa Perú', 'trabajo entrenador de fútbol Lima'],
    leagues: [
      {
        division: { es: 'Reserva Liga 1, Liga 2 y Liga 3 FPF', en: 'Liga 1 Reserve, Liga 2 & Liga 3 FPF' },
        window: { es: 'Diciembre – Febrero', en: 'December – February' },
        requirements: { es: 'DNI/CE, carta pase libre y evaluación médica', en: 'DNI/ID, release letter & medical clearance' },
      },
      {
        division: { es: 'Copa Federación (Menores) y Academias Oficiales en Lima y Provincias', en: 'Copa Federación Youth & Official Academies' },
        window: { es: 'Diciembre – Marzo / Julio', en: 'December – March / July' },
        requirements: { es: 'DNI original, autorización de apoderado y ropa deportiva neutra', en: 'Original ID, guardian consent & neutral kit' },
      },
    ],
    faqs: [
      {
        question: {
          es: '¿Hay convocatorias para entrenadores y preparadores físicos en Perú?',
          en: 'Are there openings for football coaches and fitness trainers in Peru?',
        },
        answer: {
          es: 'Sí, clubes de Copa Federación, academias formativas y equipos profesionales en Lima y provincias publican vacantes para DT (Licencia B/A), preparadores físicos, preparadores de arqueros y practicantes en /empleos.',
          en: 'Yes, Copa Federación clubs, academies, and professional teams in Lima and provinces post openings for licensed coaches, fitness trainers, and goalkeeper coaches in /empleos.',
        },
      },
    ],
    relatedArticleSlugs: [
      'pruebas-futbol-chile-peru-colombia-2027-captacion-sudamerica',
      'pruebas-futbol-femenino-chile-peru-colombia-sudamerica-2027',
    ],
  },
  {
    slug: 'colombia',
    isoRegion: 'CO',
    countryName: { es: 'Colombia', en: 'Colombia' },
    flagCode: 'CO',
    queryFilter: 'Colombia',
    matchTokens: ['colombia', 'bogotá', 'bogota', 'medellín', 'medellin', 'cali', 'barranquilla', 'dimayor', 'difutbol'],
    cities: ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Bucaramanga', 'Pereira', 'Manizales'],
    title: {
      es: 'Convocatorias y Veedurías de Fútbol en Colombia 2027',
      en: 'Football Trials (Veedurías) in Colombia 2027: Clubs & Sub-20',
    },
    description: {
      es: 'Veedurías y convocatorias de fútbol en Colombia 2027: Supercopa Juvenil FCF Sub-20, Torneo Primera C Difútbol, divisiones menores Dimayor y Liga Femenina.',
      en: '2027 football trials (veedurías) in Colombia across Supercopa Juvenil U20, Primera C Difútbol, Dimayor youth academies, and Women’s League.',
    },
    h1: {
      es: 'Veedurías y Convocatorias de Fútbol en Colombia (2027)',
      en: 'Football Trials (Veedurías) & Scouting in Colombia (2027)',
    },
    answerFirst: {
      es: 'Las veedurías y convocatorias de fútbol en Colombia para 2027 abren entre noviembre y febrero en Bogotá, Medellín, Cali y la Costa Caribe para divisiones menores Dimayor, Supercopa Juvenil Sub-20, Primera C Difútbol, ligas departamentales y Liga Femenina.',
      en: 'Football trials (veedurías) in Colombia for 2027 run from November to February in Bogotá, Medellín, Cali, and Barranquilla across Dimayor youth divisions, Supercopa Juvenil U20, Primera C Difútbol, and Women’s League.',
    },
    localTerms: ['veedurías de fútbol Colombia 2027', 'convocatorias Sub-20 FCF', 'pruebas Primera C Difútbol', 'veedurías Bogotá Medellín Cali'],
    leagues: [
      {
        division: { es: 'Divisiones Menores Dimayor y Supercopa Juvenil FCF (Sub-20 / Sub-17)', en: 'Dimayor Youth & FCF Supercopa Juvenil (U20 / U17)' },
        window: { es: 'Noviembre – Febrero', en: 'November – February' },
        requirements: { es: 'Documento de identidad, EPS vigente, paz y salvo COMET', en: 'ID document, active health coverage (EPS) & COMET release' },
      },
      {
        division: { es: 'Primera C Difútbol y Ligas Departamentales (Antioquia, Bogotá, Valle, Atlántico)', en: 'Primera C Difútbol & Departmental Leagues' },
        window: { es: 'Enero – Marzo', en: 'January – March' },
        requirements: { es: 'Paz y salvo de club anterior y ficha técnica con video', en: 'Release letter from prior club & video profile' },
      },
    ],
    faqs: [
      {
        question: {
          es: '¿Qué es el paz y salvo en COMET para fichar en Colombia?',
          en: 'What is COMET clearance when signing with a club in Colombia?',
        },
        answer: {
          es: 'Es la liberación formal en el sistema COMET de tu liga departamental o club anterior que acredita que eres jugador libre para ser inscrito sin trabas.',
          en: 'It is the official release inside the COMET registration system from your former club or departmental league confirming you are a free agent eligible for registration.',
        },
      },
    ],
    relatedArticleSlugs: [
      'pruebas-futbol-chile-peru-colombia-2027-captacion-sudamerica',
      'pruebas-futbol-femenino-chile-peru-colombia-sudamerica-2027',
    ],
  },
  {
    slug: 'uruguay',
    isoRegion: 'UY',
    countryName: { es: 'Uruguay', en: 'Uruguay' },
    flagCode: 'UY',
    queryFilter: 'Uruguay',
    matchTokens: ['uruguay', 'montevideo', 'maldonado', 'colonia', 'canelones', 'salto', 'auf'],
    cities: ['Montevideo', 'Canelones', 'Maldonado', 'Colonia del Sacramento', 'Salto', 'Paysandú'],
    title: {
      es: 'Pruebas de Fútbol en Uruguay 2027: AUF, Formativas y OFI',
      en: 'Football Trials in Uruguay 2027: AUF Academies & OFI Clubs',
    },
    description: {
      es: 'Aspirantados y pruebas de fútbol en Uruguay 2027: Formativas AUF (Sub-19 a Sub-14), Tercera División, Primera Amateur, OFI, Femenino y vacantes docentes/deportivas.',
      en: '2027 football trials (aspirantados) in Uruguay across AUF Youth divisions (U14–U19), Tercera División, Primera Amateur, OFI interior clubs, and staff roles.',
    },
    h1: {
      es: 'Aspirantados y Pruebas de Fútbol en Uruguay (2027)',
      en: 'Football Trials (Aspirantados) & Club Openings in Uruguay (2027)',
    },
    answerFirst: {
      es: 'En Uruguay, los llamados a aspirantes y pruebas de fútbol para 2027 se realizan entre noviembre y febrero en Montevideo y el interior (OFI), abarcando Formativas AUF (4ta a 7ma división), Tercera División, Segunda División Profesional, Primera División Amateur y Fútbol Femenino AUF.',
      en: 'In Uruguay, open player trials (aspirantados) for 2027 take place from November to February across Montevideo and OFI interior clubs, covering AUF Youth divisions, Tercera, Primera Amateur, and AUF Women’s football.',
    },
    localTerms: ['aspirantes fútbol Uruguay 2027', 'pruebas formativas AUF', 'jugadores libres Montevideo', 'convocatorias clubes OFI Uruguay'],
    leagues: [
      {
        division: { es: 'Formativas AUF (Sub-19, Sub-17, Sub-16, Sub-15, Sub-14) y Tercera', en: 'AUF Youth Divisions (U19–U14) & Reserve' },
        window: { es: 'Noviembre – Febrero / Julio', en: 'November – February / July' },
        requirements: { es: 'Cédula uruguaya o documento vigente, carné del deportista / aptitud física', en: 'Valid ID & official athlete medical fitness card' },
      },
      {
        division: { es: 'Primera División Amateur (ex C) y Clubes del Interior (OFI)', en: 'Primera División Amateur & OFI Interior Clubs' },
        window: { es: 'Enero – Abril', en: 'January – April' },
        requirements: { es: 'Pase libre / consentimiento COMET AUF-OFI y ficha digital', en: 'Free-agent clearance & digital profile' },
      },
    ],
    faqs: [
      {
        question: {
          es: '¿Qué documentación médica exigen los aspirantados de AUF en Uruguay?',
          en: 'What medical documents are required for AUF trials in Uruguay?',
        },
        answer: {
          es: 'Para entrenar y ser evaluado en clubes de AUF se solicita cédula de identidad vigente y carné de aptitud física deportiva o certificado médico habilitante al día.',
          en: 'AUF clubs require a valid identity card alongside a current sports medical fitness certificate (carné del deportista) before participating on the pitch.',
        },
      },
    ],
    relatedArticleSlugs: [
      'calendario-pruebas-futbol-afa-interior-requisitos-inscripcion',
      'pase-libre-documentos-libertad-de-accion',
    ],
  },
];

export function getGeoCountryBySlug(slug: string): GeoCountryHub | undefined {
  return GEO_COUNTRIES.find((c) => c.slug === slug.toLowerCase());
}
