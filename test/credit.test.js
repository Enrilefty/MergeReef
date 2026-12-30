'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const core=require('../src/core.js');
const history=require('../src/history.js');
const rows=Array.from({length:6},(_,i)=>({
  number:i+1,author:{login:i===4?'kai':'KAI'},mergedAt:'2026-05-01T00:00:00Z'
}));
const archive=history.pack('a/b',rows);
const people=()=>core.school(core.commitSnapshot('a/b',[false,true].map((local,i)=>({
  sha:String(i).repeat(40),local,author:'Kai',committedAt:rows[0].mergedAt
}))));

test('commit hover credits include only exact repo and linked account PRs',()=>{
  const cast=history.withMerges(people(),'A/B',archive);
  const who=cast.find(p=>!p.local);
  const card=core.credit(who);
  assert.equal(card.name,'@Kai');
  assert.equal(card.count,6);
  assert.equal(card.detail,'PR #6 #5 #4 +3');
  assert.equal(core.credit(cast.find(p=>p.local)).count,0);
  assert.equal(core.credit(history.withMerges(people(),'a/other',archive).find(p=>!p.local)).count,0);
  assert.match(core.credit(people()[0]).detail,/Commit /);
});

test('the published cast uses real merge numbers and skips anonymous rows',()=>{
  const data=history.asSample(history.pack('a/b',[...rows,{...rows[0],number:7,author:null}]));
  assert.equal(data.pulls.length,6);
  assert.equal(core.school(data).length,1);
  const credit=core.credit(core.school(data)[0]);
  assert.equal(credit.latest.number,6);
  assert.equal(credit.count,6);
  assert.equal(credit.latest.title,'');
});
