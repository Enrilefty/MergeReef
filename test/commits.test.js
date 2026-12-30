'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../src/core.js');
const git = require('../src/github.js');
const repo = 'ocean-lab/tides';
const commit = {
  sha: '1'.repeat(40), author: null,
  commit: { author: { name: 'kelp', email: 'not-shared@example.org', date: '2026-04-02T12:00:00Z' },
    message: 'Add more coral\n\nPrivate details stay out' }
};

test('author snapshots carry no email, bodies, or invented PRs', () => {
  const data = core.fromCommits(repo, [commit, commit]);
  assert.equal(data.commits.length, 1);
  assert.equal(data.commits[0].local, true);
  assert.equal(data.pulls, undefined);
  assert.equal(data.commits[0].title, 'Add more coral');
  assert.equal(JSON.stringify(data).includes('@'), false);
  assert.deepEqual(core.parseFile(JSON.stringify(data)), data);
  assert.throws(() => core.commitSnapshot(repo, [{ ...data.commits[0], sha: 'bad' }]));
});

test('Git display names do not impersonate linked accounts or disclose free text', () => {
  const linked = { ...commit, author: { login: 'kelp' }, sha: '2'.repeat(40) };
  const raw = { ...commit, sha: '3'.repeat(40), commit: { ...commit.commit,
    author: { ...commit.commit.author, name: 'A Personal Name' } } };
  const data = core.fromCommits(repo, [commit, linked, raw]);
  assert.equal(core.school(data).length, 3);
  assert.ok(data.commits.some(c => c.author.startsWith('git-')));
  assert.ok(!JSON.stringify(data).includes('Personal'));
});

test('auto mode falls back to commit authors only when no matching PRs exist', async () => {
  const request = async url => Response.json(url.includes('/commits?') ? [commit] : []);
  const result = await git.reef(repo, { request });
  assert.equal(result.fallback, true);
  assert.equal(result.data.format, core.COMMIT_VERSION);
  assert.equal((await git.reef(repo, { request, mode: 'pulls' })).data.pulls.length, 0);
  await assert.rejects(git.reef(repo, { request: async () => new Response(null, { status: 404 }) }),
    { code: 'notFound' });
});
