const test = require('node:test');
const assert = require('node:assert/strict');
const Game = require('../src/game.js');

function expedition(level) {
  const records = new Map();
  const storage = { getItem: (key) => records.get(key), setItem: (key, data) => records.set(key, data) };
  const events = [];
  const game = new Game({ storage, onEvent: (type, data) => events.push({ type, data }) });
  game.start();
  game.setLevel(level);
  return { game, storage, events };
}

function approach(game, id) {
  const target = game.state.entities.find((entity) => entity.id === id);
  Object.assign(game.state, { x: target.x, z: target.z + 1.3 });
  game.update(1 / 60);
  assert.equal(game.state.nearby?.id, id);
  assert.ok(game.act('interact'));
}

function startArena(game) {
  Object.assign(game.state.flags, {
    doorway: true, blockW: true, blockE: true, moonShard: true, riverShard: true,
    sunShard: true, mirror: true, seal: true
  });
  approach(game, 'summon');
  assert.equal(game.dialog.data.creature, 'guardian');
  game.choose(0);
}

test('El bestiario guarda el encuentro una vez y pausa el tiempo antes del primer ataque', () => {
  const { game, storage } = expedition(1);
  assert.equal(game.journal().bestiary.filter((b) => b.found).length, 1);
  assert.equal(game.state.enemy[0].hidden, true);
  game.state.z = -22;
  game.update(0.1);
  assert.equal(game.dialog.data.creature, 'madremonte');
  assert.equal(game.state.enemy[0].hidden, false);
  const time = game.state.time;
  for (let i = 0; i < 40; i++) game.update(0.25);
  assert.equal(game.state.time, time);
  assert.equal(game.state.health, 10);
  const field = game.journal().bestiary.find((beast) => beast.id === 'madremonte');
  assert.ok(field.attack && field.weakness && field.legend);
  game.choose(0);
  const resumed = new Game({ storage });
  assert.ok(resumed.resume());
  resumed.update(0.1);
  assert.equal(resumed.inDialog, false);
  assert.ok(resumed.journal().bestiary.find((b) => b.id === 'madremonte').found);
});

test('La luz se agota, el destello tiene alcance y demora y la fogata devuelve la carga', () => {
  const { game } = expedition(1);
  game.state.z = -22;
  game.update(0.1);
  game.choose(0);
  const enemy = game.state.enemy[0];
  assert.equal(game.act('flash'), true);
  assert.equal(game.state.lampCharge, 85);
  assert.ok(enemy.stunUntil > game.state.time);
  assert.equal(game.act('flash'), false);
  game.state.lampCharge = 0.1;
  game.act('lantern');
  game.update(0.25);
  assert.equal(game.state.lantern, false);
  assert.equal(game.state.lampCharge, 0);
  assert.equal(game.act('lantern'), false);
  approach(game, 'fire1');
  assert.equal(game.state.lampCharge, 100);
  assert.equal(game.state.flashCooldown, 0);
});

test('El Guardián requiere tocar las tres luces, apaga la fogata y recuerda la ronda al continuar', () => {
  const { game, storage } = expedition(3);
  startArena(game);
  const s = game.state;
  assert.equal(s.target.id, 'arenaLight');
  s.health = 4;
  s.lampCharge = 24;
  approach(game, 'fire3b');
  assert.equal(s.lampCharge, 24);
  assert.equal(s.health, 4);
  for (let i = 0; i < 350; i++) game.update(0.25);
  assert.equal(s.arenaRound, 0);
  assert.ok(!s.flags.waves);
  s.health = game.maxHealth;
  Object.assign(s, { x: s.arenaLight.x, z: s.arenaLight.z });
  game.update(0.05);
  assert.equal(s.arenaRound, 1);
  const resumed = new Game({ storage });
  assert.ok(resumed.resume());
  const r = resumed.state;
  assert.equal(r.arenaRound, 1);
  for (let i = 0; i < 28; i++) resumed.update(0.05);
  assert.ok(r.secondWave > 0);
  resumed.update(0.25);
  for (let i = 0; i < 40 && !r.rocks.length; i++) resumed.update(0.1);
  const rocks = r.rocks.map(rock => ({ ...rock }));
  assert.ok(rocks.length);
  resumed.save();
  const inWave = new Game({ storage });
  assert.ok(inWave.resume());
  assert.deepEqual(inWave.state.rocks, rocks);
  assert.equal(inWave.travelToCamp('fire3'), false);
  Object.assign(r, { x: r.arenaLight.x, z: r.arenaLight.z });
  resumed.update(0.05);
  resumed.update(0.05);
  assert.ok(r.hotStone);
  Object.assign(r, { x: r.arenaLight.x, z: r.arenaLight.z });
  resumed.update(0.05);
  assert.ok(r.flags.waves);
  assert.equal(r.arenaLight, null);
  approach(resumed, 'fire3b');
  assert.equal(r.lampCharge, 100);
});

test('Tras tres derrotas seguidas el pulso del Guardián baja de velocidad', () => {
  const { game } = expedition(3);
  startArena(game);
  game.update(0.1);
  const original = game.state.encounterTime;
  for (let i = 0; i < 3; i++) {
    game.state.health = 1;
    game.hit(1, 'Guardián', true);
  }
  assert.equal(game.state.guardianFailures, 3);
  assert.equal(game.state.arenaRound, 0);
  game.update(0.1);
  assert.ok(game.state.encounterTime < original);
});

