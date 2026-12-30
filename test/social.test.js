'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../src/core.js');
const { reef } = require('../src/github.js');
const { render } = require('../scripts/export.js');
const repo = 'ocean-lab/tides';

test('star clusters are contiguous, exact and bounded, including empty and large repos', () => {
  for (const count of [0,1,2,9,10,15,16,17,30,88,312,1000000,Number.MAX_SAFE_INTEGER]) {
    const data = core.starSnapshot(repo,count);
    assert.deepEqual(core.parseFile(JSON.stringify(data)),data);
    const clusters = core.school(data);
    assert.equal(clusters.reduce((sum,group) => sum+group.weight,0),count);
    assert.ok(clusters.length <= 15);
    assert.equal(clusters.at(-1)?.end ?? 0,count);
    for (let i=1;i<clusters.length;i++) assert.equal(clusters[i].start,clusters[i-1].end+1);
  }
  for (const bad of ['23',-1,1.4,1e30]) assert.throws(()=>core.starSnapshot(repo,bad));
});

test('star mode makes one request for a total and never invents a login', async () => {
  const {data} = await reef(repo,{mode:'stars',pages:10,request:async url => {
    assert.equal(url,'https://api.github.com/repos/'+repo);
    return Response.json({ stargazers_count: 99, watchers_count: 1 });
  }});
  const image = render(data);
  assert.match(image,/99 STARS/);
  assert.doesNotMatch(image,/PR AUTHOR|COMMIT AUTHOR|@★/);
  assert.equal(core.kind(data),'stars');
});

test('fork mode keeps only public forks and binds the owner to the canonical path', async () => {
  const row = { owner:{login:'coral'}, full_name:'coral/tides', created_at:'2026-11-11T11:11:11Z' };
  const { data } = await reef(repo,{mode:'forks',request:async url=>{
    assert.ok(url.includes('/forks?sort=newest'));
    return Response.json([row, row, { ...row, private:true, full_name:'coral/private' }]);
  }});
  assert.equal(data.forks.length,1);
  assert.equal(core.school(data)[0].author,'coral');
  assert.deepEqual(core.parseFile(JSON.stringify(data)),data);
  assert.match(render(data),/1 FORK OWNER/);
  assert.throws(()=>core.fromForks(repo,[{...row,full_name:'other/name'}]),{code:'invalidFork'});
  assert.throws(()=>core.fromForks(repo,[{...row,full_name:'https://other.org/name'}]));
});

test('an empty repo yields an empty state', async () => {
  const {data}=await reef(repo,{mode:'commits',request:async()=>new Response(null,{status:409})});
  assert.deepEqual(data.commits,[]);
});
