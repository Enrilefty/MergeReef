'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {create}=require('../src/embeds.js');
const {atlases}=require('../scripts/export.js');
const core=require('../src/core.js');
const history=require('../src/history.js');
const catalog=require('../scripts/catalog.js')();
const mergedAt='2026-03-01T00:00:00Z';
const repo='a/b';
const url='https://example.com';
const data=core.snapshot(repo,[{author:'Octo',number:4,mergedAt,title:'Some "text" <b>'},
  {author:'kai',number:3,mergedAt},{author:'Kai',number:2,mergedAt}]);

test('README portraits give each person a safe hover target and reuse species files',()=>{
  for(const [theme,id] of [['desert','falcon'],['wetland','egret'],['lagoon','silk']]) {
    const config={theme,pool:[id],atlases:atlases(theme)};
    const pack=create(data,catalog,config,url);
    assert.equal(pack.linked.length,2);
    assert.equal(Object.keys(pack.files).length,1);
    assert.match(pack.linked[1],/@kai · PR #3 #2/);
    assert.match(pack.linked[1],/https:\/\/github.com\/kai/);
    assert.doesNotMatch(pack.markdown,/Some|<b>/);
    const svg=Object.values(pack.files)[0];
    assert.match(svg,/prefers-reduced-motion/);
    assert.doesNotMatch(svg,/script|href="https?:/);
    assert.deepEqual(create(data,catalog,{...config,demo:true},url).linked,[]);
  }
});

test('a full archive can credit a PR author outside the commit sample',()=>{
  const archive=history.fromSample(data);
  const commits=core.commitSnapshot(repo,[{author:'solo',sha:'e'.repeat(40),committedAt:mergedAt}]);
  const output=create(commits,catalog,{theme:'lagoon',archive},url);
  assert.equal(output.linked.length,2);
  assert.match(output.scene,/@Octo PR #4/);
  assert.equal(create(commits,catalog,{theme:'lagoon',archive:{...archive,repo:'a/c'}},url).linked.length,1);
});
