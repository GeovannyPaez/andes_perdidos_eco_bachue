'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Game = require('../src/game.js');

function expedition() {
  const files = new Map();
  const storage = { getItem: (k) => files.get(k), setItem: (k, v) => files.set(k, v) };
  const game = new Game({ storage });
  game.start(true);
  return game;
}

// Sitúa un punto de control junto al hallazgo y entra por la acción pública.
function arrive(game, id) {
  const site = game.state.entities.find((e) => e.id === id);
  Object.assign(game.state, { x: site.x, z: site.z + 1 });
  assert.ok(game.act('interact'));
}

test('Dibujar y guardar figuras completan el álbum y conceden el mismo sexto corazón', () => {
  const game = expedition();
  assert.equal(game.collection().filter((item) => item.found).length, 0);
  for (const [level, choice] of [
    [1, 0],
    [2, 1],
    [3, 0]
  ]) {
    game.setLevel(level);
    arrive(game, 'gold' + level);
    assert.ok(game.choose(choice));
  }
  assert.equal(game.figureCount, 3);
  assert.equal(game.maxHealth, 12);
  assert.equal(game.state.health, 12);
  assert.equal(game.state.offerings, 1);
  assert.equal(
    game.collection().filter((entry) => entry.group === 'Figuras de oro' && entry.found).length,
    3
  );
  assert.ok(game.resume());
  assert.equal(game.maxHealth, 12);
  game.state.health = 10;
  arrive(game, 'fire3');
  assert.equal(game.state.health, 12);
});

test('El mapa permite volver a regiones conocidas, recargar y reanudar junto a la fogata elegida', () => {
  const game = expedition();
  assert.deepEqual(
    game.camps().map((c) => c.id),
    ['fire1']
  );
  assert.equal(game.travelToCamp('fire3b'), false);
  arrive(game, 'fire1b');
  game.setLevel(2);
  game.state.lampCharge = 5;
  assert.equal(game.travelToCamp('fire1b'), true);
  const expected = { ...game.state.checkpoint };
  assert.equal(game.state.lampCharge, 100);
  assert.equal(game.state.level, 1);
  assert.ok(game.resume());
  assert.deepEqual({ x: game.state.x, z: game.state.z }, expected);
  assert.equal(game.travelToCamp('fire2'), true);
  assert.ok(game.state.keys.includes('Tierra'));
  game.setLevel(3);
  game.state.flags.summon = true;
  assert.equal(game.travelToCamp('fire1'), false);
  game.state.flags.waves = true;
  assert.equal(game.travelToCamp('fire1'), true);
});

test('Una nota breve conserva el texto de campo en el diario tras reanudar', () => {
  const game = expedition();
  arrive(game, 'trail');
  const summary = game.dialog.data.text;
  assert.ok(game.choose(0));
  assert.ok(game.resume());
  assert.ok(game.journal().clues.some((c) => c.text.startsWith(summary) && c.text.length > summary.length));
});
