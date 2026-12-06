/* Andes Perdidos · simulación independiente del render y de la interfaz. */
(function (host) {
  'use strict';
  const SAVE_KEY = 'andes-perdidos.expedicion.v1';
  const TITLES = ['El diario de la abuela', 'El páramo', 'La laguna sagrada', 'La cueva del Guardián'];
  const Regions = typeof module !== 'undefined' && module.exports ? require('./region-mechanics.js') : host.AndesRegions;
  const MEMORIES = [
    [
      'm1',
      'La hebra roja',
      'Mi abuela teñía la lana hasta que tomaba el color del último sol. En el borde de mi ruana escondió una hebra suya. Todavía la encuentro al tacto.'
    ],
    [
      'm2',
      'Los nombres del agua',
      'Un niño dibuja el arroyo con un dedo. Su madre le enseña los nombres de cada recodo. Cuando crezca y el curso cambie, esos nombres lo llevarán a casa.'
    ],
    [
      'm3',
      'La vasija reparada',
      'Dos hermanas juntan los pedazos de una vasija. Una guarda agua y la otra recuerda las manos que la hicieron. En la orilla, Itzel reconoce su propia letra.'
    ],
    [
      'm4',
      'Un lugar en la balsa',
      'Alguien deja un sitio libre en la balsa para quien falte. La voz de Itzel atraviesa el agua. «Aruna, si oyes esto, sigue escuchando».'
    ],
    [
      'm5',
      'La última página',
      'La tinta deja un surco aun después de borrarse. Bajo la luz aparecen palabras pequeñas. «Entré por decisión propia. Ninguna montaña me retuvo».'
    ],
    [
      'm6',
      'El regreso',
      'Una mujer dobla un mapa que ya conoce de memoria. Alguien ha mantenido encendida la lámpara del otro lado. Por fin reconoce la voz de su nieta.'
    ]
  ];
  const CREATURES = [
    [
      'moth',
      'Polilla del alba',
      'Tiene un hilo rojo entre las alas, del mismo color que la ruana de Itzel. Cada llave devuelve una nota a su canto.',
      'Sigue su vuelo dorado. Sus alas cambian de color junto a un secreto o una criatura.'
    ],
    [
      'madremonte',
      'Madremonte',
      'En relatos del folclor colombiano, cuida el monte y las aguas. Sus apariencias y sus historias varían de región en región.',
      'Mírala de frente, escóndete entre los frailejones o detenla con un destello.'
    ],
    [
      'mohan',
      'El Mohán',
      'En la tradición oral de varias regiones colombianas, el Mohán está vinculado a los ríos, la pesca y las profundidades.',
      'Salta a una piedra sin ondas antes de que el agua cubra la tuya.'
    ],
    [
      'patasola',
      'La Patasola',
      'Figura de una sola pierna que habita montes y caminos en distintas tradiciones orales colombianas.',
      'Enciende la linterna y sigue la voz junto a la que brilla la polilla.'
    ],
    [
      'guardian',
      'Guardián de la Montaña',
      'Itzel dibujó un coloso de raíces y piedra. Este guardián pertenece a la historia de Aruna.',
      'Esquiva las ondas y toca la luz dorada en cada una de las tres rondas.'
    ]
  ];
  const RELICS = [
    ['Tierra', 'Llave de Tierra', 'Una raíz en espiral forma el ojo de esta llave.', 'Abre la puerta que baja a la laguna.'],
    ['Agua', 'Llave de Agua', 'Su metal conserva el timbre de las campanas de la orilla.', 'Abre el paso a la cueva.'],
    ['Memoria', 'Llave de Memoria', 'El Guardián confió a Aruna las voces de la montaña.', 'Abre la cámara del Eco.']
  ];
  const FIGURES = [
    ['gold1', 'El colibrí del páramo', 'Un ala de oro asoma entre las fibras de un nido abandonado.'],
    ['gold2', 'El pez de la ribera', 'La corriente pulió las escamas. Itzel copió su contorno a la orilla.'],
    ['gold3', 'La rana de la cueva', 'Un minero dejó esta rana junto al último hilo de agua de la galería.']
  ];
  const ATTACKS = {
    moth: 'Vuela unos pasos por delante de Aruna.',
    madremonte: 'Sale de la niebla y se acerca cuando le das la espalda.',
    mohan: 'Unas ondas delatan la piedra que va a hundir.',
    patasola: 'Dos voces cantan. La falsa invierte tus pasos.',
    guardian: 'Golpea el suelo. Tras la primera ronda caen rocas y en la última arde la piedra.'
  };
  const ARENA_LIGHTS = [
    { x: -9, z: -76 }, { x: 10, z: -84 }, { x: -7, z: -91 }
  ];
  const LORE = [
    [
      'El cuaderno de Itzel',
      'Esta laguna guarda un relato de origen muisca. De Iguaque emerge Bachué con un niño. El camino que dibuja Itzel mezcla esa memoria con un pacto imaginado.'
    ],
    [
      'Bajo las primeras estrellas',
      'En relatos muiscas, Chiminigagua se vincula con el origen de la luz. Las constelaciones de este cuaderno son dibujos que Itzel inventó para orientarse.'
    ],
    [
      'Voces junto al río',
      'Pescadores de distintos ríos cuentan historias del Mohán. Esta vez su señal es un círculo que crece sobre el agua. La Patasola suele habitar el monte.'
    ],
    [
      'La raíz del Eco',
      'El Eco guarda las voces de un pueblo, sus oficios y el nombre de una quebrada. El oro refleja la luz y cada persona conserva un pedazo de la historia.'
    ]
  ];
  const VISIONS = {
    tierra: [
      'La llave de Tierra',
      'Bachué abre un terrón para mostrarle a Aruna una raíz viva. «Tu abuela sabía mirar así». La polilla roza la llave de Tierra. Recobra su luz y tararea dos notas que Aruna conoce desde niña. Desde el sendero llegan pisadas.'
    ],
    agua: [
      'La llave de Agua',
      'Bachué dibuja a Itzel en el agua. «Cuando llegó, me preguntó qué podía llevarse. Después aprendió a preguntar qué podía cuidar». La polilla se posa en el retrato hasta que el agua lo borra. La llave de Agua le devuelve otras dos notas de la canción.'
    ],
    memoria: [
      'La llave de Memoria',
      'La llave de Memoria devuelve a la polilla su último destello. Se posa en la mano de Aruna. Al fin suena entera la canción de cuna. En el aire, la luz dibuja el perfil de Itzel. «Mandé una parte de mí a buscarte, mi niña». Aruna reconoce el hilo rojo en sus alas.'
    ],
    umbral: [
      '¿Quién custodiará el Eco?',
      'Bachué se sienta junto a Aruna, como hacía Itzel cuando había una decisión difícil. «Mañana alguien querrá oír la voz de su madre. ¿Dónde habrá de buscarla?». Le entrega el Eco y aguarda su respuesta.'
    ]
  };
  function entity(id, type, label, x, z) {
    return { id, type, label, x, z, done: false, hidden: false, revealed: false };
  }
  const raw = [
    [
      ['first', 'note', 'El diario de Itzel', 0, 2.5],
      ['fire0', 'camp', 'Fogata del campamento', -4, -3],
      ['practice', 'crystal', 'Piedra de la polilla', 4, -8],
      ['mothRun', 'perch', 'Polilla entre las carpas', -6, -11],
      ['dawn', 'star', 'Estela del alba', -3, -14],
      ['exit0', 'gate', 'El sendero de la niebla', 0, -22]
    ],
    [
      ['trail', 'note', 'Croquis del páramo', 0, -3],
      ['fire1', 'camp', 'Refugio del frailejón', -9, -18],
      ['seed', 'star', 'Observatorio del sur', 17, -16],
      ['m1', 'memory', 'La hebra roja', 26, -28],
      ['herb1', 'herb', 'Hoja de coca-miel', -4, -29],
      ['spiral', 'star', 'Observatorio del oeste', -22, -43],
      ['gold1', 'offering', 'Ofrenda de oro', -28, -31],
      ['field1', 'note', 'Margen del herbario', -13, -61],
      ['log', 'log', 'Tronco del barranco', 0, -50],
      ['cover1', 'cover', 'Frailejones del abrigo', -7, -39],
      ['cover2', 'cover', 'Frailejones del filo', 6, -83],
      ['wing', 'star', 'Observatorio del filo', 20, -65],
      ['m2', 'memory', 'Los nombres del agua', -25, -72],
      ['fire1b', 'camp', 'Abrigo de las piedras', 4, -73],
      ['stars', 'altar', 'Círculo de las estrellas', 0, -84],
      ['exit1', 'gate', 'Descenso a la laguna', 0, -94]
    ],
    [
      ['shore', 'note', 'Cuaderno de ribera', 0, -3],
      ['fire2', 'camp', 'Fogata del embarcadero', -7, -12],
      ['m3', 'memory', 'La vasija reparada', -27, -20],
      ['west', 'sluice', 'Rueda de la orilla', -1.7, -17],
      ...Regions.stones.map((p) => [p.id, 'stone', 'Piedra del salto ' + p.id.slice(-1), p.x, p.z]),
      ['east', 'sluice', 'Rueda de la isla', 1.2, -34],
      ['herb2', 'heart', 'Corazón de agua', 9, -20],
      ['raft', 'raft', 'Balsa de juncos', 0, Regions.raftSouth],
      ['dockN', 'dock', 'Amarre de la ribera', 0, -59.5],
      ['dockS', 'dock', 'Amarre de la isla', -1.25, -34.5],
      ['gold2', 'offering', 'Ofrenda de ribera', 26, -67],
      ['voiceTrue', 'voice', 'Voz junto a los juncos', -8, -64],
      ['voiceFalse', 'voice', 'Voz de la espuma', 8, -64],
      ['reeds', 'chime', 'La canción de los juncos', 0, -76],
      ['m4', 'memory', 'Un lugar en la balsa', -25, -80],
      ['fire2b', 'camp', 'Refugio del manantial', -6, -71],
      ['bell0', 'bell', 'Campana grave', -3.9, -81],
      ['bell1', 'bell', 'Campana media', 0, -83],
      ['bell2', 'bell', 'Campana aguda', 3.9, -81],
      ['exit2', 'gate', 'Paso de la cueva', 0, -94]
    ],
    [
      ['doorway', 'note', 'La libreta de las raíces', 0, -3],
      ['fire3', 'camp', 'Fuego de los mineros', -7, -10],
      ['m5', 'memory', 'La última página', 25, -15],
      ['blockW', 'block', 'Bloque de poniente', -16, -23],
      ['plateW', 'plate', 'Placa de poniente', -7, -23],
      ['blockE', 'block', 'Bloque de levante', 16, -35],
      ['plateE', 'plate', 'Placa de levante', 7, -35],
      ['moonShard', 'shard', 'Fragmento de Bachué', -7, -23],
      ['riverShard', 'shard', 'Fragmento del Mohán', 11, -38],
      ['mirror', 'mirror', 'Espejo de cuarzo', 4, -54],
      ['sunShard', 'shard', 'Fragmento de Chiminigagua', 11, -55],
      ['seal', 'gate', 'Puerta de las dos raíces', 0, -42],
      ['trap', 'crystal', 'Umbral de las piedras cantoras', -3, -45],
      ...Regions.crystals.map((p) => [p.id, 'crystalStep', 'Cristal cantor ' + p.id.slice(-1), p.x, p.z]),
      ['m6', 'memory', 'El regreso', -25, -57],
      ['relief', 'note', 'Inscripción de las tres voces', 16, -57],
      ['herb3', 'herb', 'Hoja de coca-miel', -15, -62],
      ['gold3', 'offering', 'Ofrenda de los mineros', 26, -61],
      ['fire3b', 'camp', 'Última lumbre', -7, -67],
      ['summon', 'altar', 'Altar del Guardián', 0, -71],
      ['resW', 'mechanism', 'Resonador occidental', -14, -81],
      ['resE', 'mechanism', 'Resonador oriental', 14, -81],
      ['echo', 'altar', 'El Eco de Bachué', 0, -90]
    ]
  ];
  // Investigaciones de campo independientes del orden de las llaves.
  // Las coordenadas sitúan cada evidencia en el mismo mundo que la ruta principal.
  const SURVEYS = [
    {
      id: 'tejedoras',
      level: 1,
      title: 'El sendero de las tejedoras',
      base: ['Atril del telar', -24, -7],
      intro:
        'Una hebilla de madera sujeta el mapa a una roca. Itzel dibujó una ruta que las tejedoras de su relato seguían cuando entraba la niebla. Anotó los lugares donde se reconocía el camino con las manos. Faltan las señales de una rueca, un abrigo y un mojón.',
      directions:
        'Busca la rueca al este del observatorio occidental, el abrigo en el extremo noroeste y el mojón en el filo noreste. Vuelve al atril del suroeste con las tres señales.',
      sites: [
        {
          id: 'rueca',
          name: 'La rueca caída',
          x: 27,
          z: -45,
          type: 'star',
          detail:
            'En una rueca de madera se conservan dos hebras. Una es lisa. La otra tiene tres nudos espaciados. Itzel dejó un verso propio en el borde. «Cuando la nube me quite los ojos, encontraré el camino con los dedos». ¿Qué detalle trasladarás al mapa?',
          choices: ['El color de la hebra lisa', 'Los tres nudos', 'La sombra de la rueca'],
          answer: 1,
          record:
            'Tres nudos marcan el primer recodo. Se pueden reconocer con los dedos cuando la niebla cubre el valle.'
        },
        {
          id: 'abrigo',
          name: 'El abrigo de la loma',
          x: -26,
          z: -85,
          type: 'note',
          light: true,
          detail:
            'Una tela sobrevive bajo un alero seco. La linterna descubre un remiendo en su borde interior. Dentro del doblez, una tejedora bordó el perfil de estas rocas. ¿Qué indica el dibujo oculto en el remiendo?',
          choices: ['Un refugio bajo la piedra', 'La altura del sol', 'El lugar de una ofrenda'],
          answer: 0,
          record:
            'El segundo recodo acaba bajo un alero. Allí las caminantes podían sentarse, desenredar las fibras mojadas y esperar a que aclarara.'
        },
        {
          id: 'mojon',
          name: 'El mojón sin nombre',
          x: 26,
          z: -89,
          type: 'altar',
          detail:
            'El último mojón tiene una hendidura al alcance de la mano. Una punta de lana roja asoma en ella. Un dibujo de Itzel muestra una mano anudando esa lana después de llegar a casa. ¿Qué noticia llevaba la señal?',
          choices: ['El refugio está inundado', 'Alguien perdió la rueca', 'La caminante llegó al otro lado'],
          answer: 2,
          record:
            'La lazada de regreso confirmaba que alguien había cruzado el filo. Un mapa también puede llevar noticias a quienes esperan.'
        }
      ],
      question:
        'En el plano quedan tres espacios entre el taller y el filo. ¿Qué secuencia devuelve a la caminante el sendero completo?',
      answers: ['Abrigo, regreso y nudos', 'Nudos, abrigo y regreso', 'Regreso, nudos y abrigo'],
      answer: 1,
      decision:
        'Aruna puede reunir lana seca para reabrir el abrigo como punto de descanso o añadir al mapa las dos zonas donde Itzel oyó voces.',
      choices: ['Preparar el abrigo', 'Marcar las zonas de escucha'],
      results: [
        'El abrigo del noroeste queda preparado como punto de regreso.',
        'En el mapa quedan dos círculos de búsqueda. La linterna aún debe encontrar la voz dentro de cada uno.'
      ]
    },
    {
      id: 'cauce',
      level: 2,
      title: 'El cauce perdido',
      base: ['Mesa de aforos', 24, -10],
      intro:
        'Bajo una tabla de medir el agua, Aruna encuentra dos croquis de Itzel. Uno muestra a una niña junto a un remanso. El otro, a la misma mujer volviendo con su hija a un cauce seco. ¿Por dónde se fue el agua entre ambos dibujos?',
      directions:
        'Busca la raíz marcada al oeste de la orilla sur, una piedra rayada en el extremo noreste tras cruzar el canal y las cañas donde acaba la orilla noroeste. Regresa a la mesa del sureste.',
      sites: [
        {
          id: 'raiz',
          name: 'La raíz de las crecidas',
          x: -27,
          z: -40,
          type: 'star',
          detail:
            'Una raíz baja está pulida hasta quedar blanca. Sobre ella quedan hojas secas atrapadas a distintas alturas. Itzel escribió que el agua cargaba esas hojas al subir. ¿Dónde dejó señal la crecida más alta?',
          choices: ['En la hoja más alta', 'En la hoja más baja', 'En la sombra más larga'],
          answer: 0,
          record:
            'La orilla sur llegó a tener más agua. Las hojas prendidas en la raíz conservan la marca de una crecida.'
        },
        {
          id: 'piedrarayada',
          name: 'La piedra rayada',
          x: 27,
          z: -86,
          type: 'altar',
          light: true,
          detail:
            'Bajo el haz aparecen tres flechas grabadas en un nivelador. Una conduce al canal actual y dos, a un surco cubierto de limo. En la pared del surco aún se ve la marca de las hojas. ¿Qué tramo unía el antiguo río?',
          choices: ['El filo de la cueva', 'La raíz de la crecida con el surco', 'Las dos campanas'],
          answer: 1,
          record:
            'El antiguo canal se bifurcaba junto a la piedra rayada. Una rama llegaba hasta las cañas de la ribera norte.'
        },
        {
          id: 'juncal',
          name: 'Las cañas del remanso',
          x: -27,
          z: -90,
          type: 'chime',
          detail:
            'Entre las cañas cabe todavía una barca pequeña. Más arriba hay una tranca encajada en el paso del agua y una capa de ramas contra ella. Itzel fechó la tranca después de dibujar el remanso lleno. ¿Qué conviene examinar primero?',
          choices: ['El color de las campanas', 'La forma de la barca', 'La obstrucción del cauce'],
          answer: 2,
          record:
            'La tranca cambió el reparto del agua entre las dos orillas. Unas pocas ramas bastaron para cerrar el paso antiguo.'
        }
      ],
      question:
        'Superpone los dos dibujos. ¿Qué une la marca de las hojas, las flechas del nivelador y la tranca entre las cañas?',
      answers: ['El nombre de una embarcación', 'El orden de las campanas', 'La historia del caudal desviado'],
      answer: 2,
      decision:
        'Una tablilla de Itzel recoge el canto de los juncos. Aruna puede aprenderlo para distinguirlo de la voz de la Patasola o preparar el manantial junto a las cañas como punto de descanso.',
      choices: ['Aprender el canto de los juncos', 'Preparar el manantial'],
      results: [
        'Aruna reconoce la melodía verdadera y el canto de la Patasola deja de confundir sus pasos.',
        'El manantial del noroeste devuelve toda la vida y queda como nuevo punto de regreso.'
      ]
    },
    {
      id: 'firma',
      level: 3,
      title: 'La firma de Itzel',
      base: ['Mesa de calcos', -24, -8],
      intro:
        'En la galería de entrada hay un retrato de Aruna niña, dibujado con carboncillo. Al dorso, Itzel trazó dos líneas de mapa y dejó un espacio para una firma. Tres calcos repartidos por la cueva pueden explicar por qué nunca terminó la página.',
      directions:
        'Compara el umbral rayado en la galería oriental, una pared de ecos al oeste de los cristales y la mesa del último calco al noreste de la cámara. Lleva los resultados a la mesa de entrada.',
      sites: [
        {
          id: 'umbralrayado',
          name: 'El umbral rayado',
          x: 26,
          z: -33,
          type: 'star',
          detail:
            'Sobre el umbral aparecen los mismos dos trazos del retrato. Uno tiene el grosor irregular del carboncillo que Itzel guardaba en el campamento. Otro parece una grieta mucho más antigua. ¿Qué trazo puede atribuir Aruna a su abuela?',
          choices: ['Cualquier grieta de la roca', 'El trazo de carboncillo', 'Los destellos de la pared'],
          answer: 1,
          record: 'La primera marca es reciente. La dibujó Itzel durante su última visita a la galería.'
        },
        {
          id: 'paredeco',
          name: 'La pared de los ecos',
          x: -27,
          z: -51,
          type: 'crystal',
          detail:
            'Aruna golpea suavemente dos superficies. La primera devuelve un golpe seco. La segunda prolonga la nota hacia el interior. En el margen de Itzel, la línea doble sigue hasta una cámara hueca. ¿Qué sonido confirma el camino del croquis?',
          choices: ['La resonancia prolongada', 'El golpe más seco', 'El ruido de sus propios pasos'],
          answer: 0,
          record:
            'La segunda galería continúa tras la pared. El eco prolongado sitúa una cámara interior en el lugar que Itzel dibujó.'
        },
        {
          id: 'ultimocalco',
          name: 'La mesa del último calco',
          x: 26,
          z: -89,
          type: 'note',
          light: true,
          detail:
            'En el último papel, la luz rasante hace visibles hendiduras que el carbón no alcanzó a cubrir. Aruna reconoce las iniciales de su abuela. Después lee «entré porque quise». ¿Qué dato puede anotar con seguridad?',
          choices: ['La fecha de su regreso', 'La voz que la recibió', 'La decisión de entrar'],
          answer: 2,
          record:
            'El último calco guarda las iniciales de Itzel y una decisión escrita por ella misma. Nada en el papel dice cuándo volverá.'
        }
      ],
      question:
        'Aruna ha seguido una mano, una resonancia y unas iniciales. ¿Qué puede afirmar al cerrar el informe?',
      answers: [
        'Itzel eligió entrar en la cámara interior',
        'La montaña le exigió oro',
        'Aruna ya conoce el día del regreso'
      ],
      answer: 0,
      decision:
        'El informe de Itzel admite dos últimas páginas. Aruna puede firmar el hallazgo junto a su abuela o copiar la señal del último calco para localizar las voces en la cueva.',
      choices: ['Firmar el informe y fijar un refugio', 'Cartografiar las voces de la cueva'],
      results: [
        'Aruna escribe su nombre junto al de Itzel. La mesa del último calco se convierte en su refugio.',
        'El mapa señala dos espacios donde la luz podría revelar memorias. Aruna guarda el papel doblado junto al retrato.'
      ]
    }
  ];
  for (const q of SURVEYS) {
    const [name, x, z] = q.base;
    raw[q.level].push([q.id, 'note', name, x, z], ...q.sites.map((p) => [p.id, p.type, p.name, p.x, p.z]));
  }
  const LEVEL_BOUNDS = { minX: -32, maxX: 32, minZ: -98, maxZ: 12 };
  const DIFFICULTY = { relajado: [0.68, 1], normal: [1, 1], desafiante: [1.3, 2] };
  const SOLID_RADIUS = {
    altar: 1.05,
    block: 0.93,
    camp: 0.82,
    star: 0.65,
    note: 0.66,
    sluice: 0.81,
    mechanism: 0.81,
    chime: 0.62
  };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const clip = (v, a, b) => Math.max(a, Math.min(b, v));
  const has = (a, k) => a.includes(k);
  const add = (a, k) => {
    if (!has(a, k)) a.push(k);
  };
  function fresh() {
    return {
      version: 1,
      level: 0,
      x: 0,
      z: 5,
      angle: 0,
      health: 10,
      keys: [],
      memories: [],
      offerings: 0,
      pages: [],
      fieldNotes: {},
      flags: {},
      visited: {},
      checkpoint: { x: 0, z: 5 },
      lastBank: null,
      ride: null,
      opening: null,
      jumpTime: 0,
      dodge: 0,
      perchHeight: 0,
      resonating: null,
      time: 0,
      stageTime: 0,
      lantern: false,
      lampCharge: 100,
      flashCooldown: 0,
      discoveredBeasts: [],
      creatureFailures: {},
      endings: [],
      ended: '',
      decision: '',
      hintStep: 0,
      hintTarget: '',
      encounterTime: 0,
      arenaRound: 0,
      guardianFailures: 0,
      arenaHazards: null,
      west: 2,
      east: 2,
      starInput: [],
      toneInput: [],
      muralPlaced: [],
      mirrorTurns: 0,
      regionRevision: 2,
      question: 0,
      blocks: { blockW: -16, blockE: 16 },
      visions: [],
      offeringChoices: {},
      surveys: {}
    };
  }
  class AndesGame {
    constructor({ onEvent = () => {}, storage } = {}) {
      this.onEvent = onEvent;
      try {
        this.storage = storage === undefined ? host.localStorage : storage;
      } catch (_) {
        this.storage = null;
      }
      this.settings = { difficulty: 'normal' };
      this.state = fresh();
      this.active = false;
      this._mount();
    }
    emit(type, data = {}) {
      this.onEvent(type, data);
    }
    sound(name) {
      this.emit('sound', { name });
    }
    toast(title, text = '') {
      this.emit('toast', { title, text });
    }
    get inDialog() {
      return !!this.dialog;
    }
    get finished() {
      return !!this.state.ended;
    }
    get practice() {
      return !!this.practiceOnly;
    }
    get guardianActive() {
      return this.state.level === 3 && this._flag('summon') && !this._flag('waves');
    }
    get figureCount() {
      return FIGURES.filter(([id]) => this._flag(id) || this.state.offeringChoices[id]).length;
    }
    get maxHealth() {
      return this.figureCount === FIGURES.length ? 12 : 10;
    }
    collection() {
      const s = this.state;
      return [
        ...RELICS.map(([id, name, story, use]) => ({
          id,
          group: 'Llaves',
          name,
          story,
          use,
          found: has(s.keys, id)
        })),
        ...MEMORIES.map(([id, name, story]) => ({
          id,
          group: 'Memorias',
          name,
          story,
          use: 'Con las seis memorias, Aruna podrá reunir las voces en la cámara del Eco.',
          found: has(s.memories, id)
        })),
        ...FIGURES.map(([id, name, story]) => ({
          id,
          group: 'Figuras de oro',
          name,
          story,
          found: !!(this._flag(id) || s.offeringChoices[id]),
          use:
            (s.offeringChoices[id] === 'guardar'
              ? 'La llevas en la mochila. '
              : 'Su dibujo queda en el diario. ') + 'Registrar las tres figuras concede un sexto corazón.'
        }))
      ];
    }
    fieldwork() {
      return SURVEYS.map((survey) => {
        const record = this.state.surveys[survey.id];
        return {
          title: survey.title,
          opened: !!record,
          sites: record?.sites.length || 0,
          completed: record?.reward != null,
          result: record?.reward != null ? survey.results[record.reward] : ''
        };
      });
    }
    camps() {
      return raw.flatMap((region, level) => {
        if (!this.state.visited[level]) return [];
        const fires = region.filter(([, type]) => type === 'camp');
        return fires
          .filter(([id], i) => i === 0 || this._flag(id) || this._flag('campSeen-' + id))
          .map(([id, , label, x, z]) => ({ id, level, label, x, z, region: TITLES[level] }));
      });
    }
    travelToCamp(id) {
      if (
        !this.active ||
        this.inDialog ||
        this.finished ||
        this.practice ||
        this.guardianActive ||
        this.state.opening ||
        this.state.ride
      )
        return false;
      const camp = this.camps().find((p) => p.id === id);
      if (!camp) return false;
      this._enter(camp.level, { x: camp.x, z: camp.z + 1.8 });
      this.state.lampCharge = 100;
      this.state.flashCooldown = 0;
      this.save();
      this.sound('rest');
      this.toast(camp.label, 'La linterna vuelve a brillar.');
      return true;
    }
    hasSave() {
      return !!this._read();
    }
    _read() {
      try {
        const p = JSON.parse(this.storage && this.storage.getItem(SAVE_KEY));
        if (
          !p ||
          p.version !== 1 ||
          !Number.isInteger(p.level) ||
          !raw[p.level] ||
          !Number.isFinite(p.x) ||
          !Number.isFinite(p.z)
        )
          return null;
        if (!Array.isArray(p.memories) || !Array.isArray(p.keys) || !p.flags || !p.checkpoint) return null;
        return p;
      } catch (_) {
        return null;
      }
    }
    save() {
      if (!this.active || this.practiceOnly) return;
      const p = {};
      Object.keys(fresh()).forEach((k) => {
        p[k] = this.state[k];
      });
      p.arenaHazards = this.guardianActive
        ? {
            rocks: this.state.rocks,
            hotStone: this.state.hotStone,
            rockTime: this.timers.rock,
            heatTime: this.timers.heat,
            invulnerable: this.state.invulnerable,
            dodgeCooldown: this.timers.dodge
          }
        : null;
      try {
        if (this.storage) this.storage.setItem(SAVE_KEY, JSON.stringify(p));
      } catch (_) {
        /* La expedición sigue en memoria si el navegador deniega el guardado. */
      }
    }
    start(skipTutorial = false) {
      this.practiceOnly = false;
      this.state = fresh();
      this.active = true;
      this._enter(skipTutorial ? 1 : 0);
    }
    replayTutorial() {
      this.practiceOnly = true;
      this.state = fresh();
      this.active = true;
      this._enter(0);
    }
    resume() {
      const p = this._read();
      if (!p) return false;
      this.practiceOnly = false;
      this.state = Object.assign(fresh(), p);
      if (!p.regionRevision) {
        const f = this.state.flags;
        if (f.reflection || p.west === 0) f.west = true;
        if (f.reflection || p.east === 1) f.east = true;
        if (f.reflection) {
          f.step1 = f.step2 = f.step3 = true;
          f.raftNorth = p.level === 2 && p.z < -51;
        }
        if (f.reeds) f.voiceTrue = true;
        if (f.practiceDodge) f.mothRun = true;
        if (f.quiz || f.summon) {
          f.moonShard = f.riverShard = f.sunShard = f.mirror = true;
          f.chord1 = f.chord2 = f.chord3 = true;
        }
        this.state.starInput = [];
        this.state.toneInput = [];
      }
      const s = this.state;
      if (!Array.isArray(p.discoveredBeasts)) {
        if (s.keys.includes('Tierra')) add(s.discoveredBeasts, 'madremonte');
        if (s.keys.includes('Agua')) {
          add(s.discoveredBeasts, 'mohan');
          add(s.discoveredBeasts, 'patasola');
        }
        if (s.flags.summon) add(s.discoveredBeasts, 'guardian');
      }
      if (p.ended) {
        add(s.endings, p.ended);
        s.flags.unlockecho = true;
        Object.assign(s, { level: 3, x: 0, z: -88, ended: '', decision: p.decision || p.ended });
      }
      this.active = true;
      this._mount(true);
      for (const [key, id] of [
        ['Tierra', 'tierra'],
        ['Agua', 'agua'],
        ['Memoria', 'memoria']
      ]) {
        if (has(this.state.keys, key)) add(this.state.visions, id);
      }
      this.emit('level', { level: s.level, location: TITLES[s.level] });
      if (p.ended) {
        this.save();
        this.toast('De vuelta ante el Eco', 'Puedes elegir otro desenlace o buscar las memorias que faltan.');
      }
      return true;
    }
    setLevel(level) {
      if (!raw[level]) return;
      this.active = true;
      if (level >= 2) add(this.state.keys, 'Tierra');
      if (level >= 3) add(this.state.keys, 'Agua');
      this._enter(level);
    }
    _enter(level, arrival = { x: 0, z: 5 }) {
      Object.assign(this.state, {
        level,
        x: arrival.x,
        z: arrival.z,
        angle: 0,
        checkpoint: { ...arrival },
        stageTime: 0,
        ended: '',
        hintStep: 0,
        hintTarget: ''
      });
      this._mount();
      this.save();
      this.emit('level', { level, location: TITLES[level] });
    }
    _mount(resuming = false) {
      const s = this.state;
      this.dialog = null;
      this.timers = { save: 0, step: 0, rock: 0, heat: 0, dodge: 0 };
      Object.assign(s, {
        location: TITLES[s.level],
        region: '',
        objective: '',
        moving: false,
        running: false,
        invulnerable: 1,
        dodge: resuming ? clip(s.dodge || 0, 0, 0.34) : 0,
        confused: 0,
        entities: raw[s.level].map((e) => entity(...e)),
        enemy: [],
        rocks: [],
        bossWave: 0,
        secondWave: 0,
        arenaLight: null,
        hotStone: null,
        flashPulse: 0,
        mothPerch: null,
        trueVoice: null,
        chaseMist: false,
        mothRevealed: s.keys.includes('Memoria'),
        trapPulse: 0,
        nearby: null,
        target: null,
        bounds: { ...LEVEL_BOUNDS, minZ: s.level === 0 ? -26 : -98 },
        collision: [],
        vision: null,
        inDialog: false,
        finished: !!s.ended
      });
      const enemies = [
        [['moth', 4, -8]],
        [['madremonte', -4, -37]],
        [
          ['mohan', 0, -26],
          ['patasola', -17, -66]
        ],
        [['guardian', 0, -85]]
      ];
      s.enemy = enemies[s.level].map(([type, x, z]) => ({
        type,
        x,
        z,
        angle: 0,
        active: type === 'moth',
        hidden: type !== 'moth'
      }));
      for (const e of s.entities) {
        if (e.type === 'gate') {
          for (const side of [-1, 1]) s.collision.push({ x: e.x + side * 1.75, z: e.z, r: 0.96 });
        } else if (SOLID_RADIUS[e.type]) {
          s.collision.push({ id: e.id, x: e.x, z: e.z, r: SOLID_RADIUS[e.type] });
        }
      }
      Regions.mount(this, resuming);
      if (s.dodge > 0) this.timers.dodge = s.dodge + 0.51;
      if (resuming && this.guardianActive && s.arenaHazards) {
        s.rocks = s.arenaHazards.rocks || [];
        s.hotStone = s.arenaHazards.hotStone || null;
        this.timers.rock = s.arenaHazards.rockTime || 0;
        this.timers.heat = s.arenaHazards.heatTime || 0;
        s.invulnerable = s.arenaHazards.invulnerable ?? s.invulnerable;
        this.timers.dodge = s.arenaHazards.dodgeCooldown ?? this.timers.dodge;
      }
      s.arenaHazards = null;
      s.visited[s.level] ||= [];
      this._refresh();
    }
    _get(id) {
      return this.state.entities.find((e) => e.id === id);
    }
    _flag(k) {
      return !!this.state.flags[k];
    }
    _mark(k) {
      this.state.flags[k] = true;
      const completed = { unlockexit1: 'madremonte', east: 'mohan', voiceTrue: 'patasola' }[k];
      if (completed) delete this.state.creatureFailures[completed];
    }
    _open(title, text, choices, callback, kicker = 'Diario de Itzel', kind = 'note', detail = {}) {
      const data = { title, text, choices, kicker, kind, ...detail };
      this.dialog = { data, callback };
      Object.assign(this.state, { moving: false, running: false, inDialog: true });
      this.emit('dialog', data);
    }
    _vision(id, choices, callback, kicker, extra = '') {
      const [title, passage] = VISIONS[id];
      const text = passage + extra;
      if (['tierra', 'agua', 'memoria'].includes(id)) {
        this.sound('lullaby-' + id);
        if (id === 'memoria') this.state.mothRevealed = true;
      }
      add(this.state.visions, id);
      this.state.vision = { id, title, text };
      this.emit('vision', this.state.vision);
      this._open(title, text, choices, callback, kicker, 'vision');
    }
    dismiss() {
      this.dialog = null;
      this.state.inDialog = false;
      this.state.vision = null;
    }
    choose(index) {
      const d = this.dialog;
      if (!d || !Number.isInteger(index) || index < 0 || index >= d.data.choices.length) return false;
      this.dismiss();
      if (d.callback) d.callback(index);
      this._refresh();
      this.save();
      return true;
    }
    _note(title, text, kicker) {
      if (kicker?.startsWith('Página de campo')) {
        this.state.fieldNotes[title] = text;
        const firstSentence = text.match(/^.*?[.!?](?:[»”])?(?=\s|$)/u);
        if (firstSentence) text = firstSentence[0];
      }
      this._open(title, text, ['Cerrar el cuaderno'], null, kicker);
    }
    _refresh() {
      const s = this.state;
      for (const e of s.entities) {
        if (e.type === 'block') {
          e.x = s.blocks[e.id];
          s.collision.find((c) => c.id === e.id).x = e.x;
        }
        e.done = this._flag(e.id) || has(s.memories, e.id) || has(s.pages, e.id);
        if (e.type === 'bridge') e.done = this._flag('reflection');
        if (e.type === 'plate') e.done = this._flag(e.id === 'plateW' ? 'blockW' : 'blockE');
        e.revealed = e.type === 'memory' && (e.done || (s.lantern && dist(s, e) < 13));
        e.hidden =
          e.type === 'memory'
            ? e.done || !e.revealed
            : ['herb', 'heart', 'offering'].includes(e.type) && e.done;
        Regions.refresh(this, e);
      }
      const next = this._objective();
      s.objective = next[0];
      s.arenaLight = this.guardianActive
        ? { id: 'arenaLight', type: 'light', label: 'Luz de la montaña', ...ARENA_LIGHTS[s.arenaRound] }
        : null;
      s.target = this.guardianActive ? s.arenaLight : this._get(next[1]) || null;
      const hasLocalKey = s.keys.includes(['', 'Tierra', 'Agua', 'Memoria'][s.level]);
      s.mothLight = hasLocalKey
        ? 0.78 + s.keys.length * 0.07
        : Math.max(0.32, 0.86 + s.keys.length * 0.06 - s.stageTime / 170);
      s.mothPerch = null;
      if (s.vision?.id === 'agua') {
        s.mothPerch = { x: s.x + 1.88, z: s.z - 3.3, y: 0.45 };
      } else if (s.vision || s.ended) {
        s.mothPerch = { x: s.x + 0.36 * Math.cos(s.angle), z: s.z + 0.36 * Math.sin(s.angle), y: 1.18 };
      } else {
        const keepsake = s.entities.find((e) => ['first', 'm1', 'firma'].includes(e.id) && dist(e, s) < 4);
        if (keepsake && this.timers.lastPerch !== keepsake.id) {
          this.timers.lastPerch = keepsake.id;
          this.timers.perchUntil = s.time + 3;
        }
        if (keepsake && s.time < this.timers.perchUntil)
          s.mothPerch = { x: keepsake.x, z: keepsake.z, y: 1.14 };
      }
      if (next[0] !== s.hintTarget) {
        s.hintTarget = next[0];
        s.hintStep = 0;
      }
      const nearest = s.entities
        .filter(
          (e) =>
            !e.hidden &&
            !['stone', 'log', 'cover', 'perch', 'crystalStep'].includes(e.type) &&
            !(e.type === 'block' && e.done && s.perchHeight) &&
            !(e.id === 'moonShard' && !s.perchHeight) &&
            !(e.type === 'plate' && e.done) &&
            dist(s, e) <= 3.2
        )
        .sort((a, b) => dist(s, a) - dist(s, b));
      s.nearby = nearest[0] || null;
      for (const e of nearest) if (e.type === 'camp') this._mark('campSeen-' + e.id);
      const cellX = Math.round(s.x / 7) * 7,
        cellZ = Math.round(s.z / 7) * 7;
      if (!s.visited[s.level].some((p) => p.x === cellX && p.z === cellZ))
        s.visited[s.level].push({ x: cellX, z: cellZ });
      s.region = [
        ['Campamento de Itzel', 'Sendero del alba', 'Linde del bosque'],
        ['Ladera de los frailejones', 'Bosque de niebla', 'Filo de las estrellas'],
        ['Orilla de los juncos', 'Canal de los reflejos', 'Isla del manantial'],
        ['Galería de las raíces', 'Umbral de cristal', 'Cámara del Eco']
      ][s.level][s.z < -55 ? 2 : s.z < -18 ? 1 : 0];
    }
    _objective() {
      const s = this.state,
        f = (k) => this._flag(k);
      if (this.guardianActive)
        return ['Toca la luz del Guardián · ronda ' + (s.arenaRound + 1) + ' de 3', 'arenaLight'];
      if (s.level === 0) {
        if (!f('first')) return ['Lee el diario de tu abuela', 'first'];
        if (!f('openJournal')) return ['Abre el diario de Itzel', 'first'];
        if (!f('practice')) return ['Ilumina la piedra de la polilla', 'practice'];
        if (!f('mothRun')) return ['Corre tras la polilla entre las carpas', 'mothRun'];
        if (!f('practiceDodge')) return ['Salta junto a la polilla', 'mothRun'];
        if (!f('dawn')) return ['Despierta la estela del alba', 'dawn'];
        return ['Entra en el sendero de la niebla', 'exit0'];
      }
      if (s.level === 1) {
        if (!f('trail')) return ['Busca el croquis del páramo', 'trail'];
        for (const [id, label] of [
          ['seed', 'sur'],
          ['spiral', 'oeste'],
          ['wing', 'filo']
        ])
          if (!f(id)) return ['Une las estrellas del observatorio del ' + label, id];
        if (!f('stars')) return ['Ordena el cielo en el círculo de estrellas', 'stars'];
        return ['Desciende hacia la laguna', 'exit1'];
      }
      if (s.level === 2) {
        if (!f('shore')) return ['Lee el cuaderno de ribera', 'shore'];
        if (!f('west')) return ['Gira la rueda para bajar el agua', 'west'];
        if (!f('east')) {
          for (const p of Regions.stones) if (!f(p.id)) return ['Salta a la siguiente piedra', p.id];
          return ['Gira la rueda de la isla', 'east'];
        }
        if (!f('reflection')) return ['Sube a la balsa para cruzar el canal', 'raft'];
        if (!f('voiceTrue')) return ['Sigue la voz que ilumina a la polilla', 'voiceTrue'];
        if (!f('reeds')) return ['Escucha el canto de los juncos', 'reeds'];
        if (!f('bells')) return ['Repite la melodía en las tres campanas', 'reeds'];
        return ['Alcanza el paso de la cueva', 'exit2'];
      }
      if (!f('doorway')) return ['Lee la libreta de las raíces', 'doorway'];
      if (!f('blockW')) return ['Empuja el bloque occidental hasta su placa', 'blockW'];
      if (!f('moonShard')) return ['Salta sobre el bloque y recoge el fragmento', 'moonShard'];
      if (!f('blockE')) return ['Empuja el bloque oriental hasta su placa', 'blockE'];
      if (!f('riverShard')) return ['Recoge la piedra tallada junto al carril', 'riverShard'];
      if (!f('seal')) return ['Abre la puerta de las dos raíces', 'seal'];
      for (const p of Regions.crystals) if (!f(p.id)) return ['Salta sobre el cristal que canta', p.id];
      if (!f('mirror')) return ['Orienta el espejo hacia el fragmento', 'mirror'];
      if (!f('sunShard')) return ['Recoge el fragmento iluminado', 'sunShard'];
      if (!f('summon')) return ['Cruza los pulsos y despierta al Guardián', 'summon'];
      if (!f('resW')) return ['Enciende el resonador occidental', 'resW'];
      if (!f('resE')) return ['Enciende el resonador oriental', 'resE'];
      if (!f('quiz')) return ['Encaja los fragmentos del mural', 'echo'];
      return ['Decide el destino del Eco', 'echo'];
    }
    _walk(x, z) {
      const s = this.state,
        b = s.bounds;
      x = clip(x, b.minX, b.maxX);
      z = clip(z, b.minZ, b.maxZ);
      if (!Regions.walk(this, x, z)) return;
      if (s.level === 3 && !this._flag('seal') && z < -42.5) return;
      if (
        s.level === 3 &&
        this._flag('summon') &&
        !this._flag('waves') &&
        (z > -63 || Math.hypot(x, z + 85) > 30)
      )
        return;
      for (const c of s.collision) {
        Regions.push(this, c, x, z);
        if (c.id?.startsWith('block') && (s.jumpTime || s.perchHeight) && s.flags[c.id]) continue;
        const dx = x - c.x,
          dz = z - c.z,
          d = Math.hypot(dx, dz);
        if (d < c.r) {
          if (d < 0.001) return;
          x = c.x + (dx / d) * c.r;
          z = c.z + (dz / d) * c.r;
        }
      }
      s.x = x;
      s.z = z;
    }
    update(dt, input = {}) {
      const s = this.state;
      if (!this.active || this.dialog || s.ended) return;
      const elapsed = clip(Number(dt) || 0, 0, 0.25);
      s.time += elapsed;
      s.stageTime += elapsed;
      s.invulnerable = Math.max(0, s.invulnerable - elapsed);
      s.confused = Math.max(0, s.confused - elapsed);
      s.flashPulse = Math.max(0, s.flashPulse - elapsed);
      s.flashCooldown = Math.max(0, s.flashCooldown - elapsed);
      if (s.lantern) {
        s.lampCharge = Math.max(0, s.lampCharge - elapsed * 1.15);
        if (!s.lampCharge) {
          s.lantern = false;
          this.toast('La linterna se apagó', 'Acércate a una fogata para recargarla.');
        }
      }
      this.timers.dodge = Math.max(0, this.timers.dodge - elapsed);
      let dx = Number(input.dx) || 0,
        dz = Number(input.dz) || 0;
      if (s.confused > 0) {
        dx = -dx;
        dz = -dz;
      }
      const length = Math.hypot(dx, dz);
      s.running = !!input.run && length > 0.01;
      s.moving = length > 0.01 || s.dodge > 0;
      let speed = s.running ? 6.3 : 3.85;
      if (s.dodge > 0) {
        dx = Math.sin(s.angle);
        dz = -Math.cos(s.angle);
        speed = elapsed > 0 ? (13 * Math.min(s.dodge, elapsed)) / elapsed : 0;
        s.dodge = Math.max(0, s.dodge - elapsed);
      } else if (length > 0.01) {
        dx /= Math.max(1, length);
        dz /= Math.max(1, length);
        s.angle = Math.atan2(dx, -dz);
      }
      if (s.moving) {
        const steps = Math.max(1, Math.ceil((speed * elapsed) / 0.38));
        for (let i = 0; i < steps; i++)
          this._walk(s.x + (dx * speed * elapsed) / steps, s.z + (dz * speed * elapsed) / steps);
        this.timers.step -= elapsed;
        if (this.timers.step <= 0) {
          this.sound('step');
          this.timers.step = s.running ? 0.32 : 0.48;
        }
      }
      const levelBefore = s.level;
      Regions.tick(this, elapsed);
      if (s.level !== levelBefore || this.dialog) return;
      this._creatures(elapsed);
      if (this.inDialog) return;
      s.trapPulse = s.level === 3 ? (1 + Math.sin(s.stageTime * 2.5)) / 2 : 0;
      if (
        s.trapPulse > 0.79 &&
        Math.abs(s.z + 47) < 2.3 &&
        !Regions.crystals.some((p) => Math.hypot(s.x - p.x, s.z - p.z) < p.r) &&
        s.dodge <= 0
      )
        this.hit(1, 'Pulso de cristal');
      this._refresh();
      this.timers.save += elapsed;
      if (this.timers.save >= 4) {
        this.save();
        this.timers.save = 0;
      }
    }
    _discoverCreature(e) {
      const s = this.state;
      e.hidden = false;
      if (s.discoveredBeasts.includes(e.type)) return false;
      add(s.discoveredBeasts, e.type);
      const [, name, , weakness] = CREATURES.find(([id]) => id === e.type);
      this.sound('page');
      this._open(
        name,
        ATTACKS[e.type] + ' ' + weakness,
        ['Comenzar el reto'],
        null,
        'Diario de Itzel · Primer encuentro',
        'encounter',
        { creature: e.type }
      );
      this.save();
      return true;
    }
    _creatures(dt) {
      const s = this.state,
        [pace] = DIFFICULTY[this.settings.difficulty] || DIFFICULTY.normal;
      s.tension = 0;
      s.trueVoice = null;
      for (const e of s.enemy) {
        const factor = pace * ((s.creatureFailures[e.type] || 0) >= 3 ? 0.72 : 1);
        if (e.hidden) {
          if (e.type === 'guardian' && !this.guardianActive) continue;
          if (e.type === 'madremonte') {
            if (
              s.z > -21 ||
              (this._flag('stars') && s.level < Math.max(...Object.keys(s.visited).map(Number)))
            )
              continue;
            e.x = clip(s.x + Math.sin(s.angle) * 6, -30, 30);
            e.z = s.z - Math.cos(s.angle) * 6;
          }
          if (e.type === 'mohan') {
            if (!this._flag('west') || s.z > -16 || this._flag('bells')) continue;
            e.x = 0;
            e.z = -22;
            e.active = true;
          }
          if (e.type === 'patasola') {
            if (s.z > -55 || this._flag('voiceTrue') || this._flag('bells')) continue;
            e.x = s.x - 2;
            e.z = s.z - 5;
            this.sound('voices');
          }
          if (this._discoverCreature(e)) return;
        }
        const d = dist(s, e),
          vx = (s.x - e.x) / Math.max(0.01, d),
          vz = (s.z - e.z) / Math.max(0.01, d);
        if (e.type === 'moth') {
          e.x = 4 + Math.sin(s.time) * 1.6;
          e.z = -8 + Math.cos(s.time * 0.7);
        }
        if (e.type === 'madremonte') {
          const looking = -vx * Math.sin(s.angle) + vz * Math.cos(s.angle) > 0.48;
          const pursuit = this._flag('stars');
          s.chaseMist = pursuit;
          if (pursuit && !e.chasing) {
            e.chasing = true;
            e.x = s.x + 2;
            e.z = s.z + 5;
            this.toast('La niebla se cierra', 'Corre hacia el portal. Un destello detiene a la Madremonte.');
            continue;
          }
          e.active = !s.inCover && !looking && !(e.stunUntil > s.time) && (pursuit || d < 30);
          if (e.active && d > 1) {
            const speed = (pursuit ? 4.35 : 1.85) * factor;
            e.x += vx * dt * speed;
            e.z += vz * dt * speed;
            e.angle = Math.atan2(vx, -vz);
          }
          if (e.active && d < 1.9) this.hit(1, 'Madremonte');
          if (d < 12 && !s.inCover) s.tension = 0.7;
        }
        if (e.type === 'mohan') {
          const beat = (e.beat || 0) + dt * factor;
          e.beat = beat;
          const p = Regions.stones[Math.floor(beat / 6) % Regions.stones.length];
          const phase = beat % 6;
          e.x = p.x;
          e.z = p.z;
          e.warning = phase > 2.3 && phase < 4.5 && s.flags.west;
          e.active = phase >= 4.5 && s.flags.west;
          s.sunkenStone = e.active ? p.id : '';
          if (e.warning && !e.warned && dist(s, e) < 9) {
            e.warned = true;
            this.sound('splash');
            this.toast('Ondas junto a la piedra', 'Salta antes de que se hunda.');
          }
          if (!e.warning) e.warned = false;
        }
        if (e.type === 'patasola') {
          const silenced = this._flag('voiceTrue') || this._flag('bells');
          if (!silenced) s.trueVoice = this._get('voiceTrue');
          e.beat = (e.beat || 0) + dt * factor;
          e.active = Math.sin(e.beat * 0.9) > 0.7 && !silenced && !(e.stunUntil > s.time);
          if (e.active && !e.sang && d < 14 * factor && !s.lantern && s.surveys.cauce?.reward !== 0) {
            s.confused = 2.4;
            e.sang = true;
            this.sound('voices');
            this.toast(
              'Canto de la Patasola',
              'Enciende la linterna y acércate a la voz que señala la polilla.'
            );
          }
          if (!e.active) e.sang = false;
        }
        if (e.type === 'guardian') this._guardian(dt * factor * (s.guardianFailures >= 3 ? 0.72 : 1), e);
      }
    }
    _guardian(dt, e) {
      const s = this.state;
      e.active = this.guardianActive;
      if (!e.active) return;
      s.tension = 0.88;
      const round = s.arenaRound;
      const prev = s.encounterTime;
      s.encounterTime += dt;
      const cycle = round === 2 ? 4.2 : 5.5;
      const phase = s.encounterTime % cycle;
      if (phase < prev % cycle) {
        this.sound('wave');
      }
      const speed = round === 2 ? 7.7 : 6.2;
      s.bossWave = phase * speed;
      s.secondWave = round > 0 ? Math.max(0, phase - 1.12) * speed : 0;
      const radius = dist(e, s);
      for (const wave of [s.bossWave, s.secondWave]) {
        if (wave > 0 && Math.abs(radius - wave) < 0.65 + dt * speed * 0.5) this.hit(1, 'Onda del Guardián');
      }
      if (round !== s.arenaRound || s.encounterTime === 0) return;
      this.timers.rock += dt;
      if (round > 0 && this.timers.rock > (round === 2 ? 2.5 : 3.2)) {
        this.timers.rock = 0;
        s.rocks.push({ x: s.x, z: s.z, t: 1.5 });
        this.sound('rock');
      }
      for (const rock of s.rocks) {
        rock.t -= dt;
        if (rock.t <= 0 && dist(s, rock) < 2.1) this.hit(2, 'Golpe de roca');
      }
      s.rocks = s.rocks.filter((r) => r.t > 0);
      if (round === 2) {
        this.timers.heat += dt;
        if (this.timers.heat > 3.8 || !s.hotStone) {
          this.timers.heat = 0;
          s.hotStone = { x: s.x + Math.sin(s.angle) * 1.5, z: s.z - Math.cos(s.angle) * 1.5, t: 0 };
        }
        s.hotStone.t += dt;
        if (s.hotStone.t > 1.2 && dist(s, s.hotStone) < 3.3) this.hit(1, 'Piedra encendida');
      }
      if (!s.arenaLight || dist(s, s.arenaLight) > 1.6) return;
      this.sound('tone' + round);
      s.arenaRound++;
      Object.assign(s, { encounterTime: 0, bossWave: 0, secondWave: 0, hotStone: null, rocks: [] });
      this.timers.rock = 2.35;
      if (s.arenaRound === ARENA_LIGHTS.length) {
        this._mark('waves');
        s.guardianFailures = 0;
        s.checkpoint = { x: 0, z: -70 };
        s.health = Math.max(6, s.health);
        this.sound('solve');
        this.toast('La piedra se abre', 'Activa los dos resonadores para escuchar su voz.');
      } else {
        this.toast(
          'Ronda ' + (s.arenaRound + 1) + ' de 3',
          round === 0
            ? 'Dos ondas. Sal de las marcas de roca.'
            : 'La piedra brilla antes de quemar. Sigue la polilla.'
        );
      }
      this.save();
    }
    hit(base, source = 'La montaña', ignoreProtection = false) {
      const s = this.state;
      if (s.ended || (!ignoreProtection && (s.invulnerable > 0 || s.dodge > 0))) return false;
      const factor = (DIFFICULTY[this.settings.difficulty] || DIFFICULTY.normal)[1];
      s.health = Math.max(
        0,
        s.health - Math.min(2, this.settings.difficulty === 'relajado' ? 1 : base * factor)
      );
      s.invulnerable = 2;
      this.sound('damage');
      this.emit('damage', { health: s.health, source });
      if (
        source === 'Agua honda' &&
        this._flag('west') &&
        !this._flag('east') &&
        s.discoveredBeasts.includes('mohan') &&
        Math.abs(s.x) < 6 &&
        s.z <= -14 &&
        s.z >= -36
      ) {
        s.creatureFailures.mohan = (s.creatureFailures.mohan || 0) + 1;
      }
      if (s.health <= 0) {
        if (source === 'Madremonte') s.creatureFailures.madremonte = (s.creatureFailures.madremonte || 0) + 1;
        this.dismiss();
        Object.assign(s, {
          x: s.checkpoint.x,
          z: s.checkpoint.z,
          health: 6,
          invulnerable: 4,
          dodge: 0,
          confused: 0,
          bossWave: 0,
          rocks: []
        });
        if (this.guardianActive) {
          s.guardianFailures++;
          Object.assign(s, { x: 0, z: -70, arenaRound: 0, encounterTime: 0, secondWave: 0, hotStone: null });
          this.timers.rock = 0;
          this.timers.heat = 0;
          this._refresh();
        }
        this.toast('Vuelta al refugio', 'Conservas las páginas, los hallazgos y los acertijos resueltos.');
        this.save();
      }
      return true;
    }
    act(action) {
      const s = this.state;
      if (!this.active || s.ended || this.dialog) return false;
      if (action === 'journal') {
        if (this._flag('first')) this._mark('openJournal');
        this.sound('page');
        this._refresh();
        this.save();
        this.emit('journal', this.journal());
        return true;
      }
      if (action === 'lantern') {
        if (!s.lantern && !s.lampCharge) {
          this.toast('Linterna sin luz', 'Recárgala en una fogata.');
          return false;
        }
        s.lantern = !s.lantern;
        if (s.lantern) s.confused = 0;
        this.sound('lantern');
        this._refresh();
        this.save();
        return true;
      }
      if (action === 'flash') {
        if (s.flashCooldown > 0 || s.lampCharge < 15) {
          this.toast(
            s.flashCooldown > 0 ? 'El destello se está preparando' : 'Falta luz en la linterna',
            s.flashCooldown > 0 ? 'Espera a que el destello vuelva a brillar.' : 'Recárgala en una fogata.'
          );
          return false;
        }
        s.lampCharge -= 15;
        if (!s.lampCharge) s.lantern = false;
        s.flashCooldown = 6;
        s.flashPulse = 0.55;
        s.confused = 0;
        for (const enemy of s.enemy) {
          if (!enemy.hidden && ['madremonte', 'patasola'].includes(enemy.type) && dist(s, enemy) < 15) {
            enemy.stunUntil = s.time + 3.5;
            enemy.active = false;
          }
        }
        this.sound('flash');
        this.save();
        return true;
      }
      if (s.ride || s.opening) return false;
      if (action === 'dodge') {
        if (this.timers.dodge > 0) return false;
        s.dodge = 0.34;
        s.jumpTime = 0.34;
        s.invulnerable = Math.max(s.invulnerable, 0.49);
        this.timers.dodge = 0.85;
        if (s.level === 0 && this._flag('mothRun') && dist(s, this._get('mothRun')) < 5) {
          this._mark('practiceDodge');
          this.toast('Paso ligero', 'La estela del alba te espera.');
          this.save();
        }
        this.sound('dodge');
        this._refresh();
        return true;
      }
      if (action !== 'interact') return false;
      this._refresh();
      if (!s.nearby) return false;
      this.sound('interact');
      this._interact(s.nearby);
      this._refresh();
      this.save();
      return true;
    }
    _interact(e) {
      const s = this.state,
        k = e.id;
      const survey = SURVEYS.find((q) => q.level === s.level);
      if (survey && (survey.id === k || survey.sites.some((p) => p.id === k))) return this._survey(survey, k);
      if (e.type === 'camp') {
        if (k === 'fire3b' && this.guardianActive) {
          this.toast('La fogata está apagada', 'Las tres luces de la arena devolverán la lumbre.');
          return;
        }
        s.checkpoint = { x: e.x, z: e.z + 1.4 };
        s.health = Math.min(this.maxHealth, Math.max(6, s.health + 2));
        s.lampCharge = 100;
        s.flashCooldown = 0;
        this._mark(k);
        this.sound('rest');
        this.toast('Punto de descanso', 'La lumbre devuelve fuerzas y recarga tu linterna.');
        return;
      }
      if (e.type === 'memory') {
        add(s.memories, k);
        const m = MEMORIES.find((m) => m[0] === k);
        this.sound('collect');
        this._open(
          m[1],
          s.memories.length === 6
            ? 'Las seis voces han teñido tu ruana del verde de la laguna.'
            : m[2].match(/^[^.]*\.?/)[0],
          ['Guardar en el diario'],
          null,
          'Memoria recuperada · ' + s.memories.length + ' de 6',
          'item'
        );
        return;
      }
      if (e.type === 'offering') {
        this._open(
          FIGURES.find(([id]) => id === k)[1],
          'Itzel dejó sitio para esta figura. ¿Cómo quieres registrarla?',
          ['Dibujarla y dejarla aquí', 'Guardarla en la mochila'],
          (i) => {
            this._mark(k);
            s.offeringChoices[k] = i === 0 ? 'dibujar' : 'guardar';
            if (i === 1) s.offerings++;
            this.sound('collect');
            if (this.figureCount === 3) s.health = Math.min(this.maxHealth, s.health + 2);
            this.emit('item', {
              id: k,
              message:
                this.figureCount === 3
                  ? 'Tres figuras registradas · Un corazón más'
                  : i === 0
                    ? 'Dibujada en tu diario'
                    : 'Guardada en tu mochila'
            });
          },
          'Apuntes de Aruna',
          'choice'
        );
        return;
      }
      if (e.type === 'heart' || e.type === 'herb') {
        if (s.health >= this.maxHealth) {
          this.toast('Tu vida está completa', 'Podrás volver aquí cuando necesites curarte.');
          return;
        }
        this._mark(k);
        s.health = Math.min(this.maxHealth, s.health + (e.type === 'heart' ? 4 : 2));
        this.sound('rest');
        this.toast('Vida recuperada', e.label);
        return;
      }
      if (e.type === 'note') return this._readNote(k);
      if (k.startsWith('exit')) {
        const key = ['', 'Tierra', 'Agua'][s.level];
        const allowed = key ? s.keys.includes(key) : this._flag('dawn');
        if (!allowed) {
          this.toast('Sendero sellado', s.objective);
          return;
        }
        if (this.practiceOnly) {
          this._open(
            e.label,
            'Has terminado la práctica del campamento. Puedes regresar a tu expedición o quedarte aquí un poco más.',
            ['Regresar a la expedición', 'Seguir practicando'],
            (i) => {
              if (i === 0 && !this.resume()) this.start(true);
            },
            'Práctica del campamento',
            'travel'
          );
          return;
        }
        this._open(
          e.label,
          'El sendero continúa hacia ' +
            TITLES[s.level + 1].toLowerCase() +
            '. Los hallazgos de esta región quedarán en el diario.',
          [key ? 'Insertar la llave de ' + key : 'Continuar el viaje', 'Seguir explorando'],
          (i) => {
            if (i === 0) {
              if (key && !this._flag('unlock' + k)) Regions.unlock(this, k);
              else this._enter(s.level + 1);
            }
          },
          'Paso de montaña',
          'travel'
        );
        return;
      }
      if (k === 'practice') {
        if (!this._flag('openJournal'))
          return this._note(
            'Las marcas del camino',
            'Abre el diario de Itzel. Al cerrarlo, enciende la linterna junto a esta piedra.'
          );
        if (!s.lantern)
          return this._note(
            'Una piedra sin marcas',
            'La tinta de Itzel solo aparece bajo la luz. Cierra esta página, enciende la linterna y vuelve a examinar la piedra.'
          );
        this._mark(k);
        this._note(
          'Bajo las alas',
          'El haz descubre una polilla dibujada en oro. Una polilla viva se posa encima. Corre tras ella entre las carpas y salta a su lado. La fogata recarga tu linterna. Su destello fuerte espanta criaturas.'
        );
        return;
      }
      if (k === 'dawn') {
        if (this._flag(k)) return this._note('La primera luz', 'El camino del norte ya está abierto.');
        if (!this._flag('practiceDodge')) return this._note('Una página por completar', s.objective + '.');
        this._open(
          'La estela del alba',
          'La aguja del campamento gira con el sol. ¿A qué lado del horizonte mira su primera luz?',
          ['Poniente', 'Oriente', 'Norte'],
          (i) => {
            if (i !== 1) {
              this.sound('fail');
              this.toast('La aguja sigue inmóvil', 'Piensa en el lugar por donde sale el sol.');
              return;
            }
            this._mark(k);
            this.sound('solve');
            this.toast('Estela despierta', 'Se abrió el sendero de la niebla.');
          },
          'Primera cartografía',
          'puzzle'
        );
        return;
      }
      if (['seed', 'spiral', 'wing'].includes(k)) return this._observatory(k);
      if (k === 'stars') {
        if (this._flag(k))
          return this._note(
            'Un claro en la niebla',
            'La llave de Tierra abre el paso norte. Entre la niebla se oyen pasos detrás de ti.'
          );
        if (!['seed', 'spiral', 'wing'].every((id) => this._flag(id)))
          return this._note(
            'Un cielo incompleto',
            'Tres observatorios conservan los dibujos de Itzel. Visítalos antes de trazar una línea entre las estrellas.'
          );
        this._stars();
        return;
      }
      if (k === 'west' || k === 'east') {
        if (this._flag(k)) return this.toast('La rueda está fija', s.objective);
        if (k === 'east' && !this._flag('step3'))
          return this.toast('La rueda queda fuera de alcance', 'Cruza las tres piedras desde la orilla.');
        this._mark(k);
        s[k] = k === 'west' ? 0 : 1;
        this.sound('splash');
        return this.toast(
          k === 'west' ? 'El agua baja' : 'La balsa flota',
          k === 'west' ? 'Las piedras emergen. Salta desde la orilla.' : 'Sube a la balsa para cruzar.'
        );
      }
      if (e.type === 'dock') {
        if (!s.flags.east) return this.toast('La cuerda está floja', 'Gira la rueda de la isla.');
        s.flags.raftNorth = k === 'dockN';
        s.raftZ = s.flags.raftNorth ? Regions.raftNorth : Regions.raftSouth;
        this.sound('splash');
        return this.toast('La balsa vuelve al amarre', 'Acércate para subir.');
      }
      if (k === 'raft') return Regions.ferry(this);
      if (e.type === 'voice') {
        if (k === 'voiceTrue') {
          this._mark(k);
          s.confused = 0;
          this.sound('song');
          this.toast('El canto de Itzel', 'Los juncos te esperan al norte.');
        } else {
          s.creatureFailures.patasola = (s.creatureFailures.patasola || 0) + 1;
          s.confused = s.lantern ? 0 : s.creatureFailures.patasola >= 3 ? 0.8 : 1.6;
          this.sound('fail');
          this.toast('La voz se apaga', 'Busca la voz que hace brillar a la polilla.');
        }
        return;
      }
      if (k === 'reeds') {
        if (!this._flag('voiceTrue')) return this.toast('Dos voces te llaman', s.objective);
        this._mark(k);
        add(s.pages, k);
        s.toneInput = [];
        s.tune = { t: 0, last: -1 };
        return this.toast('Escucha y mira', 'Las campanas se iluminan por turnos.');
      }
      if (e.type === 'bell') {
        if (!this._flag('reeds') || s.tune)
          return this.toast('Escucha primero', 'Los juncos están entre las tres campanas.');
        if (this._flag('bells')) return this.sound('tone' + k.slice(-1));
        const tone = Number(k.slice(-1));
        s.bellGlow = tone;
        s.bellTime = 0.65;
        this.sound('tone' + tone);
        if (tone !== Regions.melody[s.toneInput.length]) {
          s.toneInput = [];
          s.tune = { t: 0, last: -1 };
          this.sound('fail');
          return this.toast('Vuelve a escuchar', 'El canto empieza de nuevo.');
        }
        s.toneInput.push(tone);
        if (s.toneInput.length === Regions.melody.length) {
          this._mark('bells');
          add(s.keys, 'Agua');
          this.sound('solve');
          this._vision('agua', ['Guardar la llave'], null, 'Bachué · Segunda visión');
        }
        return;
      }
      if (e.type === 'shard') {
        this._mark(k);
        this.sound('collect');
        return this.toast(e.label, 'Fragmento del mural recuperado.');
      }
      if (e.type === 'mirror') {
        if (!s.flags.chord3)
          return this.toast('El haz está dormido', 'Salta sobre los tres cristales cantores.');
        if (this._flag(k)) return this.toast('Espejo alineado', 'El haz señala la piedra dorada.');
        s.mirrorTurns = ((s.mirrorTurns || 0) + 1) % 3;
        this.sound('tone' + s.mirrorTurns);
        if (s.mirrorTurns === 2) {
          this._mark(k);
          this.sound('solve');
        }
        return this.toast(
          this._flag(k) ? 'El rayo ilumina el fragmento' : 'El rayo gira',
          'Sigue su reflejo en el suelo.'
        );
      }
      if (e.type === 'block')
        return this.toast('Sigue el carril', 'Camina contra el costado exterior del bloque para empujarlo.');
      if (e.type === 'plate') {
        this.toast(
          e.done ? 'La placa está activa' : 'Una hendidura en la roca',
          e.done ? 'La raíz permanece iluminada.' : 'Sigue el carril hasta el bloque.'
        );
        return;
      }
      if (k === 'seal') {
        if (!this._flag('blockW') || !this._flag('blockE'))
          return this._note(
            'Dos raíces apagadas',
            'Encaja los bloques de ambas galerías en sus placas. Cada empujón los acerca por el carril.'
          );
        this._mark(k);
        this.sound('solve');
        this.toast(
          'Puerta abierta',
          'Los cristales pulsan más allá. Cruza mientras se apagan o usa una esquiva.'
        );
        return;
      }
      if (k === 'trap') {
        this.toast('Escucha la piedra', 'Cruza entre pulsos o esquiva el destello.');
        return;
      }
      if (k === 'summon') {
        if (this._flag(k)) {
          this.toast('La cámara del Eco', s.objective);
          return;
        }
        this._mark(k);
        s.arenaRound = 0;
        s.encounterTime = 0;
        s.checkpoint = { x: 0, z: -70 };
        s.invulnerable = 2;
        this.sound('wave');
        const guardian = s.enemy.find((enemy) => enemy.type === 'guardian');
        guardian.active = true;
        this._discoverCreature(guardian);
        return;
      }
      if (e.type === 'mechanism') {
        if (!this._flag('waves')) {
          this.toast('Resonador sellado', s.objective);
          return;
        }
        this._mark(k);
        this.sound('solve');
        this.toast(
          'El resonador despierta',
          this._flag('resW') && this._flag('resE')
            ? 'La cámara queda en silencio. Acércate al Eco.'
            : 'Su gemelo aguarda al otro lado.'
        );
        return;
      }
      if (k === 'echo') {
        if (!this._flag('resW') || !this._flag('resE')) {
          this.toast('El Eco duerme', s.objective);
          return;
        }
        if (!this._flag('quiz')) {
          const missing = ['moonShard', 'riverShard', 'sunShard'].find((id) => !this._flag(id));
          if (missing) return this.toast('Falta un fragmento', this._get(missing).label);
          Regions.mural(this);
        } else if (!this._flag('unlockecho')) Regions.unlock(this, 'echo');
        else this._decision();
      }
    }
    _survey(q, id) {
      const s = this.state;
      const progress = () => (s.surveys[q.id] ||= { sites: [], interpreted: false, reward: null });
      const site = q.sites.find((p) => p.id === id);
      if (site) {
        const p = progress();
        if (has(p.sites, id)) {
          if (this._surveyRest(q, p.reward) === id) {
            s.checkpoint = { x: site.x, z: site.z + 1.4 };
            s.health = this.maxHealth;
            s.lampCharge = 100;
            this.sound('rest');
            this.toast('Punto de descanso', site.name);
            return;
          }
          return this._note(site.name, site.record, q.title);
        }
        if (site.light && !s.lantern)
          return this._note(
            site.name,
            'Hay surcos demasiado finos para verlos a simple vista. Enciende la linterna y acerca el haz. El diario guarda las referencias para volver a los otros puntos de esta investigación.',
            q.title
          );
        if (site.id === 'paredeco') this.sound('tone0');
        this._open(
          site.name,
          site.detail,
          site.choices,
          (i) => {
            if (i !== site.answer) {
              this.sound('fail');
              this.toast('Hace falta otra observación', 'Vuelve a examinar el indicio.');
              return;
            }
            add(p.sites, id);
            this._mark(id);
            this.sound('page');
            this._note(
              'Anotación de campo',
              site.record +
                (p.sites.length === 3
                  ? ' Ya puedes regresar a ' + q.base[0].toLowerCase() + ' para interpretar el conjunto.'
                  : ''),
              q.title + ' · ' + p.sites.length + ' / 3'
            );
          },
          q.title,
          'puzzle'
        );
        return;
      }
      const previous = s.surveys[q.id];
      if (!previous) {
        this._open(
          q.title,
          q.intro + ' ' + q.directions,
          ['Abrir una página de campo', 'Dejarlo para después'],
          (i) => {
            if (i === 0) {
              progress();
              this.sound('page');
              this.toast('Investigación anotada', 'Consulta las referencias de Itzel en Pistas.');
            }
          },
          'Investigación de campo',
          'note'
        );
        return;
      }
      if (previous.reward !== null)
        return this._note(q.title, q.results[previous.reward], 'Investigación completada');
      if (previous.sites.length < 3) {
        const missing = q.sites.filter((p) => !has(previous.sites, p.id)).map((p) => p.name);
        return this._note(
          q.title,
          q.intro + ' ' + q.directions + ' Aún por estudiar · ' + missing.join(' · ') + '.',
          previous.sites.length + ' de 3 indicios'
        );
      }
      const decide = () =>
        this._open(
          q.title,
          q.decision,
          q.choices,
          (i) => {
            previous.reward = i;
            this._mark(q.id);
            const rest = q.sites.find((p) => p.id === this._surveyRest(q, i));
            if (rest) {
              s.checkpoint = { x: rest.x, z: rest.z + 1.4 };
              s.health = this.maxHealth;
              s.lampCharge = 100;
            }
            this.sound('solve');
            const prize = SURVEYS.every((survey) => this._flag(survey.id))
              ? ' Tu linterna alumbra ahora en turquesa.'
              : '';
            this._note('Expediente de campo', q.results[i] + prize, q.title + ' · Completa');
          },
          'Una decisión de Aruna',
          'choice'
        );
      if (previous.interpreted) return decide();
      this._open(
        q.title,
        q.question,
        q.answers,
        (i) => {
          if (i !== q.answer) {
            this.sound('fail');
            this.toast('El croquis queda incompleto', 'Compara las tres anotaciones en el diario.');
            return;
          }
          previous.interpreted = true;
          decide();
        },
        'Interpretación del cuaderno',
        'puzzle'
      );
    }
    _surveyRest(q, reward) {
      if (q.id === 'tejedoras' && reward === 0) return 'abrigo';
      if (q.id === 'cauce' && reward === 1) return 'juncal';
      if (q.id === 'firma' && reward === 0) return 'ultimocalco';
      return '';
    }
    _readNote(k) {
      const s = this.state;
      const notes = {
        first: [
          'El diario de la abuela',
          '«La montaña no esconde su tesoro, lo pregunta». La frase es de Itzel. Al margen hay un dibujo de la piedra de la polilla. Abre el diario y busca la piedra donde se posó la polilla.'
        ],
        trail: [
          'Croquis del páramo',
          'El mapa de Itzel sitúa un observatorio al sur, otro al oeste y el último en el filo norte. Une las estrellas para obtener sus piezas. Cruza el barranco por el tronco del centro. Si entre los frailejones sientes pasos ajenos, vuelve la mirada para detener a la Madremonte.'
        ],
        field1: [
          'Margen del herbario',
          'Bajo un frailejón hay fibras rojas, como las de la ruana de Itzel. «Aquí dejé dos voces. Sólo las verás bajo la linterna». El primer dibujo está al levante y el último, al poniente del filo.'
        ],
        shore: [
          'Cuaderno de ribera',
          'La rueda de la orilla descubre las piedras. Salta hasta la segunda rueda en la isla. Al girarla, la balsa flotará sobre el canal.'
        ],
        doorway: [
          'La libreta de las raíces',
          'Las piedras pesadas corren por carriles. Camina contra el costado de cada bloque hasta que encaje en su placa. Salta sobre el de poniente para alcanzar la piedra tallada. Bajo la segunda raíz, un sello espera tu mano. Más adentro, los cristales golpean el suelo siguiendo el mismo pulso.'
        ],
        relief: [
          'Inscripción de las tres voces',
          'En la piedra, Itzel dibujó a Bachué junto a la laguna de Iguaque. Al lado de Chiminigagua trazó un rayo de luz. La silueta del Mohán acompaña a los pescadores del río. Sus fragmentos encajan en el mural del fondo.'
        ]
      };
      const n = notes[k];
      if (!n) return;
      add(s.pages, k);
      this._mark(k);
      this.sound('page');

      const leads = {
        trail: ' Un telar al oeste de esta ladera guarda una ruta de las tejedoras.',
        shore: ' La mesa de aforos al este del embarcadero conserva otro croquis.',
        doorway:
          ' En la galería occidental, junto a la entrada, quedó la mesa donde Itzel preparaba sus calcos.'
      };
      this._note(n[0], n[1] + (leads[k] || ''), 'Página de campo · Itzel Mendoza');
    }
    _observatory(k) {
      return Regions.trace(this, k);
    }
    _stars() {
      return Regions.wheel(this);
    }
    _decision() {
      const s = this.state,
        all = s.memories.length === MEMORIES.length;
      const choices = [
        'Devolver el Eco a la montaña',
        'Conservar el Eco',
        all ? 'Reunir las seis voces' : 'Volver por las memorias'
      ];
      this._vision(
        'umbral',
        choices,
        (i) => {
          if (i === 2 && !all) {
            this._open(
              'Los caminos del recuerdo',
              'Las llaves conservan abiertos los pasos. Hay dos memorias ocultas en cada región. Enciende la linterna para verlas.',
              ['Volver al páramo', 'Volver a la laguna', 'Explorar la cueva'],
              (j) => {
                if (j < 2) this._enter(j + 1);
              },
              'Regresar por el sendero',
              'travel'
            );
            return;
          }
          const id = ['devolver', 'guardar', 'reunir'][i];
          this._open(
            'La última página',
            this._endingData(id).promise,
            ['Sellar esta decisión', 'Seguir pensando'],
            (j) => {
              if (j === 1) return this._decision();
              s.ended = id;
              s.decision = id;
              add(s.endings, id);
              s.finished = true;
              this.sound('ending');
              this.save();
              this.emit('ending', this._endingData(id));
            },
            'Una decisión de Aruna',
            'choice'
          );
        },
        'Bachué · El encuentro final',
        ' Llevas ' + s.memories.length + ' de 6 memorias.'
      );
    }
    _endingData(id) {
      const words = {
        devolver: [
          'El canto de la montaña',
          'Aruna devuelve el Eco a la laguna. La polilla se despide rozándole la mejilla y vuela hasta unirse a las luces del agua. En cada orilla, una familia vuelve a oír su propia voz. Aruna guarda en el cuaderno el hilo rojo que le dejó Itzel.',
          'Vas a confiar las voces a la montaña.'
        ],
        guardar: [
          'El peso del oro',
          'Aruna cierra las manos sobre el Eco. La polilla de Itzel se recoge entre sus dedos y su luz se apaga poco a poco. En la ciudad todos quieren oír las voces. Una noche Aruna intenta tararear la canción de su abuela y le falta la última nota.',
          'Vas a llevar el Eco contigo, lejos de la laguna.'
        ],
        reunir: [
          'Donde vuelven las voces',
          'Aruna enlaza las seis memorias. La polilla atraviesa las raíces y se posa sobre el corazón de Itzel. Su luz vuelve a ella. La abuela sale viva de la cámara y abraza a Aruna. Mientras bajan juntas a la laguna, cada una canta un verso de su canción.',
          'Vas a enlazar los seis recuerdos y escuchar la voz que falta.'
        ]
      };
      const [title, text, promise] = words[id] || words.devolver;
      return { id, title, text, promise };
    }
    _hintLines() {
      const s = this.state,
        k = s.target && s.target.id;
      const byTarget = {
        first: [
          'Sobre una piedra quedó el diario del campamento.',
          'Acércate a la primera nota frente a ti.',
          'Camina al norte hasta el cuaderno y usa la acción de interacción.'
        ],
        practice: [
          'La tinta de Itzel cambia con la luz.',
          'Busca la piedra junto a la polilla, al noreste de la fogata.',
          'Con el diario cerrado, enciende la linterna y examina la piedra de la polilla.'
        ],
        dawn: ['Observa el amanecer.', 'La respuesta está donde nace el sol.', 'Elige Oriente.'],
        exit0: [
          'La niebla se abre tras la estela.',
          'El primer paso de montaña está al norte del campamento.',
          'Examina el arco al norte de la estela y elige Continuar el viaje.'
        ],
        trail: [
          'Itzel dejó su croquis al principio del camino.',
          'Desde la entrada sigue recto hacia el norte.',
          'Acércate al cuaderno de la primera ladera y ábrelo.'
        ],
        mothRun: [
          'La polilla vuela entre las carpas.',
          'Síguela corriendo hasta que se pose.',
          'Cuando la alcances, da un salto con el botón de esquiva.'
        ],
        seed: [
          'La primera pieza duerme en las estrellas.',
          'Toca la luz que palpita.',
          'Sigue el contorno hasta cerrarlo.'
        ],
        spiral: [
          'Busca el observatorio al oeste.',
          'Sigue la luz desde el centro.',
          'Une sus estrellas para sacar la espiral.'
        ],
        wing: [
          'Cruza el barranco por el tronco central.',
          'Busca el observatorio en el filo oriental.',
          'Sigue cada destello para dibujar las alas.'
        ],
        stars: [
          'El cielo cuenta un crecimiento.',
          'Lo enterrado despierta, gira y vuela.',
          'Traza Semilla → Espiral → Ave.'
        ],
        exit1: [
          'La niebla descubre un descenso.',
          'Busca el arco más allá del círculo de estrellas.',
          'Desde el círculo avanza hacia el norte, interactúa con el paso y elige Continuar el viaje.'
        ],
        shore: [
          'Busca las huellas de Itzel en la orilla.',
          'Su libreta descansa al norte de donde llegaste.',
          'Lee el cuaderno de ribera en el sendero central antes de visitar las compuertas.'
        ],
        west: [
          'La rueda de madera controla la poza.',
          'Búscala en la orilla sur.',
          'Gira la rueda para descubrir las piedras.'
        ],
        east: [
          'La segunda rueda está en la isla.',
          'Apunta a la isla desde la última piedra.',
          'Gira la rueda para poner la balsa a flote.'
        ],
        raft: [
          'Los juncos crecen al norte.',
          'La balsa espera en el borde de la isla.',
          'Sube a la balsa con la acción de interacción.'
        ],
        reeds: [
          'Los juncos y las campanas están juntos.',
          'Escucha las cuatro notas y mira cuál se enciende.',
          'Puedes volver a tocar los juncos antes de empezar tu turno.'
        ],
        voiceTrue: [
          'Dos voces se oyen en la ribera.',
          'Sigue la polilla cuando sus alas brillen.',
          'Toca la voz occidental junto a los juncos.'
        ],
        moonShard: [
          'Hay una piedra tallada en lo alto.',
          'El bloque se alinea con tu fragmento.',
          'Salta sobre el bloque de poniente y recoge la pieza.'
        ],
        mirror: [
          'El cuarzo refleja la luz.',
          'Hay un fragmento al lado derecho del espejo.',
          'Gira el espejo hasta iluminar el fragmento.'
        ],
        exit2: [
          'El agua desvela una hendidura en la montaña.',
          'Regresa al centro del sendero y sigue al norte desde las campanas.',
          'Examina el arco en el extremo norte y elige Continuar el viaje.'
        ],
        doorway: [
          'Hay un cuaderno al pie de la galería.',
          'Sigue unos pasos al norte de la entrada.',
          'Examina la libreta de las raíces en el centro del camino.'
        ],
        blockW: [
          'La piedra sigue un surco.',
          'La placa está hacia el centro de la galería.',
          'Sitúate al oeste del bloque y camina hacia la placa.'
        ],
        blockE: [
          'Hay dos raíces en la puerta.',
          'Repite la maniobra en la galería oriental.',
          'Empuja desde el extremo oriental caminando hacia el centro de la galería.'
        ],
        seal: [
          'Las raíces llegan a un umbral.',
          'Comprueba que ambas placas estén encendidas.',
          'Interactúa con la puerta situada tras la segunda placa.'
        ],
        summon: [
          'La montaña espera más allá del umbral.',
          'Cruza el pulso de cristal cuando se apague y sigue por el centro.',
          'Desde la última lumbre, acércate al altar y toca la piedra para despertar al Guardián.'
        ],
        resW: [
          'El Guardián responde al eco de la piedra.',
          'Busca el resonador del lado donde cae el sol.',
          'Tras tocar las tres luces, ve al oeste de la cámara y activa el resonador.'
        ],
        resE: [
          'Hace falta otra voz para abrir la coraza.',
          'El segundo resonador está en el lado del amanecer.',
          'Activa el resonador oriental. Los dos juntos despiertan el mural del Eco.'
        ],
        echo: [
          'El diario conserva los nombres.',
          'Relaciona a Bachué con su laguna, a Chiminigagua con la luz y al Mohán con los ríos.',
          'Une cada fragmento al paisaje cuyo relieve completa.'
        ]
      };
      if (s.level === 0 && this._flag('first') && !this._flag('openJournal'))
        return [
          'El diario lleva la marca de Itzel.',
          'Abre el cuaderno que acabas de encontrar.',
          'Abre el mapa con el botón del diario.'
        ];
      if (k?.startsWith('chord'))
        return [
          'Tres cristales conducen la luz.',
          'Salta sobre el cristal señalado por la polilla.',
          'Quédate sobre el cristal al aterrizar hasta que suene su nota.'
        ];
      if (k === 'practice' && this._flag('practice'))
        return [
          'Las alas de la polilla marcan el ritmo.',
          'Prueba tu paso de esquiva a pocos metros de la piedra.',
          'Acércate a la polilla y salta junto a ella.'
        ];
      if (k === 'exit0' && this.practiceOnly)
        return [
          'Has completado las notas de práctica.',
          'Sigue hasta el arco norte.',
          'Examina el arco y elige Regresar a la expedición.'
        ];
      if (k === 'arenaLight')
        return [
          'Las ondas nacen a los pies del Guardián.',
          'Cruza cada anillo con una esquiva y sal de las marcas que anuncian roca.',
          'Sigue la polilla y pisa la luz dorada en cada ronda. Al tocar la tercera se abrirá la coraza.'
        ];
      if (k === 'echo' && this._flag('quiz'))
        return [
          'Bachué espera junto a las tres llaves.',
          'Regresa al Eco, en el fondo de la cámara.',
          'Examina el Eco y escoge tu decisión. Si faltan fragmentos puedes volver a buscarlos.'
        ];
      return (
        byTarget[k] || [
          'Sigue la marca de tu objetivo.',
          'La brújula te orienta hacia el siguiente hito.',
          'Acércate a ' + (s.target ? s.target.label : 'la marca') + ' y usa el botón de interacción.'
        ]
      );
    }
    hint() {
      this.state.hintStep = Math.min(3, this.state.hintStep + 1);
      this.save();
      return { step: this.state.hintStep, text: this._hintLines()[this.state.hintStep - 1] };
    }
    journal() {
      const s = this.state,
        visited = s.visited[s.level],
        lines = this._hintLines();
      const reached = Math.max(s.level, ...Object.keys(s.visited).map(Number));
      const clues = LORE.slice(0, reached + 1).map(([title, text]) => ({ title, text }));
      for (const [title, text] of Object.entries(s.fieldNotes)) clues.push({ title, text, author: 'itzel' });
      const extra = {
        seed: ['Semilla', 'El primer trazo guarda un bosque bajo tierra.'],
        spiral: ['Espiral', 'El segundo gira al brotar.'],
        wing: ['Ave', 'El último alza el vuelo.'],
        shore: ['Compuertas', 'La primera rueda descubre las piedras. La segunda pone a flote la balsa.'],
        reeds: [
          'Canción de los juncos',
          'Cuatro voces de bronce junto al agua. Toca los juncos para volver a oírlas.'
        ],
        relief: ['Los tres vínculos', 'Bachué e Iguaque. Chiminigagua y la luz. El Mohán y los ríos.']
      };
      Object.entries(extra).forEach(([k, [title, text]]) => {
        if (this._flag(k)) clues.push({ title, text });
      });
      for (const q of SURVEYS) {
        const record = s.surveys[q.id];
        if (!record) {
          const entry = ['', 'trail', 'shore', 'doorway'][q.level];
          if (this._flag(entry))
            clues.push({
              title: 'Al margen del croquis · ' + q.title,
              text:
                'Itzel dejó un expediente en el punto marcado «' +
                q.base[0] +
                '», al ' +
                (q.base[1] < 0 ? 'oeste' : 'este') +
                ' de la entrada. Puedes investigarlo mientras recorres la región.',
              author: 'itzel'
            });
          continue;
        }
        clues.push({
          title: q.title + ' · ' + record.sites.length + '/3',
          text: q.intro + ' ' + q.directions,
          author: 'itzel'
        });
        for (const p of q.sites)
          if (has(record.sites, p.id)) clues.push({ title: p.name, text: p.record, author: 'aruna' });
        if (record.reward !== null)
          clues.push({ title: 'Informe · ' + q.title, text: q.results[record.reward], author: 'aruna' });
      }
      s.visions.forEach((id) => {
        if (VISIONS[id])
          clues.push({ title: 'Visión · ' + VISIONS[id][0], text: VISIONS[id][1], author: 'aruna' });
      });
      const offeringEntries = Object.entries(s.offeringChoices);
      for (const [id, choice] of offeringEntries) {
        const place = { gold1: 'el páramo', gold2: 'la ribera', gold3: 'la cueva' }[id];
        clues.push({
          title: 'Apunte de Aruna · ' + place,
          text:
            choice === 'dibujar'
              ? '«Copié sus bordes hasta aprenderlos de memoria. Cuando guardé el lápiz, la figura seguía donde otras manos la habían dejado».'
              : '«Guardé la figura en mi mochila. Al caminar la oigo golpear contra la hebilla y vuelvo a preguntarme de quién era».',
          author: 'aruna'
        });
      }
      const last = offeringEntries.at(-1);
      let handwriting = { style: 'cartografa', description: 'El trazo fino de una cartógrafa.' };
      if (last)
        handwriting =
          last[1] === 'dibujar'
            ? {
                style: 'abierta',
                description: 'Aruna deja espacio entre las palabras, como en sus dibujos de campo.'
              }
            : { style: 'apretada', description: 'Aruna recoge las letras en renglones estrechos.' };
      if (s.decision) {
        const finalInk = {
          devolver: ['serena', 'La letra se abre en el margen, serena después de devolver el Eco.'],
          guardar: ['apretada', 'La última página termina en una letra pequeña y entrecortada.'],
          reunir: ['compartida', 'Las letras de Aruna e Itzel se alternan en la última página.']
        }[s.decision];
        if (finalInk) handwriting = { style: finalInk[0], description: finalInk[1] };
      }
      const markers = s.entities
        .filter(
          (e) =>
            (e.type !== 'memory' || e.done || e.revealed) &&
            (e.type !== 'bridge' || e.done) &&
            visited.some((p) => dist(p, e) < 11)
        )
        .map((e) => ({ id: e.id, x: e.x, z: e.z, type: e.type, label: e.label, done: e.done }));
      if (
        (s.level === 1 && s.surveys.tejedoras?.reward === 1) ||
        (s.level === 3 && s.surveys.firma?.reward === 1)
      ) {
        for (const e of s.entities.filter((e) => e.type === 'memory' && !e.done))
          markers.push({
            id: 'busca' + e.id,
            type: 'search',
            x: e.x - 3,
            z: e.z + 3,
            label: 'Zona de escucha'
          });
      }
      for (const q of SURVEYS.filter((q) => q.level === s.level)) {
        const p = s.surveys[q.id];
        if (!p) continue;
        const shelter = this._surveyRest(q, p.reward),
          marker = markers.find((m) => m.id === shelter);
        if (marker) {
          marker.type = 'camp';
          marker.label = 'Refugio · ' + marker.label;
        }
      }
      if (s.level === 2 && s.discoveredBeasts.includes('mohan'))
        markers.push({ id: 'danger', type: 'danger', label: 'Aguas del Mohán', x: 0, z: -26 });
      if (s.level === 3 && visited.some((p) => Math.abs(p.z + 47) < 10))
        markers.push({ id: 'danger', type: 'danger', label: 'Pulsos de cristal', x: 0, z: -47 });
      return {
        map: {
          level: s.level,
          name: s.location,
          bounds: s.bounds,
          visited: visited.map((p) => ({ ...p })),
          markers,
          player: { x: s.x, z: s.z, angle: s.angle }
        },
        clues,
        handwriting,
        bestiary: CREATURES.map(([id, name, legend, weakness]) => {
          const found = id === 'moth' || s.discoveredBeasts.includes(id);
          return {
            id,
            found,
            name: found ? name : '?',
            legend: found ? legend : '',
            attack: found ? ATTACKS[id] : '',
            weakness: found ? weakness : ''
          };
        }),
        memories: MEMORIES.map(([id, title, text]) => ({
          id,
          title: has(s.memories, id) ? title : 'Memoria por encontrar',
          text: has(s.memories, id) ? text : 'La luz de la linterna descubre sus rastros.',
          found: has(s.memories, id)
        })),
        inventory: { keys: [...s.keys], offerings: s.offerings, pages: s.pages.length },
        hint: {
          step: s.hintStep,
          text: s.hintStep
            ? lines[s.hintStep - 1]
            : 'Las notas guardan tres pistas, de menor a mayor detalle.'
        }
      };
    }
  }
  Object.assign(AndesGame,{coves:Regions.coves, stones:Regions.stones, terrainAt:Regions.terrainAt});
  AndesGame.MEMORY_COUNT = MEMORIES.length;
  AndesGame.LEVELS = TITLES;
  host.AndesGame = AndesGame;
  if (typeof module !== 'undefined' && module.exports) module.exports = AndesGame;
})(typeof window !== 'undefined' ? window : globalThis);
