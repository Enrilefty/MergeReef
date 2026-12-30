#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const core = require('../src/core.js');
const github = require('../src/github.js');
const card = require('../src/card.js');
const catalog = require('./catalog.js');

function background(theme = 'lagoon', small = false) {
  if (!card.THEMES.includes(theme)) throw new Error('Expected --theme ' + card.THEMES.join(', '));
  const name = theme + (small ? '-small' : '');
  return Object.fromEntries(card.PLANES.map(key => {
    const suffix = key === 'water' ? '' : '-' + key;
    const bytes = fs.readFileSync(path.join(__dirname, '..', 'art', name + suffix + '.png'));
    return [key,'data:image/png;base64,' + bytes.toString('base64')];
  }));
}

function render(data, options = {}) {
  return card.svg(data, catalog(), background(options.theme), options);
}

async function main() {
  const { values: opts, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      from: { type: 'string' }, mode: { type: 'string', default: 'auto' },
      pool: { type: 'string', default: 'classic' }, animals: { type: 'string' },
      theme: { type: 'string', default: 'lagoon' }, pages: { type: 'string', default: '1' },
      out: { type: 'string', default: 'out/reef.svg' }, snapshot: { type: 'string' },
      bots: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }
    }
  });
  if (opts.help || positionals.length + Number(Boolean(opts.from)) !== 1) {
    console.log('node scripts/export.js OWNER/REPO | --from reef.json\n' +
      '  [--mode auto|pulls|commits|forks|stars] [--theme ' + card.THEMES.join('|') + '] [--pages 1..10]\n' +
      '  [--pool classic|all|polar|garden|deep|festival | --animals ice,orion]\n' +
      '  [--bots] [--out out/reef.svg] [--snapshot out/reef.json]');
    if (!opts.help) process.exitCode = 1;
    return;
  }
  const save = (target, text) => {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text, 'utf8');
  };
  if (!/\.svg$/i.test(opts.out) || (opts.snapshot && !/\.json$/i.test(opts.snapshot))) {
    throw new Error('Expected .svg output and .json snapshot paths.');
  }
  const result = opts.from
    ? { data: core.parseFile(fs.readFileSync(opts.from, 'utf8')) }
    : await github.reef(positionals[0], { mode: opts.mode, pages: Number(opts.pages), bots: opts.bots });
  const { data } = result;
  if (opts.animals !== undefined) opts.pool = opts.animals.split(',').map(id => id.trim());
  const image = render(data, opts);
  save(opts.out, image);
  if (opts.snapshot) save(opts.snapshot, JSON.stringify(data, null, 2) + '\n');
  if (result.fallback) console.log('No eligible PR authors in the sample. Showing commit authors.');
  console.log(data.repo, core.kind(data), data.stars ?? core.records(data).length,
    '· fish', Math.min(card.MAX_FISH, core.school(data, opts.bots).length), '·', opts.out);
  if (result.hasMore) console.log('Partial sample. Scanned', result.scanned, 'records.');
}

if (require.main === module) main().catch(err => {
  console.error('MergeReef:', err.message);
  process.exitCode = 1;
});
module.exports = { background, render };
