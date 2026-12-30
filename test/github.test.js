'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('../src/github.js');
const repo = 'ocean-lab/tides';
const row = { user: { login: 'blue' }, number: 2, title: 'Swim!', state: 'closed',
  merged_at: '2026-06-08T09:08:07Z' };

test('loads bounded pages, deduplicates results, and stops when there is no next link', async () => {
  let calls = 0;
  const request = async (url, opts) => {
    calls++;
    assert.equal(new URL(url).origin, 'https://api.github.com');
    assert.equal(new URL(url).searchParams.get('page'), String(calls));
    assert.equal(opts.credentials, 'omit');
    assert.equal(opts.headers.Authorization, undefined);
    assert.ok(url.includes('state=closed&per_page=100&sort=updated&direction=desc'));
    return calls === 1
      ? Response.json([row, { ...row, merged_at: null }], { headers: { Link: '<ignored>; rel="next"' } })
      : Response.json([row, { ...row, number: 3 }]);
  };
  const { data, scanned, hasMore } = await load(repo, { pages: 5, request });
  assert.equal(calls, 2);
  assert.equal(scanned, 4);
  assert.equal(hasMore, false);
  assert.equal(data.pulls.length, 2);
});

test('indicates partial data when the configured page limit is reached', async () => {
  const request = async () => Response.json([row], { headers: { Link: '<more>; rel="next"' } });
  assert.equal((await load(repo, { request })).hasMore, true);
});

test('reports auth/rate limit, bad repositories, invalid responses, and offline conditions', async () => {
  for (const [status, code] of [[403, 'limited'], [429, 'limited'], [404, 'notFound'], [500, 'badResponse']]) {
    await assert.rejects(load(repo, { request: async () => new Response(null, { status }) }), { code });
  }
  await assert.rejects(load(repo, { request: async () => { throw new Error(); } }), { code: 'network' });
  await assert.rejects(load(repo, { pages: 999 }), { code: 'invalidPages' });
});

test('distinguishes timeouts from caller cancellation', async () => {
  const request = (_, { signal }) => new Promise((_, reject) => {
    if (signal.aborted) reject(new Error());
    else signal.addEventListener('abort', () => reject(new Error()));
  });
  await assert.rejects(load(repo, { request, timeout: 10 }), { code: 'timeout' });
  await assert.rejects(load(repo, { request, signal: AbortSignal.abort() }), { code: 'cancelled' });
});
