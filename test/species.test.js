'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const species = require('../src/species.js');
const items = require('../scripts/catalog.js')();

test('all species pass validation and round trip through the editor format', () => {
  assert.ok(items.length >= 12);
  for (const item of items) {
    assert.deepEqual(JSON.parse(species.stringify(item)), item);
    const size = species.runs(item).reduce((total, [, , width]) => total + width, 0);
    assert.equal(size, item.pixels.join('').replaceAll('.', '').length);
  }
});

test('reject invalid palettes, dangerous names, empty sprites and repeated IDs', () => {
  const fish = items[0];
  for (const bad of [{ id: '../no' }, { name: { en: '<bad>', zh: '鱼' } }, { colors: ['white'] },
    { pixels: [] }, { pixels: Array(14).fill('.'.repeat(20)) }, { artist: 'bad/name' }, { href: 'url' }]) {
    assert.throws(() => species.validate({ ...fish, ...bad }), { code: 'badSpecies' });
  }
  assert.throws(() => species.collection([fish, fish]), { detail: 'duplicate' });
});

test('selection survives sorting and rewards an artist with their own design', () => {
  const a = species.pick(items, 'Fin');
  assert.equal(species.pick([...items].reverse(), 'fin'), a);
  const mine = { ...items[1], id: 'my-fish', artist: 'FIN' };
  assert.equal(species.pick([...items, mine], 'fin'), mine);
  for (const f of items) {
    if (a !== f) assert.equal(species.pick(items.filter(x => x !== f), 'Fin'), a);
  }
});
