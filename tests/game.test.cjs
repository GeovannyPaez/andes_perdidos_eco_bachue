/* Ejecutar con node --test tests/game.test.cjs. Sin DOM, bibliotecas ni servidor. */
const test = require('node:test');
const assert = require('node:assert/strict');
const Game = require('../src/game.js');

function expedition(difficulty = 'normal') {
  const records = new Map(),
    events = [];
  const storage = { getItem: (k) => records.get(k), setItem: (k, v) => records.set(k, v) };
  const game = new Game({ storage, onEvent: (type, data) => events.push({ type, data }) });
  game.settings.difficulty = difficulty;
  return { game, events, storage };
}

// Mismo movimiento normalizado y mismas interacciones que el navegador.
function walk(game, x, z, radius = 0.24) {
  let previousDistance = Infinity,
    stalled = 0,
    detour = 0;
  for (let n = 0; n < 1800; n++) {
    const dx = x - game.state.x,
      dz = z - game.state.z,
      d = Math.hypot(dx, dz);
    if (d < radius) return;
    if (d >= previousDistance - 0.005) stalled++;
    else stalled = 0;
    if (stalled > 15) {
      detour = 13;
      stalled = 0;
    }
    previousDistance = d;
    if (detour > 0) {
      game.update(1 / 30, { dx: -dz / d, dz: dx / d, run: true });
      detour--;
    } else game.update(1 / 30, { dx: dx / d, dz: dz / d, run: true });
  }
  assert.fail('Camino bloqueado hasta ' + [x, z] + ' desde ' + [game.state.x, game.state.z]);
}
function go(game, id) {
  const e = game.state.entities.find((e) => e.id === id);
  assert.ok(e, 'Existe ' + id);
  walk(game, e.x, e.z, 1.22);
  return e;
}
function interact(game, id) {
  go(game, id);
  assert.equal(game.state.nearby?.id, id, 'Interacción accesible ' + id);
  assert.equal(game.act('interact'), true);
}
function choose(game, index = 0) {
  assert.equal(game.choose(index), true);
}
function note(game, id) {
  interact(game, id);
  choose(game);
}
function memory(game, id) {
  if (!game.state.lantern) game.act('lantern');
  note(game, id);
  assert.ok(game.state.memories.includes(id));
}
function tutorial(game) {
  game.start();
  assert.equal(game.state.location, 'El diario de la abuela');
  note(game, 'first');
  game.act('journal');
  assert.ok(game.journal().map.visited.length);
  game.act('lantern');
  note(game, 'practice');
  game.act('dodge');
  game.update(0.25);
  game.update(0.25);
  interact(game, 'dawn');
  choose(game, 0);
  assert.ok(!game.state.flags.dawn);
  interact(game, 'dawn');
  choose(game, 1);
  interact(game, 'exit0');
  choose(game, 0);
  assert.equal(game.state.level, 1);
}
function paramo(game, collect = true) {
  note(game, 'trail');
  interact(game, 'fire1');
  if (collect) memory(game, 'm1');
  for (const [id, answer] of [
    ['seed', 0],
    ['spiral', 1],
    ['wing', 2]
  ]) {
    interact(game, id);
    choose(game, answer);
    choose(game);
  }
  if (collect) memory(game, 'm2');
  interact(game, 'stars');
  choose(game, 0);
  assert.equal(game.state.starInput.length, 0);
  interact(game, 'stars');
  choose(game, 1);
  choose(game, 2);
  choose(game, 0);
  assert.equal(game.state.vision.id, 'tierra');
  choose(game);
  assert.equal(game.state.vision, null);
  assert.deepEqual(game.state.keys, ['Tierra']);
  interact(game, 'exit1');
  choose(game);
  assert.equal(game.state.level, 2);
}
function lagoon(game, collect = true) {
  note(game, 'shore');
  if (collect) memory(game, 'm3');
  walk(game, 0, -46);
  for (let i = 0; i < 60; i++) game.update(1 / 30, { dx: 0, dz: -1, run: true });
  assert.ok(game.state.z >= -47.5, 'El canal impide cruzar antes del acertijo');
  interact(game, 'west');
  choose(game, 0);
  interact(game, 'east');
  choose(game, 1);
  note(game, 'reflection');
  walk(game, 0, -46);
  walk(game, 0, -56);
  note(game, 'reeds');
  if (collect) memory(game, 'm4');
  interact(game, 'bells');
  choose(game, 3);
  choose(game);
  choose(game, 1);
  assert.deepEqual(game.state.toneInput, []);
  interact(game, 'bells');
  for (const n of [0, 2, 1, 0]) choose(game, n);
  assert.equal(game.state.vision.id, 'agua');
  choose(game);
  assert.deepEqual(game.state.keys, ['Tierra', 'Agua']);
  interact(game, 'exit2');
  choose(game);
  assert.equal(game.state.level, 3);
}
function cave(game, collect = true) {
  note(game, 'doorway');
  if (collect) memory(game, 'm5');
  for (const id of ['blockW', 'blockE']) {
    for (let i = 0; i < 3; i++) interact(game, id);
    assert.ok(game.state.flags[id]);
  }
  interact(game, 'seal');
  if (collect) memory(game, 'm6');
  note(game, 'relief');
  interact(game, 'fire3b');
  interact(game, 'summon');
  choose(game);
  for (let i = 0; i < 2400 && !game.state.flags.waves; i++) {
    const s = game.state,
      dist = Math.hypot(s.x, s.z + 85);
    if (Math.abs(s.bossWave - dist) < 1.1) game.act('dodge');
    const x = 6 * Math.sin(i / 46),
      z = -74 + 3 * Math.cos(i / 46);
    game.update(1 / 30, { dx: x - s.x, dz: z - s.z });
  }
  assert.ok(game.state.flags.waves, 'La primera fase del guardián termina');
  interact(game, 'resW');
  interact(game, 'resE');
  interact(game, 'echo');
  choose(game, 2);
  assert.equal(game.state.question, 0);
  interact(game, 'echo');
  choose(game, 0);
  choose(game, 1);
  choose(game, 2);
  assert.equal(game.state.vision.id, 'memoria');
  choose(game);
  assert.deepEqual(game.state.keys, ['Tierra', 'Agua', 'Memoria']);
}
function fieldSite(game, id, answer) {
  if (!game.state.lantern) game.act('lantern');
  interact(game, id);
  choose(game, answer);
  choose(game);
}
function fieldResult(game, id, answer, option, storage) {
  go(game, id);
  game.save();
  const snapshot = storage.getItem('andes-perdidos.expedicion.v1');
  for (const choice of [1 - option, option]) {
    storage.setItem('andes-perdidos.expedicion.v1', snapshot);
    assert.ok(game.resume());
    interact(game, id);
    choose(game, answer);
    choose(game, choice);
    choose(game);
    assert.equal(game.state.surveys[id].reward, choice);
    if ((id === 'tejedoras' || id === 'firma') && choice === 1)
      assert.ok(
        game.journal().map.markers.filter((m) => m.type === 'search').length ===
          game.state.entities.filter((e) => e.type === 'memory' && !e.done).length
      );
  }
  assert.ok(game.resume());
  assert.equal(game.state.surveys[id].reward, option);
}

