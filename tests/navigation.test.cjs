'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const Game = require('../src/game.js');
const { Guide, controls, findRoute, screenMovement, wrap } = require('../src/navigation.js');

test('La dirección de pantalla sigue a la cámara en los cuatro puntos cardinales', () => {
  for (let i = 0; i < 4; i++) {
    const yaw = (i * Math.PI) / 2, f = screenMovement(0, -1, yaw);
    const actual = Math.atan2(f.dx, -f.dz);
    assert.ok(Math.abs(wrap(actual - yaw)) < 1e-9);
    const right = screenMovement(1, 0, yaw);
    assert.ok(Math.abs(wrap(Math.atan2(right.dx, -right.dz) - yaw - Math.PI / 2)) < 1e-9);
  }
});

test('La palanca y la cámara admiten dos dedos independientes y liberan controles cancelados', () => {
  const canvas = { setPointerCapture() {} };
  const pad = {
    firstElementChild: { style: {} }, classList: { toggle() {}, remove() {} }, setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 })
  };
  const e = (id, x, y) => ({ pointerId: id, pointerType: 'touch', clientX: x, clientY: y, button: 0, preventDefault() {} });
  const input = controls(canvas, pad, () => true);
  pad.onpointerdown(e(5, 50, 50));
  pad.onpointermove(e(5, 50, 14));
  assert.equal(input.z, -1);
  assert.equal(input.sprint, true);
  canvas.onpointerdown(e(8, 100, 100));
  canvas.onpointermove(e(8, 140, 90));
  assert.notEqual(input.yaw, 0);
  assert.equal(input.z, -1);
  canvas.onpointercancel(e(8, 140, 90));
  pad.onlostpointercapture(e(5, 50, 14));
  assert.equal(input.z, 0);
  assert.equal(input.sprint, false);
});

test('El rastro cruza el tronco y conserva un margen frente al barranco', () => {
  const g = new Game();
  g.setLevel(1);
  const s = g.state;
  Object.assign(s, { x: -20, z: -41 });
  const goal = s.entities.find((e) => e.id === 'wing');
  const path = findRoute(s, goal, Game.terrainAt);
  let crossed = false;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], samples = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1);
    for (let j = 0; j <= samples; j++) {
      const u = j / samples, x = a.x + u * (b.x - a.x), z = a.z + u * (b.z - a.z);
      if (Game.terrainAt(s, x, z) === 'log') crossed = true;
      for (const f of [-0.15, 0.15]) assert.notEqual(Game.terrainAt(s, x + f, z), 'chasm');
      for (const c of s.collision) assert.ok(Math.hypot(x - c.x, z - c.z) >= c.r);
    }
  }
  assert.ok(crossed);
  assert.ok(Math.hypot(path.at(-1).x - goal.x, path.at(-1).z - goal.z) <= 3.2);
});

test('La guía espera ante una puerta cerrada y vuelve a buscar al jugador tras una pausa en el camino', () => {
  const g = new Game();
  g.setLevel(3);
  const s = g.state, guide = new Guide();
  Object.assign(s, { x: 3, z: -10, target: s.entities.find(e => e.id === 'echo') });
  assert.ok(guide.update(s, Game.terrainAt).path.every(p => p.z >= -42.5));
  s.flags.seal = true;
  s.time += 2;
  assert.ok(guide.update(s, Game.terrainAt).path.at(-1).z < -85);
  const route = guide.route;
  s.time += 21;
  assert.equal(guide.update(s, Game.terrainAt).lost, true);
  assert.equal(guide.route, route);
});

test('Al regresar a una fogata de la laguna, la polilla guía por las piedras hasta el amarre', () => {
  const g = new Game();
  g.setLevel(2);
  const s = g.state, guide = new Guide(), get = (id) => s.entities.find(e => e.id === id);
  Object.assign(s.flags, { west: true, east: true, reflection: true, raftNorth: true });
  Object.assign(s, { x: -4, z: -15, raftZ: -56, target: get('exit2') });
  for (const id of ['step1', 'step2', 'step3', 'east', 'dockS']) {
    const step = guide.update(s, Game.terrainAt).path.at(-1);
    assert.ok(Math.hypot(step.x - get(id).x, step.z - get(id).z) <= 2, 'Próximo punto: ' + id);
    Object.assign(s, { x: id === 'east' ? 0 : get(id).x, z: get(id).z, time: s.time + 1 });
  }
});
