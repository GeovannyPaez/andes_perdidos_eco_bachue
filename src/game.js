/* Andes Perdidos · simulación independiente del render y de la interfaz. */
(function (host) {
  'use strict';
  const SAVE_KEY = 'andes-perdidos.expedicion.v1';
  const TITLES = ['El diario de la abuela', 'El páramo', 'La laguna sagrada', 'La cueva del Guardián'];
  const SYMBOLS = ['Ave', 'Semilla', 'Espiral'];
  const STAR_ORDER = [1, 2, 0];
  const TONES = ['Grave', 'Media', 'Aguda'];
  const MELODY = [0, 2, 1, 0];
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
      'En el campamento, las polillas vuelan alrededor de la luz de Itzel.',
      'Es inofensiva. Acércate para practicar una esquiva.'
    ],
    [
      'madremonte',
      'Madremonte',
      'En relatos del folclor colombiano, cuida el monte y las aguas. Sus apariencias y sus historias varían de región en región.',
      'Aquí avanza si le das la espalda. Mírala de frente o ilumínala. Las estelas apaciguan el sendero.'
    ],
    [
      'mohan',
      'El Mohán',
      'En la tradición oral de varias regiones colombianas, el Mohán está vinculado a los ríos, la pesca y las profundidades.',
      'Las ondas anuncian su salida. Aléjate de la espuma antes de que emerja.'
    ],
    [
      'patasola',
      'La Patasola',
      'Figura de una sola pierna que habita montes y caminos en distintas tradiciones orales colombianas.',
      'Aquí su canto confunde los pasos durante unos instantes. La luz de Aruna disipa el efecto.'
    ],
    [
      'guardian',
      'Guardián de la Montaña',
      'Itzel dibujó un coloso de raíces y piedra. Este guardián pertenece a la historia de Aruna.',
      'Cruza las ondas con una esquiva. Cuando ceda su coraza, enciende ambos resonadores.'
    ]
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
  const QUESTIONS = [
    ['¿En qué laguna sitúa el diario la aparición de Bachué?', ['Iguaque', 'Guatavita', 'La Cocha'], 0],
    ['¿A quién asocia el diario con el origen de la luz?', ['Al Mohán', 'A Chiminigagua', 'A la Patasola'], 1],
    [
      '¿Cuál de estas figuras está ligada a los ríos y a la pesca?',
      ['La Patasola', 'Madremonte', 'El Mohán'],
      2
    ]
  ];
  const VISIONS = {
    tierra: [
      'La llave de Tierra',
      'La Madremonte se detiene. En la niebla aparece una mujer con un niño de la mano. Es Bachué. Recoge un terrón y lo abre para mostrarle a Aruna una raíz viva. «Tu abuela sabía mirar así», le dice. Cuando la bruma se alza, queda una llave tibia en la tierra.'
    ],
    agua: [
      'La llave de Agua',
      'Al apagarse la última campana, Bachué se arrodilla en la orilla. Dibuja a Itzel en el agua con un dedo. «Cuando llegó, me preguntó qué podía llevarse. Después aprendió a preguntar qué podía cuidar». El retrato se deshace y una llave clara queda en la palma de Aruna.'
    ],
    memoria: [
      'La llave de Memoria',
      'El pecho de piedra se abre. Bachué sale a la luz con una llave en la mano. Dentro suenan un telar, una risa y el nombre de una quebrada. «Reconoces a tu abuela porque una voz te enseñó a escucharla», dice. Aruna baja la linterna para oír mejor.'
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
      ['west', 'sluice', 'Compuerta de poniente', -20, -32],
      ['east', 'sluice', 'Compuerta de levante', 21, -38],
      ['herb2', 'heart', 'Corazón de agua', 9, -23],
      ['reflection', 'altar', 'Piedra de los reflejos', -1, -43],
      ['bridge', 'bridge', 'Puente de los reflejos', 0, -51],
      ['gold2', 'offering', 'Ofrenda de ribera', 26, -67],
      ['reeds', 'note', 'La canción de los juncos', -17, -62],
      ['m4', 'memory', 'Un lugar en la balsa', -25, -80],
      ['fire2b', 'camp', 'Refugio del manantial', -6, -71],
      ['bells', 'chime', 'Campanas de la orilla', 11, -82],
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
      ['seal', 'gate', 'Puerta de las dos raíces', 0, -42],
      ['trap', 'crystal', 'Umbral de las piedras cantoras', 0, -47],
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
      flags: {},
      visited: {},
      checkpoint: { x: 0, z: 5 },
      time: 0,
      stageTime: 0,
      lantern: false,
      ended: '',
      decision: '',
      hintStep: 0,
      hintTarget: '',
      encounterTime: 0,
      west: 2,
      east: 2,
      starInput: [],
      toneInput: [],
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
      this.active = true;
      this._mount();
      for (const [key, id] of [
        ['Tierra', 'tierra'],
        ['Agua', 'agua'],
        ['Memoria', 'memoria']
      ]) {
        if (has(this.state.keys, key)) add(this.state.visions, id);
      }
      this.emit('level', { level: p.level, location: TITLES[p.level] });
      if (p.ended) this.emit('ending', this._endingData(p.ended));
      return true;
    }
    setLevel(level) {
      if (!raw[level]) return;
      this.active = true;
      if (level >= 2) add(this.state.keys, 'Tierra');
      if (level >= 3) add(this.state.keys, 'Agua');
      this._enter(level);
    }
    _enter(level) {
      Object.assign(this.state, {
        level,
        x: 0,
        z: 5,
        angle: 0,
        checkpoint: { x: 0, z: 5 },
        stageTime: 0,
        ended: '',
        hintStep: 0,
        hintTarget: ''
      });
      this._mount();
      this.save();
      this.emit('level', { level, location: TITLES[level] });
    }
    _mount() {
      const s = this.state;
      this.dialog = null;
      this.timers = { save: 0, cast: 0, step: 0, rock: 0, hazard: 0, dodge: 0, effect: 0 };
      Object.assign(s, {
        location: TITLES[s.level],
        region: '',
        objective: '',
        moving: false,
        running: false,
        invulnerable: 1,
        dodge: 0,
        confused: 0,
        entities: raw[s.level].map((e) => entity(...e)),
        enemy: [],
        rocks: [],
        bossWave: 0,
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
          ['mohan', 7, -39],
          ['patasola', -17, -66]
        ],
        [['guardian', 0, -85]]
      ];
      s.enemy = enemies[s.level].map(([type, x, z]) => ({ type, x, z, angle: 0, active: type !== 'guardian' }));
      for (const e of s.entities) {
        if (e.type === 'gate') {
          for (const side of [-1, 1]) s.collision.push({ x: e.x + side * 1.75, z: e.z, r: 0.96 });
        } else if (SOLID_RADIUS[e.type]) {
          s.collision.push({ id: e.id, x: e.x, z: e.z, r: SOLID_RADIUS[e.type] });
        }
      }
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
    }
    _open(title, text, choices, callback, kicker = 'Diario de Itzel', kind = 'note') {
      const data = { title, text, choices, kicker, kind };
      this.dialog = { data, callback };
      Object.assign(this.state, { moving: false, running: false, inDialog: true });
      this.emit('dialog', data);
    }
    _vision(id, choices, callback, kicker, extra = '') {
      const [title, passage] = VISIONS[id];
      const text = passage + extra;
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
      }
      const next = this._objective();
      s.objective = next[0];
      s.target = this._get(next[1]) || null;
      if (next[0] !== s.hintTarget) {
        s.hintTarget = next[0];
        s.hintStep = 0;
      }
      const nearest = s.entities
        .filter((e) => !e.hidden && e.type !== 'bridge' && dist(s, e) <= 3.2)
        .sort((a, b) => dist(s, a) - dist(s, b));
      s.nearby = nearest[0] || null;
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
      if (s.level === 0) {
        if (!f('first')) return ['Lee el diario de tu abuela', 'first'];
        if (!f('openJournal')) return ['Abre el diario con J o Tab', 'first'];
        if (!f('practice')) return ['Ilumina la piedra de la polilla', 'practice'];
        if (!f('practiceDodge')) return ['Esquiva junto a la polilla', 'practice'];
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
          if (!f(id)) return ['Lee el observatorio del ' + label, id];
        if (!f('stars')) return ['Ordena el cielo en el círculo de estrellas', 'stars'];
        return ['Desciende hacia la laguna', 'exit1'];
      }
      if (s.level === 2) {
        if (!f('shore')) return ['Lee el cuaderno de ribera', 'shore'];
        if (!f('reflection')) {
          if (s.west !== 0) return ['Regula la compuerta de poniente', 'west'];
          if (s.east !== 1) return ['Regula la compuerta de levante', 'east'];
          return ['Alinea los reflejos para tender el puente', 'reflection'];
        }
        if (!f('reeds')) return ['Cruza el puente y escucha los juncos', 'reeds'];
        if (!f('bells')) return ['Repite el canto en las campanas', 'bells'];
        return ['Alcanza el paso de la cueva', 'exit2'];
      }
      if (!f('doorway')) return ['Lee la libreta de las raíces', 'doorway'];
      if (!f('blockW')) return ['Empuja el bloque occidental hasta su placa', 'blockW'];
      if (!f('blockE')) return ['Empuja el bloque oriental hasta su placa', 'blockE'];
      if (!f('seal')) return ['Abre la puerta de las dos raíces', 'seal'];
      if (!f('summon')) return ['Cruza los pulsos y despierta al Guardián', 'summon'];
      if (!f('waves')) return ['Resiste las ondas del Guardián', 'summon'];
      if (!f('resW')) return ['Enciende el resonador occidental', 'resW'];
      if (!f('resE')) return ['Enciende el resonador oriental', 'resE'];
      if (!f('quiz')) return ['Responde a las tres voces del Eco', 'echo'];
      return ['Decide el destino del Eco', 'echo'];
    }
    _walk(x, z) {
      const s = this.state,
        b = s.bounds;
      x = clip(x, b.minX, b.maxX);
      z = clip(z, b.minZ, b.maxZ);
      if (s.level === 2 && z < -47.5 && z > -54.5 && (!this._flag('reflection') || Math.abs(x) > 3.7)) return;
      if (s.level === 3 && !this._flag('seal') && z < -42.5) return;
      if (
        s.level === 3 &&
        this._flag('summon') &&
        !this._flag('waves') &&
        (z > -63 || Math.hypot(x, z + 85) > 30)
      )
        return;
      for (const c of s.collision) {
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
        speed = 13;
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
      this._creatures(elapsed);
      s.trapPulse = s.level === 3 ? (1 + Math.sin(s.stageTime * 2.5)) / 2 : 0;
      if (s.trapPulse > 0.79 && Math.abs(s.z + 47) < 2.3 && s.dodge <= 0) this.hit(1, 'Pulso de cristal');
      this._refresh();
      this.timers.save += elapsed;
      if (this.timers.save >= 4) {
        this.save();
        this.timers.save = 0;
      }
    }
    _creatures(dt) {
      const s = this.state,
        [factor] = DIFFICULTY[this.settings.difficulty] || DIFFICULTY.normal;
      s.tension = 0;
      for (const e of s.enemy) {
        const d = dist(s, e),
          vx = (s.x - e.x) / Math.max(0.01, d),
          vz = (s.z - e.z) / Math.max(0.01, d);
        if (e.type === 'moth') {
          e.x = 4 + Math.sin(s.time) * 1.6;
          e.z = -8 + Math.cos(s.time * 0.7);
        }
        if (e.type === 'madremonte') {
          const looking = -vx * Math.sin(s.angle) + vz * Math.cos(s.angle) > 0.48;
          e.active = !this._flag('stars') && !looking && !(s.lantern && d < 8) && d < 30;
          if (e.active && d > 1) {
            e.x += vx * dt * factor * 1.85;
            e.z += vz * dt * factor * 1.85;
            e.angle = Math.atan2(vx, -vz);
          }
          if (e.active && d < 1.9) this.hit(1, 'Madremonte');
          if (!this._flag('stars') && d < 12) s.tension = 0.7;
        }
        if (e.type === 'mohan') {
          const phase = (s.stageTime * factor) % 9;
          e.active = phase > 6.8;
          if (phase < 0.4 || !Number.isFinite(e.targetX)) {
            e.targetX = Math.abs(s.z + 40) < 14 ? s.x : 5 + 12 * Math.sin(s.time * 0.3);
            e.targetZ = Math.abs(s.z + 40) < 14 ? s.z : -40;
          }
          e.x = e.targetX;
          e.z = e.targetZ;
          e.warning = phase > 4 && !e.active;
          if (e.warning && dist(s, e) < 7 && !e.warned) {
            e.warned = true;
            this.toast('Ondas en el agua', 'El Mohán va a emerger.');
            this.sound('splash');
          }
          if (phase < 4) e.warned = false;
          if (e.active && dist(s, e) < 2.7 * factor) this.hit(1, 'El Mohán');
        }
        if (e.type === 'patasola') {
          e.active = Math.sin(s.stageTime * 0.9 * factor) > 0.7 && !this._flag('bells');
          if (e.active && !e.sang && d < 14 * factor && !s.lantern && s.surveys.cauce?.reward !== 0) {
            s.confused = 2.4;
            e.sang = true;
            this.sound('song');
            this.toast('Canto de la Patasola', 'Los pasos se invierten. Enciende la linterna.');
          }
          if (!e.active) e.sang = false;
        }
        if (e.type === 'guardian') this._guardian(dt * factor, e);
      }
    }
    _guardian(dt, e) {
      const s = this.state;
      e.active = this._flag('summon') && !this._flag('quiz');
      if (!e.active) return;
      s.tension = 0.88;
      if (this._flag('waves') && this._flag('resW') && this._flag('resE')) {
        s.bossWave = 0;
        s.rocks = [];
        return;
      }
      const prev = s.encounterTime;
      s.encounterTime += dt;
      const cycle = this._flag('waves') ? 6.4 : 4.8;
      let phase = s.encounterTime % cycle;
      if (phase < prev % cycle) {
        this.sound('wave');
        this.toast('Onda de piedra', 'Salta el anillo con una esquiva.');
      }
      s.bossWave = phase * 6.5;
      if (Math.abs(dist(e, s) - s.bossWave) < 0.77 && s.dodge <= 0) this.hit(1, 'Onda del Guardián');
      this.timers.rock += dt;
      if (this.timers.rock > 4.1) {
        this.timers.rock = 0;
        s.rocks.push({ x: s.x, z: s.z, t: 1.6 });
        this.sound('rock');
      }
      for (const rock of s.rocks) {
        rock.t -= dt;
        if (rock.t <= 0 && dist(s, rock) < 2.1) this.hit(2, 'Golpe de roca');
      }
      s.rocks = s.rocks.filter((r) => r.t > 0);
      if (!this._flag('waves') && s.encounterTime >= 19.2) {
        this._mark('waves');
        s.bossWave = 0;
        s.rocks = [];
        s.checkpoint = { x: 0, z: -70 };
        s.health = Math.max(6, s.health);
        this.sound('solve');
        this.toast('La piedra se abre', 'Activa los dos resonadores para escuchar su voz.');
        this.save();
      }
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
      if (s.health <= 0) {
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
        if (s.level === 3 && this._flag('summon') && !this._flag('waves')) s.encounterTime = 0;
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
        s.lantern = !s.lantern;
        if (s.lantern) s.confused = 0;
        this.sound('lantern');
        this._refresh();
        this.save();
        return true;
      }
      if (action === 'dodge') {
        if (this.timers.dodge > 0) return false;
        s.dodge = 0.34;
        s.invulnerable = Math.max(s.invulnerable, 0.49);
        this.timers.dodge = 0.85;
        if (s.level === 0 && this._flag('practice') && dist(s, this._get('practice')) < 8) {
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
        s.checkpoint = { x: e.x, z: e.z + 1.4 };
        s.health = Math.min(10, Math.max(6, s.health + 2));
        this._mark(k);
        this.sound('rest');
        this.toast('Punto de descanso', 'La lumbre devuelve fuerzas. Expedición guardada.');
        return;
      }
      if (e.type === 'memory') {
        add(s.memories, k);
        const m = MEMORIES.find((m) => m[0] === k);
        this.sound('collect');
        this._note(m[1], m[2], 'Memoria recuperada · ' + s.memories.length + ' de 6');
        return;
      }
      if (e.type === 'offering') {
        this._open(
          'Una figura de oro',
          'Bajo la tierra aparece una pequeña figura. Itzel dejó un espacio en el cuaderno para dibujarla. Aruna puede conservarla o registrar su forma y dejarla donde la encontró.',
          ['Dibujarla y dejarla aquí', 'Guardarla en la mochila'],
          (i) => {
            this._mark(k);
            s.offeringChoices[k] = i === 0 ? 'dibujar' : 'guardar';
            if (i === 1) s.offerings++;
            this.sound('collect');
            this.toast(i === 0 ? 'Un dibujo en el diario' : 'Ofrenda guardada', 'Aruna anota su decisión.');
          },
          'Apuntes de Aruna',
          'choice'
        );
        return;
      }
      if (e.type === 'heart' || e.type === 'herb') {
        if (s.health === 10) {
          this.toast('Tu vida está completa', 'Podrás volver aquí cuando necesites curarte.');
          return;
        }
        this._mark(k);
        s.health = Math.min(10, s.health + (e.type === 'heart' ? 4 : 2));
        this.sound('rest');
        this.toast('Vida recuperada', e.label);
        return;
      }
      if (e.type === 'note') return this._readNote(k);
      if (k.startsWith('exit')) {
        const allowed = [this._flag('dawn'), this._flag('stars'), this._flag('bells')][s.level];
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
          ['Continuar el viaje', 'Seguir explorando'],
          (i) => {
            if (i === 0) this._enter(s.level + 1);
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
            'Abre el diario con J o Tab. Cuando vuelvas a cerrarlo, enciende la linterna con F junto a esta piedra.'
          );
        if (!s.lantern)
          return this._note(
            'Una piedra sin marcas',
            'La tinta de Itzel solo aparece bajo la luz. Cierra esta página, enciende la linterna con F y vuelve a examinar la piedra.'
          );
        this._mark(k);
        this._note(
          'Bajo las alas',
          'El haz descubre una polilla dibujada en oro. Una polilla viva se posa encima. Pulsa espacio cerca de ella para practicar una esquiva. Cada corazón tiene dos mitades.'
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
            'La Madremonte descansa entre los árboles. El paso norte está abierto.'
          );
        if (!['seed', 'spiral', 'wing'].every((id) => this._flag(id)))
          return this._note(
            'Un cielo incompleto',
            'Tres observatorios conservan los dibujos de Itzel. Visítalos antes de trazar una línea entre las estrellas.'
          );
        this._stars();
        return;
      }
      if (k === 'east' || k === 'west') {
        if (this._flag('reflection'))
          return this._note(
            'El canal en equilibrio',
            'El reflejo ya sostiene un puente de piedra al centro del canal.'
          );
        const levels = ['Bajo', 'Medio', 'Alto'];
        this._open(
          e.label,
          'El agua alcanza el nivel ' +
            levels[s[k]].toLowerCase() +
            '. Tres marcas dividen la roca. ¿A qué altura la dejarás?',
          levels,
          (i) => {
            s[k] = i;
            this.sound('splash');
            this.toast('Nivel ' + levels[i].toLowerCase(), e.label);
          },
          'Ingenio hidráulico',
          'puzzle'
        );
        return;
      }
      if (k === 'reflection') {
        if (this._flag(k))
          return this._note(
            'El puente de los reflejos',
            'Las dos mitades de la luna se cierran sobre el canal. Cruza por las piedras del centro.'
          );
        if (s.west !== 0 || s.east !== 1)
          return this._note(
            'Dos medias lunas',
            'El poniente refleja la raíz más baja. El levante roza la marca central. Ajusta ambas compuertas y vuelve a tocar la piedra.'
          );
        this._mark(k);
        this.sound('solve');
        this._note(
          'El agua recuerda',
          'Los reflejos forman una luna entera. Una hilera de piedras asoma en el centro del canal. En la otra orilla, los juncos cantan.'
        );
        return;
      }
      if (k === 'bells') {
        if (this._flag(k))
          return this._note('La orilla en silencio', 'Llevas la llave de Agua. La cueva aguarda al norte.');
        if (!this._flag('reeds'))
          return this._note(
            'Un eco sin principio',
            'Busca la anotación de Itzel junto a los juncos de la orilla occidental.'
          );
        this._bells();
        return;
      }
      if (e.type === 'block') {
        if (e.done) return this._note('Encaja en la piedra', 'La placa mantiene su luz bajo el bloque.');
        const sign = k === 'blockW' ? 1 : -1;
        s.blocks[k] += 3 * sign;
        this.sound('rock');
        if (Math.abs(s.blocks[k]) <= 7) {
          this._mark(k);
          this.sound('solve');
          this.toast('Placa activada', 'Una raíz de la puerta se ilumina.');
        } else this.toast('El bloque avanza', 'Sigue su carril y vuelve a empujarlo.');
        return;
      }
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
        this._open(
          'El Guardián de la Montaña',
          'Las raíces se apartan. Una mano de piedra golpea el suelo. Esquiva los anillos y sal de las marcas de roca antes de que caigan.',
          ['Sostener la mirada', 'Volver al refugio'],
          (i) => {
            if (i === 0) {
              this._mark(k);
              s.encounterTime = 0;
              s.checkpoint = { x: 0, z: -70 };
              s.invulnerable = 2;
              this.sound('wave');
              this.toast('El Guardián despierta', 'Resiste cuatro pulsos de la montaña.');
            }
          },
          'La cámara del Eco',
          'guardian'
        );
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
        if (!this._flag('quiz')) this._quiz();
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
            s.health = 10;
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
              s.health = 10;
            }
            this.sound('solve');
            this._note('Expediente de campo', q.results[i], q.title + ' · Completa');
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
          '«La montaña no esconde su tesoro, lo pregunta». La frase es de Itzel. Al margen hay un dibujo de la piedra de la polilla. Muévete con WASD o las flechas, corre con Mayús e interactúa con E. Abre el diario con J o Tab para conservar este camino.'
        ],
        trail: [
          'Croquis del páramo',
          'El mapa de Itzel sitúa un observatorio al sur, otro al oeste y el último en el filo norte. Copia sus dibujos. Si entre los frailejones sientes pasos ajenos, vuelve la mirada para detener a la Madremonte.'
        ],
        field1: [
          'Margen del herbario',
          'Bajo un frailejón hay fibras rojas, como las de la ruana de Itzel. «Aquí dejé dos voces. Sólo las verás bajo la linterna». El primer dibujo está al levante y el último, al poniente del filo.'
        ],
        shore: [
          'Cuaderno de ribera',
          '«En poniente, vacía la poza hasta la marca de la raíz. En levante, conserva la mitad del cielo». La piedra frente al canal reúne las dos mitades del reflejo. El Mohán agita el agua antes de asomar.'
        ],
        reeds: [
          'La canción de los juncos',
          'Itzel escribió la melodía con palabras. «Una voz baja despierta, una muy alta contesta, la del medio enlaza y la primera vuelve a casa». Grave · Aguda · Media · Grave.'
        ],
        doorway: [
          'La libreta de las raíces',
          'Las piedras pesadas corren por carriles. Empuja cada una con E hasta su placa. Bajo la segunda raíz, un sello espera tu mano. Más adentro, los cristales golpean el suelo siguiendo el mismo pulso.'
        ],
        relief: [
          'Inscripción de las tres voces',
          'En la piedra, Itzel dibujó a Bachué junto a la laguna de Iguaque. Al lado de Chiminigagua trazó un rayo de luz. La silueta del Mohán acompaña a los pescadores del río. Recuerda sus vínculos cuando el Guardián pregunte.'
        ]
      };
      const n = notes[k];
      if (!n) return;
      add(s.pages, k);
      this._mark(k);
      this.sound('page');
      if (k === 'reeds') this._playMelody();
      const leads = {
        trail: ' Un telar al oeste de esta ladera guarda una ruta de las tejedoras.',
        shore: ' La mesa de aforos al este del embarcadero conserva otro croquis.',
        doorway:
          ' En la galería occidental, junto a la entrada, quedó la mesa donde Itzel preparaba sus calcos.'
      };
      this._note(n[0], n[1] + (leads[k] || ''), 'Página de campo · Itzel Mendoza');
    }
    _observatory(k) {
      const entries = {
        seed: [
          'Semilla',
          'Un punto duerme bajo una curva de tierra. «Antes del brote, guardo el bosque entero».',
          ['Una semilla', 'Una ola', 'Un ala'],
          0,
          'El principio del trazo duerme bajo la tierra.'
        ],
        spiral: [
          'Espiral',
          'La línea gira alrededor de su propio origen. «Doy vueltas sin cerrar nunca el mismo círculo».',
          ['Una rueda', 'Una espiral', 'Un puente'],
          1,
          'El trazo gira sobre sí mismo después de germinar.'
        ],
        wing: [
          'Ave',
          'Dos puntas abiertas se encuentran sobre la última estrella. «Me alzo del nido y termino el camino».',
          ['Una rama', 'Un pez', 'Un ave'],
          2,
          'El último trazo se eleva sobre la montaña.'
        ]
      };
      const [name, verse, opts, answer, clue] = entries[k];
      if (this._flag(k)) return this._note('Constelación · ' + name, clue, 'Dibujo de Itzel');
      this._open(
        'El dibujo del observatorio',
        verse + ' ¿Qué figura quiso dibujar Itzel?',
        opts,
        (i) => {
          if (i !== answer) {
            this.sound('fail');
            this.toast('El trazo se desvanece', 'Mira de nuevo las formas de la estela.');
            return;
          }
          this._mark(k);
          this.sound('solve');
          this._note('Constelación · ' + name, clue, 'Dibujo añadido al diario');
        },
        'Observatorio de Itzel',
        'puzzle'
      );
    }
    _stars() {
      const s = this.state,
        n = s.starInput.length;
      this._open(
        'El círculo de las estrellas',
        'Trazo ' + (n + 1) + ' de 3. «Lo que duerme bajo tierra gira al crecer y por fin alza el vuelo».',
        SYMBOLS,
        (i) => {
          if (i !== STAR_ORDER[n]) {
            s.starInput = [];
            this.sound('fail');
            this.toast('El cielo se desordena', 'Vuelve a empezar por el dibujo que guarda el bosque.');
            return;
          }
          s.starInput.push(i);
          this.sound('tone' + n);
          if (s.starInput.length < 3) return this._stars();
          this._mark('stars');
          add(s.keys, 'Tierra');
          this.sound('solve');
          this._vision('tierra', ['Guardar la llave'], null, 'Bachué · Primera visión');
        },
        'Constelaciones · ' + n + ' / 3',
        'puzzle'
      );
    }
    _playMelody() {
      this.emit('melody', { notes: [...MELODY], labels: MELODY.map((i) => TONES[i]) });
    }
    _bells() {
      const s = this.state,
        n = s.toneInput.length;
      this._open(
        'El canto de la orilla',
        'Nota ' +
          (n + 1) +
          ' de 4. Las tres campanas contestan a los juncos.' +
          (n ? ' Ya tocaste ' + s.toneInput.map((i) => TONES[i]).join(' · ') + '.' : ''),
        [...TONES, 'Escuchar el motivo'],
        (i) => {
          if (i === 3) {
            this._playMelody();
            this._open(
              'El motivo de los juncos',
              'Grave · Aguda · Media · Grave',
              ['Volver a las campanas'],
              () => this._bells(),
              'Transcripción de la melodía',
              'puzzle'
            );
            return;
          }
          this.sound('tone' + i);
          if (i !== MELODY[n]) {
            s.toneInput = [];
            this.sound('fail');
            this.toast('El eco se pierde', 'Las notas están transcritas en el diario.');
            return;
          }
          s.toneInput.push(i);
          if (s.toneInput.length < 4) return this._bells();
          this._mark('bells');
          add(s.keys, 'Agua');
          this.sound('solve');
          this._vision('agua', ['Guardar la llave'], null, 'Bachué · Segunda visión');
        },
        'Patrón de sonido · ' + n + ' / 4',
        'puzzle'
      );
    }
    _quiz() {
      const s = this.state,
        q = QUESTIONS[s.question];
      this._open(
        'La voz de la montaña',
        q[0],
        q[1],
        (i) => {
          if (i !== q[2]) {
            this.hit(1, 'Pregunta del Guardián', true);
            this.sound('fail');
            this.toast('La piedra guarda silencio', 'Relee el diario y vuelve a probar.');
            return;
          }
          s.question++;
          this.sound('tone' + (s.question - 1));
          if (s.question < QUESTIONS.length) return this._quiz();
          this._mark('quiz');
          add(s.keys, 'Memoria');
          this.sound('solve');
          this._vision('memoria', ['Escuchar el Eco'], null, 'Bachué · Tercera visión');
        },
        'El Guardián · Voz ' + (s.question + 1) + ' de 3',
        'guardian'
      );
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
          'Aruna devuelve el Eco a la laguna. Bachué moja los dedos de la muchacha. Con las manos vacías, Aruna todavía oye cantar el agua. Cada familia conserva su propia voz y el páramo vuelve a beber. En el cuaderno queda una página para quien venga después.',
          'Vas a confiar las voces a la montaña.'
        ],
        guardar: [
          'El peso del oro',
          'Aruna cierra las manos sobre el Eco. Bachué espera en la orilla hasta que la linterna desaparece. En la ciudad todos quieren oírlo, pero cada vez que lo muestra una voz se apaga. Una noche Aruna descubre que ya nadie recuerda el nombre de la quebrada.',
          'Vas a llevar el Eco contigo, lejos de la laguna.'
        ],
        reunir: [
          'Donde vuelven las voces',
          'Aruna enlaza las seis memorias. Bachué aparta las raíces e Itzel sale de la cámara interior, donde había elegido cuidar los relatos mientras el pacto dormía. Abuela y nieta devuelven juntas las voces a sus comunidades. La laguna refleja dos figuras que regresan a casa.',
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
          'Examina el cuaderno de la primera ladera con E o con el botón de interacción.'
        ],
        seed: ['Hay algo vivo bajo la tierra.', 'Un bosque cabe en su principio.', 'Elige Una semilla.'],
        spiral: ['Sigue la curva.', 'Gira sobre su origen.', 'Elige Una espiral.'],
        wing: ['Mira hacia el cielo.', 'El último trazo tiene alas.', 'Elige Un ave.'],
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
          'La raíz señala la marca.',
          'La poza de poniente debe vaciarse.',
          'Elige Bajo en poniente y Medio en levante.'
        ],
        east: [
          'Compara las dos orillas.',
          'Levante guarda la mitad del cielo.',
          'Elige Medio en la compuerta de levante.'
        ],
        reflection: [
          'Acerca ambas mitades del reflejo.',
          'Toca la piedra frente al canal.',
          'Ajusta poniente al nivel bajo y levante al medio. Interactúa con la piedra y cruza por el centro.'
        ],
        reeds: [
          'La voz nace en los juncos.',
          'El cuaderno está en la otra orilla, al oeste.',
          'Cruza por x=0, avanza al norte y gira hacia los juncos del oeste.'
        ],
        bells: [
          'La última nota vuelve al principio.',
          'La segunda voz es la más alta.',
          'Toca Grave → Aguda → Media → Grave.'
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
          'Acércate al bloque occidental. Pulsa E para empujarlo, síguelo y repite tres veces.'
        ],
        blockE: [
          'Hay dos raíces en la puerta.',
          'Repite la maniobra en la galería oriental.',
          'Empuja tres veces el bloque oriental siguiendo su carril.'
        ],
        seal: [
          'Las raíces llegan a un umbral.',
          'Comprueba que ambas placas estén encendidas.',
          'Interactúa con la puerta situada tras la segunda placa.'
        ],
        summon: [
          'La montaña espera más allá del umbral.',
          'Cruza el pulso de cristal cuando se apague y sigue por el centro.',
          'Desde la última lumbre acércate al altar, examínalo y elige Sostener la mirada.'
        ],
        resW: [
          'El Guardián responde al eco de la piedra.',
          'Busca el resonador del lado donde cae el sol.',
          'Ve al oeste de la cámara, esquiva las ondas que queden y activa el resonador con la acción de interacción.'
        ],
        resE: [
          'Hace falta otra voz para abrir la coraza.',
          'El segundo resonador está en el lado del amanecer.',
          'Cruza hacia el resonador oriental y actívalo. Las ondas cesarán al quedar ambos encendidos.'
        ],
        echo: [
          'El diario conserva los nombres.',
          'Relaciona a Bachué con su laguna, a Chiminigagua con la luz y al Mohán con los ríos.',
          'Responde Iguaque → Chiminigagua → El Mohán.'
        ]
      };
      if (s.level === 0 && this._flag('first') && !this._flag('openJournal'))
        return [
          'El diario lleva la marca de Itzel.',
          'Abre el cuaderno que acabas de encontrar.',
          'Pulsa J, Tab o el botón del diario.'
        ];
      if (k === 'practice' && this._flag('practice'))
        return [
          'Las alas de la polilla marcan el ritmo.',
          'Prueba tu paso de esquiva a pocos metros de la piedra.',
          'Acércate a la polilla y pulsa espacio o el botón de esquiva.'
        ];
      if (k === 'exit0' && this.practiceOnly)
        return [
          'Has completado las notas de práctica.',
          'Sigue hasta el arco norte.',
          'Examina el arco y elige Regresar a la expedición.'
        ];
      if (k === 'summon' && this._flag('summon'))
        return [
          'Las ondas nacen a los pies del Guardián.',
          'Cruza cada anillo con una esquiva y sal de las marcas que anuncian roca.',
          'Mantente en movimiento dentro de la cámara y esquiva al pasar cada onda. Tras cuatro pulsos se abrirá la coraza.'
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
          'Acércate a ' + (s.target ? s.target.label : 'la marca') + ' y pulsa E.'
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
      const extra = {
        seed: ['Semilla', 'El primer trazo guarda un bosque bajo tierra.'],
        spiral: ['Espiral', 'El segundo gira al brotar.'],
        wing: ['Ave', 'El último alza el vuelo.'],
        shore: [
          'Compuertas',
          '«En poniente, vacía la poza hasta la raíz. En levante, conserva la mitad del cielo».'
        ],
        reeds: ['Canción de los juncos', 'Grave · Aguda · Media · Grave.'],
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
      if (s.level === 2 && visited.some((p) => dist(p, { x: 6, z: -40 }) < 12))
        markers.push({ id: 'danger', type: 'danger', label: 'Aguas del Mohán', x: 6, z: -40 });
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
        bestiary: CREATURES.slice(0, [1, 2, 4, 5][reached]).map(([id, name, legend, weakness]) => ({
          id,
          name,
          legend,
          weakness
        })),
        memories: MEMORIES.map(([id, title, text]) => ({
          id,
          title: has(s.memories, id) ? title : 'Memoria por encontrar',
          text: has(s.memories, id) ? text : 'La luz de la linterna descubre sus rastros.',
          found: has(s.memories, id)
        })),
        inventory: { keys: [...s.keys], offerings: s.offerings, pages: s.pages.length },
        hint: {
          step: s.hintStep,
          text: s.hintStep ? lines[s.hintStep - 1] : 'Las notas guardan tres pistas, de menor a mayor detalle.'
        }
      };
    }
  }
  AndesGame.MEMORY_COUNT = MEMORIES.length;
  AndesGame.LEVELS = TITLES;
  host.AndesGame = AndesGame;
  if (typeof module !== 'undefined' && module.exports) module.exports = AndesGame;
})(typeof window !== 'undefined' ? window : globalThis);