test('El Mohán da más tiempo después de tres caídas en el cruce', () => {
  const { game } = expedition(2);
  const s = game.state;
  Object.assign(s.flags, { shore: true, west: true });
  Object.assign(s, { x: 0, z: -17 });
  game.update(0.1);
  assert.equal(game.dialog.data.creature, 'mohan');
  game.choose(0);
  const mohan = s.enemy.find(e => e.type === 'mohan');
  game.update(0.1);
  const before = mohan.beat;
  for (let i = 0; i < 3; i++) game.hit(1, 'Agua honda', true);
  assert.equal(s.creatureFailures.mohan, 3);
  game.update(0.1);
  assert.ok(mohan.beat - before < before);
  assert.ok(mohan.beat > before);
});

test('Un guardado antiguo ya terminado vuelve al Eco y conserva sus finales y memorias al elegir de nuevo', () => {
  const { game, storage } = expedition(3);
  const key = 'andes-perdidos.expedicion.v1';
  const old = JSON.parse(storage.getItem(key));
  Object.assign(old, { keys: ['Tierra','Agua','Memoria'], ended: 'devolver', decision: 'devolver',
    memories: ['m1','m2','m3','m4','m5','m6'],
    flags: { seal: true, summon: true, waves: true, resW: true, resE: true, quiz: true } });
  delete old.discoveredBeasts;
  delete old.endings;
  delete old.lampCharge;
  delete old.regionRevision;
  storage.setItem(key, JSON.stringify(old));
  assert.ok(game.resume());
  assert.equal(game.finished, false);
  assert.equal(game.state.lampCharge, 100);
  assert.deepEqual(game.state.endings, ['devolver']);
  assert.equal(game.journal().bestiary.filter(b => b.found).length, 5);
  assert.equal(game.state.nearby.id, 'echo');
  game.act('interact');
  game.choose(2);
  game.choose(0);
  assert.equal(game.state.ended, 'reunir');
  assert.deepEqual(game.state.endings, ['devolver', 'reunir']);
});

test('Continuar en la balsa conserva el viaje en ambas direcciones', () => {
  const { game, storage } = expedition(2);
  const s = game.state;
  Object.assign(s.flags, { shore: true, west: true, east: true, step1: true, step2: true, step3: true });
  s.discoveredBeasts = ['mohan', 'patasola'];
  for (const north of [true, false]) {
    const raft = s.entities.find(e => e.id === 'raft');
    Object.assign(s, { x: raft.x, z: raft.z });
    game.update(0.01);
    assert.ok(game.act('interact'));
    for (let i = 0; i < 18; i++) game.update(0.1);
    assert.ok(s.ride);
    assert.equal(game.travelToCamp('fire2'), false);
    game.save();
    const resumed = new Game({ storage });
    assert.ok(resumed.resume());
    assert.equal(resumed.state.ride.t, s.ride.t);
    for (let i = 0; i < 12; i++) resumed.update(0.1);
    assert.equal(resumed.state.health, s.health);
    assert.equal(resumed.state.flags.raftNorth, north);
    assert.equal(resumed.state.flags.reflection, true);
    assert.equal(resumed.state.ride, null);
    for (let i = 0; i < 12; i++) game.update(0.1);
  }
});

test('Continuar en el aire conserva el salto y la última orilla firme del páramo', () => {
  const { game, storage } = expedition(1);
  const s = game.state;
  s.discoveredBeasts = ['madremonte'];
  Object.assign(s, { x: 6, z: -46.9, angle: 0 });
  game.update(0.04, { dz: -1 });
  const shore = { ...s.lastBank };
  assert.ok(game.act('dodge'));
  game.update(0.13);
  assert.ok(s.z < -47.5);
  game.save();
  const resumed = new Game({ storage });
  resumed.resume();
  assert.equal(resumed.state.jumpTime, s.jumpTime);
  assert.deepEqual(resumed.state.lastBank, shore);
  for (let i = 0; i < 12; i++) resumed.update(0.1);
  assert.equal(resumed.state.z, shore.z);
  assert.equal(resumed.state.health, 9);
});

test('La llave termina de girar al continuar y las fogatas conservan el destino del viaje', () => {
  const { game, storage } = expedition(1);
  const s = game.state;
  s.keys = ['Tierra'];
  s.discoveredBeasts = ['madremonte'];
  s.flags.stars = true;
  approach(game, 'exit1');
  if (game.inDialog) game.choose(0);
  game.update(0.25);
  assert.equal(s.opening.id, 'exit1');
  game.save();
  const resumed = new Game({ storage });
  resumed.resume();
  assert.deepEqual(resumed.state.opening, s.opening);
  assert.equal(resumed.travelToCamp('fire1'), false);
  for (let i = 0; i < 6; i++) resumed.update(0.2);
  assert.equal(resumed.state.level, 2);
  assert.ok(resumed.state.flags.unlockexit1);
  assert.ok(resumed.travelToCamp('fire1'));
  assert.ok(resumed.resume());
  assert.equal(resumed.state.level, 1);
  assert.deepEqual(resumed.state.checkpoint, { x: -9, z: -16.2 });
  assert.ok(resumed.travelToCamp('fire2'));
  assert.equal(resumed.state.level, 2);
  assert.ok(resumed.state.flags.unlockexit1);
});
