/* Terreno y mecanismos compartidos por la simulación, el mapa y el mundo 3D. */
(function (host) {
  'use strict';
  const coves = [
    [0, -39, 14, 20],
    [-20, -10, 6, 5],
    [19, -18, 7, 8],
    [15, -73, 6, 6],
    [-40, -38, 12, 26],
    [41, -56, 14, 33]
  ];
  const stones = [1, 2, 3].map((n) => ({ id: 'step' + n, x: 0, z: -18 - n * 4, r: 1.45 }));
  const crystals = [1, 2, 3].map(n => ({id:'chord'+n, x:0, z:-42-n*4, r:1.4}));
  const raftSouth = -36.4,
    raftNorth = -56;
  const pieces = ['Semilla', 'Espiral', 'Ave'];
  const fragments = ['Bachué', 'Chiminigagua', 'El Mohán'];
  const constellations = {
    seed: [
      [50, 14],
      [71, 34],
      [70, 58],
      [51, 72],
      [31, 58],
      [30, 34],
      [50, 14]
    ],
    spiral: [
      [51, 44],
      [55, 36],
      [43, 31],
      [32, 44],
      [40, 59],
      [61, 62],
      [74, 43],
      [67, 23]
    ],
    wing: [
      [14, 29],
      [34, 40],
      [48, 55],
      [57, 42],
      [78, 24],
      [70, 46],
      [49, 65],
      [29, 51]
    ]
  };
  const patterns = Object.keys(constellations);
  const melody = [0, 2, 1, 0];
  const distance = (x, z, e) => Math.hypot(x - e.x, z - e.z);
  function terrainAt(s, x, z) {
    if (s.level === 1 && Math.abs(z + 50) < 2.5) return Math.abs(x) < 1.45 ? 'log' : 'chasm';
    if (s.level !== 2) return '';
    if (Math.hypot(x, (z + 34) * 0.9) <= 2.35) return 'island';
    if (
      s.flags.east &&
      Math.abs(x) <= 1.55 &&
      Math.abs(z - (s.raftZ ?? (s.flags.raftNorth ? raftNorth : raftSouth))) <= 1.8
    )
      return 'raft';
    if (s.flags.west)
      for (const p of stones) {
        if (distance(x, z, p) <= p.r && s.sunkenStone !== p.id) return 'stone';
      }
    if (
      Math.abs(z + 51) < 3.5 ||
      coves.some(([cx, cz, rx, rz]) => ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 < 1)
    )
      return 'water';
    return '';
  }
  function mount(g, resuming) {
    const s = g.state;
    s.raftZ = s.flags.raftNorth ? raftNorth : raftSouth;
    const ride = resuming && s.level === 2 && s.flags.east && s.ride;
    if (ride && [raftSouth, raftNorth].includes(ride.from) && [raftSouth, raftNorth].includes(ride.to) &&
        ride.from !== ride.to && Number.isFinite(ride.t) && ride.t >= 0 && ride.t <= 1) {
      s.raftZ = ride.from + (ride.to - ride.from) * ride.t * ride.t * (3 - 2 * ride.t);
      s.x = 0;
      s.z = s.raftZ;
    } else s.ride = null;
    const gate = s.level === 3 ? 'echo' : 'exit' + s.level;
    if (!resuming || s.opening?.id !== gate || !Number.isFinite(s.opening.t)) s.opening = null;
    s.sunkenStone = '';
    s.bellGlow = -1;
    s.tune = null;
    s.jumpTime = resuming && s.dodge > 0 ? Math.min(0.34, Math.max(0, s.jumpTime || 0)) : 0;
    s.jumpHeight = Math.sin(Math.PI * s.jumpTime / 0.34) * 1.35;
    const block = s.level === 3 && g._get('blockW');
    if (!resuming || !block || !s.flags.blockW || Math.hypot(s.x - s.blocks.blockW, s.z - block.z) > 1.17)
      s.perchHeight = 0;
    if (!resuming || s.level !== 3 || !crystals.some(p => p.id === s.resonating)) s.resonating = null;
    s.inCover = false;
    const solid = (point) => point && Number.isFinite(point.x) && Number.isFinite(point.z) &&
      ['', 'island', 'log'].includes(terrainAt(s, point.x, point.z));
    const ground = terrainAt(s, s.x, s.z);
    if (!resuming || !solid(s.lastBank)) {
      if (solid(s)) s.lastBank = { x: s.x, z: s.z };
      else if (s.level === 2) {
        const north = s.z < -51 && s.flags.reflection;
        s.lastBank = { x: 0, z: north ? -59.8 : s.flags.east ? -33 : -17.8 };
      } else s.lastBank = { x: s.x, z: s.z < -50 ? -53 : -47 };
    }
    if (!s.ride && !s.jumpTime && ['water', 'chasm'].includes(ground)) Object.assign(s, s.lastBank);
  }
  function refresh(g, e) {
    const s = g.state;
    if (e.type === 'stone') e.hidden = !s.flags.west || s.sunkenStone === e.id;
    if (e.type === 'dock') e.hidden = !s.flags.east || (e.id === 'dockN') === !!s.flags.raftNorth;
    if (e.id === 'raft') e.z = s.raftZ;
    if (e.type === 'shard') e.hidden = e.done;
    if (e.id === 'moonShard') e.hidden ||= !s.flags.blockW;
    if (e.id === 'sunShard') e.hidden ||= !s.flags.mirror;
    if (e.type === 'voice') e.hidden = !s.flags.reflection || !!s.flags.voiceTrue;
  }
  function fall(g, kind) {
    const s = g.state;
    const bank = s.lastBank;
    s.dodge = 0;
    s.jumpTime = 0;
    s.jumpHeight = s.perchHeight = 0;
    const water = kind === 'water';
    const lastHealth = s.health;
    s.x = bank.x;
    s.z = bank.z;
    // Las caídas quitan exactamente medio corazón, también en Desafiante.
    g.hit(g.settings.difficulty === 'desafiante' ? 0.5 : 1, water ? 'Agua honda' : 'Barranco', true);
    if (lastHealth > 1)
      g.toast(
        water ? 'De vuelta en la orilla' : 'De vuelta en el sendero',
        water ? 'Salta de una piedra a la otra.' : 'Cruza por el tronco del centro.'
      );
    s.recovering = 0.35;
  }
  function walk(g, x, z) {
    const s = g.state;
    if (s.ride || s.opening || s.recovering > 0) return false;
    const ground = terrainAt(s, x, z);
    if (ground === 'water' || ground === 'chasm') {
      if (!s.jumpTime) {
        fall(g, ground);
        return false;
      }
    } else if (!ground && !s.jumpTime) {
      // Guarda el último punto firme antes de acercarse al borde.
      s.lastBank = { x, z };
    } else if (ground === 'island') s.lastBank = { x: 0, z: -33 };
    return true;
  }
  function push(g, c, x, z) {
    const s = g.state;
    if (!c.id?.startsWith('block') || s.flags[c.id] || s.jumpTime || Math.abs(z - c.z) > 0.8) return;
    const sign = c.id === 'blockW' ? 1 : -1;
    const progress = (x - s.x) * sign;
    if (progress <= 0 || (s.x - c.x) * sign > 0 || Math.hypot(x - c.x, z - c.z) > c.r + 0.06) return;
    const goal = 7 * -sign;
    const left = Math.abs(goal - c.x);
    c.x += sign * Math.min(left, progress);
    s.blocks[c.id] = c.x;
    if (Math.abs(c.x - goal) < 0.01) {
      g._mark(c.id);
      g.sound('solve');
      g.toast(
        'Placa encendida',
        c.id === 'blockW'
          ? 'Salta sobre el bloque para alcanzar el fragmento.'
          : 'Una raíz de la puerta se ilumina.'
      );
      g.save();
    }
  }
  function tick(g, dt) {
    const s = g.state;
    s.recovering = Math.max(0, (s.recovering || 0) - dt);
    if (s.opening) {
      s.opening.t += dt;
      if (s.opening.t >= 1.05) {
        const gate = s.opening.id;
        s.opening = null;
        g._mark('unlock' + gate);
        if (gate === 'echo') g._decision();
        else g._enter(s.level + 1);
      }
      return;
    }
    if (s.ride) {
      s.ride.t = Math.min(1, s.ride.t + dt / 2.3);
      const u = s.ride.t * s.ride.t * (3 - 2 * s.ride.t);
      s.raftZ = s.ride.from + (s.ride.to - s.ride.from) * u;
      s.x = 0;
      s.z = s.raftZ;
      if (s.ride.t >= 1) {
        const north = s.ride.to === raftNorth;
        s.flags.raftNorth = north;
        s.z = north ? -59.8 : -33;
        s.lastBank = { x: 0, z: s.z };
        s.ride = null;
        if (north) g._mark('reflection');
        g.save();
      }
    }
    const landed = s.jumpTime > 0 && s.jumpTime <= dt;
    if (s.jumpTime > 0) {
      s.jumpTime = Math.max(0, s.jumpTime - dt);
      s.jumpHeight = Math.sin((Math.PI * s.jumpTime) / 0.34) * 1.35;
    }
    if (
      s.level === 0 &&
      s.flags.practice &&
      s.running &&
      distance(s.x, s.z, g._get('mothRun')) < 3.1 &&
      !s.flags.mothRun
    ) {
      g._mark('mothRun');
      g.sound('song');
      g.toast('La alcanzaste', 'Salta junto a la polilla.');
    }
    if (s.level === 1) s.inCover = s.entities.some((e) => e.type === 'cover' && distance(s.x, s.z, e) < 2.6);
    if (s.level === 2 || s.level === 1) {
      const ground = terrainAt(s, s.x, s.z);
      if (!s.jumpTime && !s.ride && !s.recovering && (ground === 'water' || ground === 'chasm'))
        fall(g, ground);
      if (ground === 'stone' && !s.jumpTime) {
        const p = stones.find((p) => distance(s.x, s.z, p) <= p.r);
        if (p && !s.flags[p.id] && (p.id === 'step1' || s.flags['step' + (Number(p.id.slice(-1)) - 1)])) {
          g._mark(p.id);
          g.sound('tone1');
        }
      }
    }
    if (s.level === 3) {
      const crystal=crystals.find(p=>distance(s.x,s.z,p)<p.r);
      if (!crystal || s.flags[crystal.id]) s.resonating=null;
      else {
        const next=crystals.find(p=>!s.flags[p.id]);
        if (landed && next===crystal) s.resonating=crystal.id;
        if (s.resonating===crystal.id && Math.sin(s.stageTime*3.4-crystals.indexOf(crystal)*1.8)>0) {
          g._mark(crystal.id); g.sound('tone'+crystals.indexOf(crystal)); g.save();
        }
      }
      const block = g._get('blockW');
      if (block?.done && distance(s.x, s.z, block) < 1.17) {
        if (s.jumpTime || s.perchHeight) s.perchHeight = 1.35;
      } else s.perchHeight = 0;
    }
    if (s.tune) {
      s.tune.t += dt;
      const n = Math.floor(s.tune.t / 0.63);
      if (n >= melody.length) {
        s.tune = null;
        s.bellGlow = -1;
      } else {
        s.bellGlow = s.tune.t % 0.63 < 0.45 ? melody[n] : -1;
        if (n !== s.tune.last) {
          s.tune.last = n;
          g.sound('tone' + melody[n]);
        }
      }
    } else if (s.bellTime > 0 && (s.bellTime -= dt) <= 0) s.bellGlow = -1;
  }
  function unlock(g, id) {
    const s = g.state;
    s.opening = { id, t: 0 };
    g.sound('solve');
    g.toast('La llave gira', id === 'echo' ? 'La cámara de Itzel se abre.' : 'La piedra se aparta.');
  }
  function ferry(g) {
    const s = g.state;
    if (!s.flags.east) return g.toast('Balsa encallada', 'Gira la rueda de la isla.');
    s.ride = { from: s.raftZ, to: s.flags.raftNorth ? raftSouth : raftNorth, t: 0 };
    s.x = 0;
    s.z = s.raftZ;
    s.dodge = 0;
    s.jumpTime = 0;
    g.sound('splash');
  }
  function trace(g, k, progress = 0) {
    const nodes = constellations[k],
      index = patterns.indexOf(k);
    if (g.state.flags[k]) return g._note(pieces[index], 'La pieza ya está en tu bolsa.', 'Observatorio');
    const choices = nodes.map((_, i) => 'Estrella ' + (i + 1));
    // El contorno de la semilla vuelve al primer punto.
    if (k === 'seed') choices.pop();
    const next = progress % choices.length;
    g._open(
      'Las estrellas de la ' + ['ladera', 'espiral', 'cumbre'][index],
      'Toca las estrellas siguiendo el destello.',
      choices,
      (i) => {
        if (i !== next) {
          g.sound('fail');
          return trace(g, k, Math.max(0, progress - 1));
        }
        g.sound('tone' + (progress % 3));
        if (progress + 1 < nodes.length) return trace(g, k, progress + 1);
        g._mark(k);
        g.sound('solve');
        g.toast('Pieza de ' + pieces[index], 'La piedra se desprende del observatorio.');
      },
      'Constelación',
      'trace',
      { nodes, progress, next }
    );
  }
  function wheel(g, rotation = 1) {
    const s = g.state,
      n = s.starInput.length;
    g._open(
      'Círculo de piedra',
      'Gira el disco y encaja las piezas siguiendo el crecimiento del dibujo.',
      ['Girar a la izquierda', 'Girar a la derecha', 'Encajar la pieza'],
      (i) => {
        if (i < 2) return wheel(g, (rotation + (i === 0 ? 2 : 1)) % 3);
        if (rotation !== n) {
          g.sound('fail');
          s.starInput = [];
          return wheel(g, rotation);
        }
        s.starInput.push(rotation);
        g.sound('tone' + n);
        if (s.starInput.length < 3) return wheel(g, (rotation + 2) % 3);
        g._mark('stars');
        if (!s.keys.includes('Tierra')) s.keys.push('Tierra');
        g.sound('solve');
        g._vision('tierra', ['Guardar la llave'], null, 'Bachué · Primera visión');
      },
      'El páramo',
      'wheel',
      { rotation, progress: n, pieces }
    );
  }
  function mural(g, selected = -1) {
    const s = g.state,
      slots = ['La laguna', 'La luz', 'El río'];
    const placed = s.muralPlaced;
    g._open(
      'Mural de las tres voces',
      'Elige un fragmento y toca el paisaje donde encajan sus bordes.',
      [...fragments, ...slots],
      (i) => {
        if (i < 3) return mural(g, placed.includes(i) ? -1 : i);
        if (selected !== i - 3 || placed.includes(selected)) {
          g.sound('fail');
          return mural(g);
        }
        placed.push(selected);
        g.sound('tone' + selected);
        if (placed.length < 3) return mural(g);
        g._mark('quiz');
        if (!s.keys.includes('Memoria')) s.keys.push('Memoria');
        g.sound('solve');
        g._vision('memoria', ['Guardar la llave'], null, 'Bachué · Tercera visión');
      },
      'La cueva',
      'mural',
      { selected, placed: [...placed] }
    );
  }
  const api = {
    coves,
    stones,
    crystals,
    terrainAt,
    mount,
    refresh,
    walk,
    push,
    tick,
    unlock,
    ferry,
    trace,
    wheel,
    mural,
    melody,
    raftNorth,
    raftSouth
  };
  host.AndesRegions = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