test('Tutorial práctico, diario, primera adivinanza y salida', () => {
  const { game } = expedition();
  tutorial(game);
});
test('Tres regiones y tres finales mediante movimiento e interacciones normales', () => {
  const { game, storage } = expedition();
  tutorial(game);
  paramo(game);
  lagoon(game);
  cave(game);
  assert.equal(game.state.memories.length, Game.MEMORY_COUNT);
  const before = storage.getItem('andes-perdidos.expedicion.v1');
  for (const [i, id] of ['devolver', 'guardar', 'reunir'].entries()) {
    storage.setItem('andes-perdidos.expedicion.v1', before);
    const events = [],
      g = new Game({ storage, onEvent: (type, data) => events.push({ type, data }) });
    assert.equal(g.resume(), true);
    interact(g, 'echo');
    assert.equal(g.state.vision.id, 'umbral');
    choose(g, i);
    choose(g);
    assert.equal(g.state.ended, id);
    assert.equal(events.at(-1).type, 'ending');
    assert.equal(events.at(-1).data.id, id);
    assert.equal(g.resume(), true);
    assert.equal(g.state.finished, true);
    assert.deepEqual(g.state.visions, ['tierra', 'agua', 'memoria', 'umbral']);
    assert.equal(g.journal().handwriting.style, ['serena', 'apretada', 'compartida'][i]);
    assert.equal(g.journal().clues.filter((c) => c.title.startsWith('Visión')).length, 4);
  }
});
test('Una expedición sin fragmentos puede regresar y completar el final secreto', () => {
  const { game } = expedition('relajado');
  game.start(true);
  paramo(game, false);
  lagoon(game, false);
  cave(game, false);
  interact(game, 'echo');
  choose(game, 2);
  choose(game, 0);
  assert.equal(game.state.level, 1);
  memory(game, 'm1');
  memory(game, 'm2');
  interact(game, 'exit1');
  choose(game);
  memory(game, 'm3');
  walk(game, 0, -46);
  walk(game, 0, -56);
  memory(game, 'm4');
  interact(game, 'exit2');
  choose(game);
  memory(game, 'm5');
  memory(game, 'm6');
  interact(game, 'echo');
  choose(game, 2);
  choose(game);
  assert.equal(game.state.ended, 'reunir');
});
test('Checkpoint, medio corazón, protección y conservación de hallazgos al caer', () => {
  const { game, storage } = expedition();
  game.start(true);
  note(game, 'trail');
  interact(game, 'fire1');
  memory(game, 'm1');
  const checkpoint = { ...game.state.checkpoint };
  assert.ok(game.hit(1));
  assert.equal(game.state.health, 9);
  assert.equal(game.hit(1), false);
  assert.equal(game.state.health, 9);
  for (let attempt = 0; attempt < 12; attempt++) {
    for (let i = 0; i < 9; i++) game.update(0.25, {});
    game.hit(2);
    if (game.state.health === 6 && Math.hypot(game.state.x - checkpoint.x, game.state.z - checkpoint.z) < 0.02)
      break;
  }
  assert.equal(game.state.health, 6);
  assert.equal(game.state.z, checkpoint.z);
  const resumed = new Game({ storage });
  assert.equal(resumed.resume(), true);
  assert.deepEqual(resumed.state.memories, ['m1']);
  assert.ok(resumed.state.flags.trail);
});
test('Opciones de desafío, pistas, mapa, debug y almacenamiento indisponible', () => {
  const { game } = expedition('desafiante');
  game.start(true);
  assert.equal(game.hint().step, 1);
  assert.equal(game.hint().step, 2);
  assert.equal(game.hint().step, 3);
  assert.ok(!game.journal().map.markers.some((m) => m.type === 'memory'));
  const m = go(game, 'm1');
  assert.equal(m.hidden, true);
  game.act('lantern');
  assert.equal(m.hidden, false);
  assert.ok(game.journal().map.markers.some((m) => m.id === 'm1'));
  assert.ok(game.hit(1));
  assert.equal(game.state.health, 8);
  game.setLevel(3);
  assert.equal(game.state.level, 3);
  assert.ok(game.state.keys.includes('Agua'));
  const fallback = new Game({
    storage: {
      getItem() {
        throw Error('private');
      },
      setItem() {
        throw Error('private');
      }
    }
  });
  fallback.start(true);
  assert.equal(fallback.hasSave(), false);
  assert.equal(new Game({ storage: { getItem: () => '{bad' } }).resume(), false);
});
test('Los apuntes de Aruna conservan la decisión sobre cada ofrenda; la práctica protege la partida', () => {
  const { game, storage } = expedition();
  game.start(true);
  interact(game, 'gold1');
  choose(game, 0);
  assert.equal(game.state.offerings, 0);
  assert.equal(game.journal().handwriting.style, 'abierta');
  game.setLevel(2);
  interact(game, 'west');
  choose(game, 0);
  interact(game, 'east');
  choose(game, 1);
  note(game, 'reflection');
  walk(game, 0, -46);
  walk(game, 0, -56);
  interact(game, 'gold2');
  choose(game, 1);
  assert.equal(game.state.offerings, 1);
  assert.equal(game.journal().handwriting.style, 'apretada');
  const snapshot = storage.getItem('andes-perdidos.expedicion.v1');
  game.replayTutorial();
  note(game, 'first');
  game.act('journal');
  game.save();
  assert.equal(snapshot, storage.getItem('andes-perdidos.expedicion.v1'));
  assert.ok(game.resume());
  assert.deepEqual(game.state.offeringChoices, { gold1: 'dibujar', gold2: 'guardar' });
  assert.equal(game.journal().clues.filter((c) => c.title.startsWith('Apunte de Aruna')).length, 2);
});
test('El diario propone tres pistas distintas por fase del tutorial y conserva el folclor al volver', () => {
  const { game } = expedition();
  game.start();
  for (const [id, expected] of [
    ['first', 'cuaderno'],
    ['practice', 'esquiva']
  ]) {
    if (id === 'practice') {
      note(game, 'first');
      game.act('journal');
      game.act('lantern');
      note(game, 'practice');
    }
    const hints = [game.hint(), game.hint(), game.hint()];
    assert.deepEqual(
      hints.map((h) => h.step),
      [1, 2, 3]
    );
    assert.equal(new Set(hints.map((h) => h.text)).size, 3);
    assert.ok(hints[2].text.includes(expected));
  }
  game.setLevel(3);
  game.setLevel(1);
  assert.equal(game.journal().bestiary.length, 5);
});
test('Las tres investigaciones se completan en una expedición y conservan ambas alternativas de cada informe', () => {
  const { game, storage } = expedition();
  game.start(true);
  interact(game, 'tejedoras');
  choose(game, 1);
  assert.equal(game.state.surveys.tejedoras, undefined);
  interact(game, 'tejedoras');
  choose(game);
  fieldSite(game, 'rueca', 1);
  game.act('lantern');
  note(game, 'abrigo');
  assert.ok(!game.state.flags.abrigo);
  fieldSite(game, 'abrigo', 0);
  fieldSite(game, 'mojon', 2);
  fieldResult(game, 'tejedoras', 1, 0, storage);
  assert.deepEqual(game.state.checkpoint, { x: -26, z: -83.6 });
  paramo(game, false);
  interact(game, 'cauce');
  choose(game);
  fieldSite(game, 'raiz', 0);
  note(game, 'shore');
  interact(game, 'west');
  choose(game, 0);
  interact(game, 'east');
  choose(game, 1);
  note(game, 'reflection');
  walk(game, 0, -46);
  walk(game, 0, -56);
  fieldSite(game, 'piedrarayada', 1);
  fieldSite(game, 'juncal', 2);
  walk(game, 0, -56);
  walk(game, 0, -46);
  fieldResult(game, 'cauce', 2, 0, storage);
  walk(game, 0, -46);
  walk(game, 0, -56);
  if (game.state.lantern) game.act('lantern');
  walk(game, -17, -66);
  for (let i = 0; i < 240; i++) {
    game.update(1 / 30);
    assert.equal(game.state.confused, 0);
  }
  note(game, 'reeds');
  interact(game, 'bells');
  for (const n of [0, 2, 1, 0]) choose(game, n);
  choose(game);
  interact(game, 'exit2');
  choose(game);
  interact(game, 'firma');
  choose(game);
  fieldSite(game, 'umbralrayado', 1);
  cave(game, false);
  fieldSite(game, 'paredeco', 0);
  fieldSite(game, 'ultimocalco', 2);
  fieldResult(game, 'firma', 0, 1, storage);
  assert.equal(game.journal().clues.filter((c) => c.title.startsWith('Informe · ')).length, 3);
  assert.equal(game.journal().map.markers.filter((c) => c.type === 'search').length, 2);
  interact(game, 'echo');
  choose(game, 0);
  choose(game);
  assert.equal(game.state.ended, 'devolver');
});
