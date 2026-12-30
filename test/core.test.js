'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../src/core.js');

const first = { author: 'Clam', number: 4, title: 'Fix typo', mergedAt: '2026-10-02T00:00:00Z' };
const repo = 'ocean-lab/tides';

test('accepts a GitHub URL, a clone URL and owner/repo, rejects unrelated paths', () => {
  for (const url of [repo, ' https://github.com/' + repo + '/ ', 'https://github.com/' + repo + '.git']) {
    assert.equal(core.slug(url), repo);
  }
  for (const s of ['https://example.org/a/b', 'a/b/issues', 'a/..', 'a/b?token=123', '', '/a', 'b/％', 'a/b#c']) {
    assert.throws(() => core.slug(s), { code: 'invalidRepo' });
  }
});

test('a closed PR must be merged and have an attributable author', () => {
  const pr = { state: 'closed', merged_at: first.mergedAt, user: { login: first.author },
    number: first.number, title: first.title, body: 'private notes are never copied' };
  const data = core.fromGitHub(repo, [pr, { ...pr, number: 5, merged_at: null },
    { ...pr, number: 6, state: 'open' }, { ...pr, number: 7, user: null }, null]);
  assert.equal(data.pulls.length, 1);
  assert.equal(data.pulls[0].author, first.author);
  assert.equal(JSON.stringify(data).includes('private notes'), false);
  assert.deepEqual(core.parseFile(JSON.stringify(data)), data);
});

test('one person per case-insensitive login, newest merged PR first, no duplicated numbers', () => {
  const data = core.snapshot(repo, [first, { ...first, number: 3, author: 'kelp' },
    { ...first, number: 7, author: 'clam' }, first, { ...first, number: 8, author: 'reef[bot]' }]);
  const fish = core.school(data);
  assert.equal(data.pulls.length, 4);
  assert.equal(fish.length, 2);
  assert.deepEqual(fish[0].entries.map(pr => pr.number), [7, 4]);
  assert.equal(fish[0].seed, core.seed('CLAM'));
  assert.equal(core.school(data, true).length, 3);
});

test('import validates version, structure, dates, author names and PR numbers', () => {
  assert.throws(() => core.parseFile('xyz'), { code: 'invalidFile' });
  assert.throws(() => core.parseFile('{}'), { code: 'invalidFile' });
  for (const bad of [null, { number: -1 }, { author: '<tag>' }, { number: 2.1 }, { mergedAt: '1' }]) {
    assert.throws(() => core.snapshot(repo, [bad === null ? null : { ...first, ...bad }]), { code: 'invalidPull' });
  }
  assert.equal(core.snapshot(repo, [{ ...first, title: 'A\u202eB' }]).pulls[0].title, 'A B');
});
