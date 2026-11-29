/**
 * JUGADOR LIBRE — Módulo Geográfico Integral y Ultraliviano
 * 
 * Contiene todos los países de habla hispana, América y Europa futbolera, estructurados
 * por País → Provincia/Estado/Departamento → Ciudades y localidades individuales limpias.
 * Sin emojis, sobrio, 100% tipado y sin sobrecarga de memoria RAM (< 50 KB).
 */

export interface GeoState {
  code: string;
  name: string;
  cities: string[];
}

export interface GeoCountry {
  code: string;
  name: string;
  states: GeoState[];
}

export const GEO_DATA: GeoCountry[] = [
  {
    code: 'AR',
    name: 'Argentina',
    states: [
      {
        code: 'B',
        name: 'Buenos Aires',
        cities: [
          'La Plata',
          'Mar del Plata',
          'Bahía Blanca',
          'Avellaneda',
          'Lanús',
          'Quilmes',
          'Lomas de Zamora',
          'Banfield',
          'Temperley',
          'Adrogué',
          'Burzaco',
          'San Martín',
          'Morón',
          'Castelar',
          'Haedo',
          'Tres de Febrero',
          'Caseros',
          'San Justo',
          'Ramos Mejía',
          'González Catán',
          'Isidro Casanova',
          'La Matanza',
          'Vicente López',
          'Olivos',
          'Florida',
          'San Isidro',
          'Tigre',
          'San Fernando',
          'Pilar',
          'Escobar',
          'Moreno',
          'Merlo',
          'Ituzaingó',
          'Hurlingham',
          'San Miguel',
          'Malvinas Argentinas',
          'José C. Paz',
          'Ezeiza',
          'Tristán Suárez',
          'Esteban Echeverría',
          'Monte Grande',
          'Florencio Varela',
          'Berazategui',
          'Pergamino',
          'Junín',
          'San Nicolás de los Arroyos',
          'Zárate',
          'Campana',
          'Tandil',
          'Olavarría',
          'Necochea',
          'Azul',
          'Mercedes',
          'Chivilcoy',
          'Balcarce',
          'Chascomús',
          'Bragado',
          'Pehuajó',
          'Trenque Lauquen',
          'Tres Arroyos',
          'Punta Alta'
        ]
      },
      {
        code: 'C',
        name: 'Ciudad Autónoma de Buenos Aires (CABA)',
        cities: [
          'Agronomía',
          'Almagro',
          'Balvanera',
          'Barracas',
          'Belgrano',
          'Boedo',
          'Caballito',
          'Chacarita',
          'Colegiales',
          'Constitución',
          'Flores',
          'Bajo Flores',
          'Floresta',
          'La Boca',
          'La Paternal',
          'Liniers',
          'Mataderos',
          'Monte Castro',
          'Montserrat',
          'Nueva Pompeya',
          'Núñez',
          'Palermo',
          'Parque Avellaneda',
          'Parque Chacabuco',
          'Parque Chas',
          'Parque Patricios',
          'Puerto Madero',
          'Recoleta',
          'Retiro',
          'Saavedra',
          'San Cristóbal',
          'San Nicolás',
          'San Telmo',
          'Vélez Sársfield',
          'Versalles',
          'Villa Crespo',
          'Villa del Parque',
          'Villa Devoto',
          'Villa General Mitre',
          'Villa Lugano',
          'Villa Luro',
          'Villa Ortúzar',
          'Villa Real',
          'Villa Riachuelo',
          'Villa Santa Rita',
          'Villa Soldati',
          'Villa Urquiza'
        ]
      },
      {
        code: 'X',
        name: 'Córdoba',
        cities: [
          'Córdoba Capital',
          'Río Cuarto',
          'Villa María',
          'San Francisco',
          'Carlos Paz',
          'Alta Gracia',
          'Bell Ville',
          'Río Tercero',
          'Jesús María',
          'La Calera',
          'Villa Allende',
          'Marcos Juárez',
          'Cruz del Eje',
          'Deán Funes',
          'Laboulaye'
        ]
      },
      {
        code: 'S',
        name: 'Santa Fe',
        cities: [
          'Rosario',
          'Santa Fe Capital',
          'Rafaela',
          'Venado Tuerto',
          'Reconquista',
          'Santo Tomé',
          'Villa Gobernador Gálvez',
          'Esperanza',
          'Casilda',
          'Cañada de Gómez',
          'San Lorenzo',
          'Granadero Baigorria',
          'Pérez',
          'Arroyo Seco',
          'Sunchales'
        ]
      },
      {
        code: 'M',
        name: 'Mendoza',
        cities: [
          'Mendoza Capital',
          'Godoy Cruz',
          'Guaymallén',
          'Las Heras',
          'Maipú',
          'San Rafael',
          'Luján de Cuyo',
          'San Martín',
          'Rivadavia',
          'Tunuyán',
          'General Alvear',
          'Malargüe'
        ]
      },
      {
        code: 'T',
        name: 'Tucumán',
        cities: [
          'San Miguel de Tucumán',
          'Yerba Buena',
          'Concepción',
          'Tafí Viejo',
          'Banda del Río Salí',
          'Alderetes',
          'Aguilares',
          'Famaillá',
          'Monteros',
          'Lules'
        ]
      },
      {
        code: 'E',
        name: 'Entre Ríos',
        cities: [
          'Paraná',
          'Concordia',
          'Gualeguaychú',
          'Concepción del Uruguay',
          'Villaguay',
          'Chajarí',
          'Victoria',
          'Gualeguay',
          'La Paz',
          'Colón',
          'Crespo',
          'Diamante'
        ]
      },
      {
        code: 'A',
        name: 'Salta',
        cities: [
          'Salta Capital',
          'San Ramón de la Nueva Orán',
          'Tartagal',
          'General Güemes',
          'Rosario de la Frontera',
          'Metán',
          'Cafayate',
          'Pichanal',
          'Embarcación'
        ]
      },
      {
        code: 'W',
        name: 'Corrientes',
        cities: [
          'Corrientes Capital',
          'Goya',
          'Paso de los Libres',
          'Curuzú Cuatiá',
          'Mercedes',
          'Bella Vista',
          'Monte Caseros',
          'Santo Tomé',
          'Ituzaingó'
        ]
      },
      {
        code: 'J',
        name: 'San Juan',
        cities: [
          'San Juan Capital',
          'Rawson',
          'Rivadavia',
          'Chimbas',
          'Santa Lucía',
          'Pocito',
          'Caucete',
          'Jáchal'
        ]
      },
      {
        code: 'G',
        name: 'Santiago del Estero',
        cities: [
          'Santiago del Estero Capital',
          'La Banda',
          'Termas de Río Hondo',
          'Frías',
          'Añatuya',
          'Fernández',
          'Quimilí'
        ]
      },
      {
        code: 'H',
        name: 'Chaco',
        cities: [
          'Resistencia',
          'Presidencia Roque Sáenz Peña',
          'Barranqueras',
          'Fontana',
          'Villa Ángela',
          'Castelli',
          'Charata',
          'General San Martín'
        ]
      },
      {
        code: 'N',
        name: 'Misiones',
        cities: [
          'Posadas',
          'Oberá',
          'Eldorado',
          'Puerto Iguazú',
          'Apóstoles',
          'Leandro N. Alem',
          'San Vicente',
          'Montecarlo'
        ]
      },
      {
        code: 'Q',
        name: 'Neuquén',
        cities: [
          'Neuquén Capital',
          'Cutral Có',
          'Plaza Huincul',
          'Zapala',
          'San Martín de los Andes',
          'Centenario',
          'Plottier',
          'Chos Malal'
        ]
      },
      {
        code: 'R',
        name: 'Río Negro',
        cities: [
          'San Carlos de Bariloche',
          'General Roca',
          'Cipolletti',
          'Viedma',
          'Villa Regina',
          'Cinco Saltos',
          'Catriel',
          'Allen'
        ]
      },
      {
        code: 'U',
        name: 'Chubut',
        cities: [
          'Comodoro Rivadavia',
          'Trelew',
          'Puerto Madryn',
          'Esquel',
          'Rawson',
          'Sarmiento',
          'Gaiman'
        ]
      },
      {
        code: 'Y',
        name: 'Jujuy',
        cities: [
          'San Salvador de Jujuy',
          'Palpalá',
          'San Pedro de Jujuy',
          'Libertador General San Martín',
          'Perico',
          'La Quiaca',
          'Humahuaca'
        ]
      },
      {
        code: 'D',
        name: 'San Luis',
        cities: [
          'San Luis Capital',
          'Villa Mercedes',
          'Merlo',
          'La Punta',
          'Juana Koslay',
          'Justo Daract'
        ]
      },
      {
        code: 'K',
        name: 'Catamarca',
        cities: [
          'San Fernando del Valle de Catamarca',
          'Valle Viejo',
          'Andalgalá',
          'Belén',
          'Santa María',
          'Tinogasta',
          'Recreo'
        ]
      },
      {
        code: 'F',
        name: 'La Rioja',
        cities: [
          'La Rioja Capital',
          'Chilecito',
          'Aimogasta',
          'Chamical',
          'Chepes',
          'Villa Unión'
        ]
      },
      {
        code: 'P',
        name: 'Formosa',
        cities: [
          'Formosa Capital',
          'Clorinda',
          'Pirané',
          'El Colorado',
          'Las Lomitas',
          'Ibarreta'
        ]
      },
      {
        code: 'L',
        name: 'La Pampa',
        cities: [
          'Santa Rosa',
          'General Pico',
          'General Acha',
          'Eduardo Castex',
          'Toay',
          'Realicó',
          '25 de Mayo'
        ]
      },
      {
        code: 'Z',
        name: 'Santa Cruz',
        cities: [
          'Río Gallegos',
          'Caleta Olivia',
          'Pico Truncado',
          'Las Heras',
          'El Calafate',
          'Puerto Deseado',
          'San Julián'
        ]
      },
      {
        code: 'V',
        name: 'Tierra del Fuego',
        cities: [
          'Ushuaia',
          'Río Grande',
          'Tolhuin'
        ]
      }
    ]
  },
  {
    code: 'UY',
    name: 'Uruguay',
    states: [
      {
        code: 'UY-MO',
        name: 'Montevideo',
        cities: ['Montevideo', 'Pocitos', 'Carrasco', 'Cerro', 'La Blanqueada', 'Maroñas', 'Prado', 'Colón']
      },
      {
        code: 'UY-CA',
        name: 'Canelones',
        cities: ['Ciudad de la Costa', 'Las Piedras', 'Pando', 'Canelones', 'Paso Carrasco', 'Santa Lucía']
      },
      {
        code: 'UY-MA',
        name: 'Maldonado',
        cities: ['Maldonado', 'Punta del Este', 'San Carlos', 'Pan de Azúcar', 'Piriápolis']
      },
      {
        code: 'UY-PA',
        name: 'Paysandú',
        cities: ['Paysandú', 'Guichón', 'Quebracho']
      },
      {
        code: 'UY-SA',
        name: 'Salto',
        cities: ['Salto', 'Constitución', 'Belén']
      },
      {
        code: 'UY-CO',
        name: 'Colonia',
        cities: ['Colonia del Sacramento', 'Carmelo', 'Nueva Helvecia', 'Rosario', 'Juan Lacaze']
      },
      {
        code: 'UY-OTHER',
        name: 'Otros Departamentos',
        cities: ['Rivera', 'Tacuarembó', 'Mercedes', 'Minas', 'San José de Mayo', 'Durazno', 'Treinta y Tres', 'Rocha', 'Fray Bentos', 'Florida', 'Trinidad']
      }
    ]
  },
  {
    code: 'BR',
    name: 'Brasil',
    states: [
      {
        code: 'BR-SP',
        name: 'São Paulo',
        cities: ['São Paulo', 'Campinas', 'Santos', 'Ribeirão Preto', 'São José dos Campos', 'Sorocaba', 'Osasco', 'Santo André', 'São Bernardo do Campo']
      },
      {
        code: 'BR-RJ',
        name: 'Rio de Janeiro',
        cities: ['Rio de Janeiro', 'Niterói', 'Duque de Caxias', 'Nova Iguaçu', 'São Gonçalo', 'Volta Redonda', 'Campos dos Goytacazes']
      },
      {
        code: 'BR-MG',
        name: 'Minas Gerais',
        cities: ['Belo Horizonte', 'Uberlândia', 'Contagem', 'Juiz de Fora', 'Betim', 'Montes Claros']
      },
      {
        code: 'BR-RS',
        name: 'Rio Grande do Sul',
        cities: ['Porto Alegre', 'Caxias do Sul', 'Canoas', 'Pelotas', 'Santa Maria', 'Novo Hamburgo']
      },
      {
        code: 'BR-PR',
        name: 'Paraná',
        cities: ['Curitiba', 'Londrina', 'Maringá', 'Ponta Grossa', 'Cascavel', 'Foz do Iguaçu']
      },
      {
        code: 'BR-SC',
        name: 'Santa Catarina',
        cities: ['Florianópolis', 'Joinville', 'Blumenau', 'Criciúma', 'Chapecó', 'Itajaí']
      },
      {
        code: 'BR-BA',
        name: 'Bahia',
        cities: ['Salvador', 'Feira de Santana', 'Vitória da Conquista', 'Camaçari', 'Juazeiro']
      },
      {
        code: 'BR-OTHER',
        name: 'Otros Estados',
        cities: ['Brasília (DF)', 'Goiânia (GO)', 'Fortaleza (CE)', 'Recife (PE)', 'Manaus (AM)', 'Belém (PA)', 'Cuiabá (MT)', 'Campo Grande (MS)', 'Natal (RN)', 'Maceió (AL)']
      }
    ]
  },
  {
    code: 'CL',
    name: 'Chile',
    states: [
      {
        code: 'CL-RM',
        name: 'Región Metropolitana de Santiago',
        cities: ['Santiago', 'Puente Alto', 'Maipú', 'La Florida', 'Las Condes', 'San Bernardo', 'Providencia', 'Ñuñoa']
      },
      {
        code: 'CL-VS',
        name: 'Valparaíso',
        cities: ['Valparaíso', 'Viña del Mar', 'Quilpué', 'Villa Alemana', 'Quillota', 'San Antonio']
      },
      {
        code: 'CL-BI',
        name: 'Biobío',
        cities: ['Concepción', 'Talcahuano', 'Los Ángeles', 'San Pedro de la Paz', 'Coronel', 'Chiguayante']
      },
      {
        code: 'CL-OTHER',
        name: 'Otras Regiones',
        cities: ['Antofagasta', 'La Serena', 'Coquimbo', 'Temuco', 'Rancagua', 'Talca', 'Arica', 'Iquique', 'Puerto Montt', 'Chillán', 'Punta Arenas']
      }
    ]
  },
  {
    code: 'CO',
    name: 'Colombia',
    states: [
      {
        code: 'CO-DC',
        name: 'Bogotá D.C.',
        cities: ['Bogotá', 'Suba', 'Kennedy', 'Engativá', 'Bosa', 'Usaquén', 'Fontibón']
      },
      {
        code: 'CO-ANT',
        name: 'Antioquia',
        cities: ['Medellín', 'Bello', 'Itagüí', 'Envigado', 'Rionegro', 'Apartadó']
      },
      {
        code: 'CO-VAC',
        name: 'Valle del Cauca',
        cities: ['Cali', 'Palmira', 'Buenaventura', 'Tuluá', 'Cartago', 'Buga']
      },
      {
        code: 'CO-ATL',
        name: 'Atlántico',
        cities: ['Barranquilla', 'Soledad', 'Malambo', 'Sabanalarga']
      },
      {
        code: 'CO-SAN',
        name: 'Santander',
        cities: ['Bucaramanga', 'Floridablanca', 'Girón', 'Piedecuesta', 'Barrancabermeja']
      },
      {
        code: 'CO-OTHER',
        name: 'Otros Departamentos',
        cities: ['Cartagena', 'Pereira', 'Manizales', 'Cúcuta', 'Ibagué', 'Santa Marta', 'Villavicencio', 'Pasto', 'Armenia', 'Monteria', 'Neiva', 'Valledupar']
      }
    ]
  },
  {
    code: 'MX',
    name: 'México',
    states: [
      {
        code: 'MX-CDMX',
        name: 'Ciudad de México (CDMX)',
        cities: ['Coyoacán', 'Tlalpan', 'Iztapalapa', 'Cuauhtémoc', 'Gustavo A. Madero', 'Álvaro Obregón', 'Benito Juárez', 'Miguel Hidalgo']
      },
      {
        code: 'MX-JAL',
        name: 'Jalisco',
        cities: ['Guadalajara', 'Zapopan', 'Tlaquepaque', 'Tonalá', 'Tlajomulco de Zúñiga', 'Puerto Vallarta']
      },
      {
        code: 'MX-NL',
        name: 'Nuevo León',
        cities: ['Monterrey', 'San Nicolás de los Garza', 'Guadalupe', 'Apodaca', 'San Pedro Garza García', 'General Escobedo', 'Santa Catarina']
      },
      {
        code: 'MX-MEX',
        name: 'Estado de México',
        cities: ['Ecatepec', 'Nezahualcóyotl', 'Toluca', 'Naucalpan', 'Tlalnepantla', 'Chimalhuacán', 'Cuautitlán Izcalli']
      },
      {
        code: 'MX-PUE',
        name: 'Puebla',
        cities: ['Puebla', 'Tehuacán', 'San Andrés Cholula', 'San Pedro Cholula', 'Atlixco']
      },
      {
        code: 'MX-OTHER',
        name: 'Otros Estados',
        cities: ['Tijuana', 'León', 'Querétaro', 'Juárez', 'Mérida', 'San Luis Potosí', 'Aguascalientes', 'Hermosillo', 'Torreón', 'Morelia', 'Culiacán', 'Veracruz', 'Cancún', 'Pachuca', 'Mazatlán']
      }
    ]
  },
  {
    code: 'PY',
    name: 'Paraguay',
    states: [
      {
        code: 'PY-ASU',
        name: 'Asunción',
        cities: ['Asunción', 'Sajonia', 'Zeballos Cué', 'Trinidad', 'Villa Morra', 'Recoleta']
      },
      {
        code: 'PY-11',
        name: 'Central',
        cities: ['Luque', 'San Lorenzo', 'Capiatá', 'Lambaré', 'Fernando de la Mora', 'Limpio', 'Ñemby', 'Itauguá', 'Mariano Roque Alonso', 'Villa Elisa']
      },
      {
        code: 'PY-10',
        name: 'Alto Paraná',
        cities: ['Ciudad del Este', 'Hernandarias', 'Presidente Franco', 'Minga Guazú']
      },
      {
        code: 'PY-OTHER',
        name: 'Otros Departamentos',
        cities: ['Encarnación', 'Pedro Juan Caballero', 'Coronel Oviedo', 'Concepción', 'Villarrica', 'Caaguazú', 'Pilar']
      }
    ]
  },
  {
    code: 'ES',
    name: 'España',
    states: [
      {
        code: 'ES-MD',
        name: 'Comunidad de Madrid',
        cities: ['Madrid', 'Móstoles', 'Alcalá de Henares', 'Fuenlabrada', 'Leganés', 'Getafe', 'Alcorcón', 'Torrejón de Ardoz', 'Parla', 'Alcobendas', 'Las Rozas']
      },
      {
        code: 'ES-CT',
        name: 'Cataluña',
        cities: ['Barcelona', 'L\'Hospitalet de Llobregat', 'Badalona', 'Terrassa', 'Sabadell', 'Tarragona', 'Lleida', 'Girona', 'Mataró', 'Santa Coloma de Gramenet', 'Sant Cugat']
      },
      {
        code: 'ES-AN',
        name: 'Andalucía',
        cities: ['Sevilla', 'Málaga', 'Córdoba', 'Granada', 'Jerez de la Frontera', 'Almería', 'Huelva', 'Marbella', 'Cádiz', 'Jaén', 'Dos Hermanas']
      },
      {
        code: 'ES-VC',
        name: 'Comunidad Valenciana',
        cities: ['Valencia', 'Alicante', 'Elche', 'Castellón de la Plana', 'Torrevieja', 'Gandía', 'Villarreal']
      },
      {
        code: 'ES-PV',
        name: 'País Vasco',
        cities: ['Bilbao', 'Vitoria-Gasteiz', 'San Sebastián', 'Barakaldo', 'Getxo', 'Irún']
      },
      {
        code: 'ES-GA',
        name: 'Galicia',
        cities: ['Vigo', 'A Coruña', 'Ourense', 'Lugo', 'Santiago de Compostela', 'Pontevedra', 'Ferrol']
      },
      {
        code: 'ES-OTHER',
        name: 'Otras Comunidades',
        cities: ['Zaragoza', 'Murcia', 'Palma de Mallorca', 'Las Palmas de Gran Canaria', 'Santa Cruz de Tenerife', 'Valladolid', 'Pamplona', 'Santander', 'Gijón', 'Oviedo', 'Logroño']
      }
    ]
  },
  {
    code: 'IT',
    name: 'Italia',
    states: [
      {
        code: 'IT-LOM',
        name: 'Lombardia',
        cities: ['Milano', 'Brescia', 'Monza', 'Bergamo', 'Como', 'Varese', 'Pavia', 'Cremona']
      },
      {
        code: 'IT-LAZ',
        name: 'Lazio',
        cities: ['Roma', 'Latina', 'Frosinone', 'Viterbo', 'Rieti']
      },
      {
        code: 'IT-CAM',
        name: 'Campania',
        cities: ['Napoli', 'Salerno', 'Giugliano in Campania', 'Caserta', 'Torre del Greco', 'Benevento']
      },
      {
        code: 'IT-PIE',
        name: 'Piemonte',
        cities: ['Torino', 'Novara', 'Alessandria', 'Asti', 'Cuneo']
      },
      {
        code: 'IT-VEN',
        name: 'Veneto',
        cities: ['Venezia', 'Verona', 'Padova', 'Vicenza', 'Treviso']
      },
      {
        code: 'IT-EMI',
        name: 'Emilia-Romagna',
        cities: ['Bologna', 'Parma', 'Modena', 'Reggio Emilia', 'Ravenna', 'Rimini', 'Ferrara']
      },
      {
        code: 'IT-OTHER',
        name: 'Otras Regiones',
        cities: ['Firenze', 'Genova', 'Palermo', 'Bari', 'Catania', 'Cagliari', 'Trieste', 'Perugia', 'Ancona', 'Lecce', 'Pescara']
      }
    ]
  },
  {
    code: 'DE',
    name: 'Alemania',
    states: [
      {
        code: 'DE-ALL',
        name: 'Alemania',
        cities: ['Berlín', 'Múnich', 'Fráncfort', 'Dortmund', 'Hamburgo', 'Colonia', 'Stuttgart', 'Düsseldorf', 'Leipzig', 'Gelsenkirchen', 'Bremen', 'Hannover', 'Mönchengladbach']
      }
    ]
  },
  {
    code: 'FR',
    name: 'Francia',
    states: [
      {
        code: 'FR-ALL',
        name: 'Francia',
        cities: ['París', 'Marsella', 'Lyon', 'Lille', 'Niza', 'Toulouse', 'Burdeos', 'Nantes', 'Estrasburgo', 'Montpellier', 'Rennes', 'Mónaco']
      }
    ]
  },
  {
    code: 'PT',
    name: 'Portugal',
    states: [
      {
        code: 'PT-ALL',
        name: 'Portugal',
        cities: ['Lisboa', 'Porto', 'Braga', 'Coimbra', 'Funchal (Madeira)', 'Faro', 'Setúbal', 'Guimarães', 'Aveiro']
      }
    ]
  },
  {
    code: 'GB',
    name: 'Reino Unido',
    states: [
      {
        code: 'GB-ALL',
        name: 'Reino Unido',
        cities: ['Londres', 'Mánchester', 'Liverpool', 'Birmingham', 'Leeds', 'Newcastle', 'Glasgow', 'Edimburgo', 'Sheffield', 'Bristol', 'Southampton']
      }
    ]
  },
  {
    code: 'US',
    name: 'Estados Unidos',
    states: [
      {
        code: 'US-FL',
        name: 'Florida',
        cities: ['Miami', 'Orlando', 'Tampa', 'Fort Lauderdale', 'Jacksonville', 'St. Petersburg']
      },
      {
        code: 'US-CA',
        name: 'California',
        cities: ['Los Ángeles', 'San Francisco', 'San Diego', 'San José', 'Sacramento', 'Oakland']
      },
      {
        code: 'US-TX',
        name: 'Texas',
        cities: ['Houston', 'Dallas', 'Austin', 'San Antonio', 'Fort Worth', 'El Paso']
      },
      {
        code: 'US-NY',
        name: 'New York',
        cities: ['New York City', 'Buffalo', 'Rochester', 'Yonkers', 'Syracuse']
      },
      {
        code: 'US-OTHER',
        name: 'Otros Estados',
        cities: ['Chicago (IL)', 'Atlanta (GA)', 'Seattle (WA)', 'Denver (CO)', 'Philadelphia (PA)', 'Boston (MA)', 'Phoenix (AZ)', 'Charlotte (NC)', 'Portland (OR)', 'Nashville (TN)']
      }
    ]
  },
  {
    code: 'PE',
    name: 'Perú',
    states: [
      {
        code: 'PE-LIM',
        name: 'Lima y Callao',
        cities: ['Lima', 'Callao', 'San Juan de Lurigancho', 'San Martín de Porres', 'Ate', 'Comas', 'Villa El Salvador', 'Surco', 'Miraflores', 'La Victoria']
      },
      {
        code: 'PE-OTHER',
        name: 'Otros Departamentos',
        cities: ['Arequipa', 'Trujillo', 'Chiclayo', 'Piura', 'Cusco', 'Huancayo', 'Iquitos', 'Pucallpa', 'Tacna', 'Chimbote', 'Juliaca']
      }
    ]
  },
  {
    code: 'EC',
    name: 'Ecuador',
    states: [
      {
        code: 'EC-PIC',
        name: 'Pichincha',
        cities: ['Quito', 'Sangolquí', 'Cayambe', 'Machachi']
      },
      {
        code: 'EC-GUA',
        name: 'Guayas',
        cities: ['Guayaquil', 'Durán', 'Samborondón', 'Milagro', 'Daule']
      },
      {
        code: 'EC-OTHER',
        name: 'Otras Provincias',
        cities: ['Cuenca', 'Manta', 'Portoviejo', 'Ambato', 'Machala', 'Santo Domingo', 'Loja', 'Riobamba', 'Esmeraldas', 'Ibarra']
      }
    ]
  },
  {
    code: 'BO',
    name: 'Bolivia',
    states: [
      {
        code: 'BO-LP',
        name: 'La Paz',
        cities: ['La Paz', 'El Alto', 'Viacha', 'Achocalla']
      },
      {
        code: 'BO-SC',
        name: 'Santa Cruz',
        cities: ['Santa Cruz de la Sierra', 'Montero', 'Warnes', 'La Guardia']
      },
      {
        code: 'BO-CB',
        name: 'Cochabamba',
        cities: ['Cochabamba', 'Quillacollo', 'Sacaba', 'Tiquipaya']
      },
      {
        code: 'BO-OTHER',
        name: 'Otros Departamentos',
        cities: ['Oruro', 'Potosí', 'Tarija', 'Sucre', 'Trinidad', 'Cobija']
      }
    ]
  },
  {
    code: 'VE',
    name: 'Venezuela',
    states: [
      {
        code: 'VE-CCS',
        name: 'Caracas y Miranda',
        cities: ['Caracas', 'Petare', 'Chacao', 'Baruta', 'Guarenas', 'Los Teques']
      },
      {
        code: 'VE-OTHER',
        name: 'Otros Estados',
        cities: ['Maracaibo', 'Valencia', 'Barquisimeto', 'Ciudad Guayana', 'Maracay', 'San Cristóbal', 'Barcelona', 'Maturín', 'Puerto La Cruz', 'Mérida']
      }
    ]
  },
  {
    code: 'CR',
    name: 'Costa Rica',
    states: [
      {
        code: 'CR-ALL',
        name: 'Costa Rica',
        cities: ['San José', 'Alajuela', 'Heredia', 'Cartago', 'Pérez Zeledón', 'Puntarenas', 'Limón', 'Liberia']
      }
    ]
  },
  {
    code: 'PA',
    name: 'Panamá',
    states: [
      {
        code: 'PA-ALL',
        name: 'Panamá',
        cities: ['Ciudad de Panamá', 'San Miguelito', 'Colón', 'David', 'La Chorrera', 'Arraiján']
      }
    ]
  },
  {
    code: 'HN',
    name: 'Honduras',
    states: [
      {
        code: 'HN-ALL',
        name: 'Honduras',
        cities: ['Tegucigalpa', 'San Pedro Sula', 'Choloma', 'La Ceiba', 'El Progreso']
      }
    ]
  },
  {
    code: 'GT',
    name: 'Guatemala',
    states: [
      {
        code: 'GT-ALL',
        name: 'Guatemala',
        cities: ['Ciudad de Guatemala', 'Mixco', 'Villa Nueva', 'Quetzaltenango', 'Escuintla']
      }
    ]
  },
  {
    code: 'SV',
    name: 'El Salvador',
    states: [
      {
        code: 'SV-ALL',
        name: 'El Salvador',
        cities: ['San Salvador', 'Soyapango', 'Santa Ana', 'San Miguel', 'Santa Tecla']
      }
    ]
  },
  {
    code: 'OTHER',
    name: 'Otro País',
    states: [
      {
        code: 'OTHER-ALL',
        name: 'Internacional / Otras Localidades',
        cities: ['Ciudad / Sede a especificar en la descripción']
      }
    ]
  }
];

export function getGeoCountries(): { code: string; name: string }[] {
  return GEO_DATA.map((c) => ({
    code: c.code,
    name: c.name,
  }));
}

export function getGeoStates(countryName: string): GeoState[] {
  const country = GEO_DATA.find(
    (c) => c.name.toLowerCase() === countryName.toLowerCase() || c.code.toLowerCase() === countryName.toLowerCase()
  );
  if (!country) return [];
  const list = [...country.states];
  if (!list.some(s => s.name.toLowerCase().includes('otra') || s.name.toLowerCase().includes('otro'))) {
    list.push({
      code: 'OTHER_STATE',
      name: 'Otra Provincia / Estado',
      cities: ['Otra Localidad / A especificar']
    });
  }
  return list;
}

export function getGeoCities(countryName: string, stateName: string): string[] {
  const states = getGeoStates(countryName);
  const state = states.find(
    (s) => s.name.toLowerCase() === stateName.toLowerCase() || s.code.toLowerCase() === stateName.toLowerCase()
  );
  if (!state) return [];
  const cities = [...state.cities];
  if (!cities.some(c => c.toLowerCase().includes('otra') || c.toLowerCase().includes('especificar'))) {
    cities.push('Otra Localidad / A especificar');
  }
  return cities;
}
