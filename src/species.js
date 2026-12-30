/* Two consumers share this contract: the workshop in the browser and the CLI. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core.js'));
  else root.ReefSpecies = factory(root.ReefCore);
})(globalThis, core => {
  'use strict';
  const WIDTH = 20;
  const HEIGHT = 14;
  const ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
  const COLOR = /^#[a-f0-9]{6}$/i;
  const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
  const POOLS = Object.freeze({
    classic: ['blueberry','bubble','ember','midnight','mint','mochi','orchid','pearl','pistachio','silk','sunbeam','tangerine'],
    polar: ['ice','tux','orion','pearl','mint','luna','saw','blueberry'],
    garden: ['bamboo','mochi','koi','pistachio','prawn','silk','pumpkin','bubble'],
    deep: ['orchid','midnight','ember','dumbo','pearl','ribbon','saw','orion'],
    festival: ['poppy','sunbeam','ember','prawn','tangerine','pumpkin','silk','koi']
  });

  function validate(item) {
    const fail = field => { throw new core.ReefError('badSpecies', field); };
    if (!item || typeof item.id !== 'string' || item.id.length > 32 || !ID.test(item.id)) fail('id');
    for (const lang of ['zh', 'en']) {
      const name = item.name?.[lang];
      if (typeof name !== 'string' || !name.trim() || name.length > 36 ||
        /[<>\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(name)) fail('name');
    }
    if (item.artist !== undefined && (typeof item.artist !== 'string' || !LOGIN.test(item.artist))) {
      fail('artist');
    }
    if (!Array.isArray(item.colors) || item.colors.length !== 8 ||
      item.colors.some(color => typeof color !== 'string' || !COLOR.test(color))) fail('colors');
    if (!Array.isArray(item.pixels) || item.pixels.length !== HEIGHT ||
      item.pixels.some(line => typeof line !== 'string' || line.length !== WIDTH || /[^1-8.]/.test(line)) ||
      !item.pixels.some(line => /[1-8]/.test(line))) fail('pixels');
    const extra = Object.keys(item).find(k => !['id', 'name', 'artist', 'colors', 'pixels'].includes(k));
    if (extra !== undefined || Object.keys(item.name).length !== 2) fail('fields');
    return item;
  }

  function collection(items) {
    if (!Array.isArray(items) || !items.length) throw new core.ReefError('badSpecies', 'empty');
    const ids = new Set();
    for (const item of items) {
      validate(item);
      if (ids.has(item.id)) throw new core.ReefError('badSpecies', 'duplicate');
      ids.add(item.id);
    }
    return items;
  }

  function pool(items, choice = 'classic') {
    if (choice === 'all') return items;
    const ids = Array.isArray(choice) ? choice :
      typeof choice === 'string' && Object.hasOwn(POOLS, choice) ? POOLS[choice] : [];
    if (!ids.length || ids.length > 48 || new Set(ids).size !== ids.length) {
      throw new core.ReefError('badPool');
    }
    return ids.map(id => {
      const item = items.find(i => i.id === id);
      if (!item) throw new core.ReefError('badPool', id);
      return item;
    });
  }

  // Rendezvous hashing only considers the owner's pool. Credits are never overrides.
  function pick(items, author, repo = '') {
    let winner, high = -1;
    for (const item of items) {
      const score = core.seed(repo + '/' + author + '/' + item.id);
      if (score > high || (score === high && item.id < winner.id)) {
        winner = item;
        high = score;
      }
    }
    return winner;
  }

  // Coalesce adjacent pixels into horizontal runs for both Canvas and SVG.
  function runs(item) {
    const out = [];
    item.pixels.forEach((line, y) => {
      for (let x = 0; x < WIDTH;) {
        let end = x + 1;
        while (end < WIDTH && line[end] === line[x]) end++;
        if (line[x] !== '.') out.push([x, y, end - x, item.colors[Number(line[x]) - 1]]);
        x = end;
      }
    });
    return out;
  }

  function stringify(item) {
    validate(item);
    const name = '{ "zh": ' + JSON.stringify(item.name.zh) + ', "en": ' + JSON.stringify(item.name.en) + ' }';
    return [
      '{', '  "id": "' + item.id + '",', '  "name": ' + name + ',',
      ...(item.artist ? ['  "artist": "' + item.artist + '",'] : []),
      '  "colors": ["' + item.colors.join('", "') + '"],',
      '  "pixels": [', '    "' + item.pixels.join('",\n    "') + '"', '  ]', '}', ''
    ].join('\n');
  }
  return { WIDTH, HEIGHT, validate, collection, pick, runs, stringify, pool, POOLS };
});
