'use strict';
const fs = require('node:fs');
const path = require('node:path');
const species = require('../src/species.js');

function catalog(dir = path.join(__dirname, '..', 'species')) {
  const entries = fs.readdirSync(dir).filter(file => file.endsWith('.json')).sort();
  return species.collection(entries.map(file => {
    const filename = path.join(dir, file);
    const info = fs.lstatSync(filename);
    if (!info.isFile() || info.size > 4096) throw new Error(file + ': expected a JSON file up to 4 KiB');
    try {
      const item = species.validate(JSON.parse(fs.readFileSync(filename, 'utf8')));
      if (file !== item.id + '.json') throw new Error('filename must match id');
      return item;
    } catch (error) {
      throw new Error(file + ': ' + (error.detail || error.message));
    }
  }));
}

if (require.main === module) console.log('Valid species:', catalog().map(s => s.id).join(', '));
module.exports = catalog;
