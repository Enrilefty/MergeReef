'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {capture,samples}=require('../scripts/public-samples.js');
const repo=require('../reef.config.json').repo;
const info={full_name:repo,private:false,visibility:'public'};
const row={sha:'1'.repeat(40),author:{login:'creature'},commit:{
  author:{name:'Full Name',email:'person@example.org',date:'2026-11-01T00:01:02Z'},
  message:'long commit title'
}};

test('publication samples check visibility before reading commits and omit names, email and messages',()=>{
  const result=capture(repo,route=>route.includes('/commits')?[row]:info);
  const list=samples([result]);
  assert.equal(list[0].commits[0].author,'creature');
  assert.doesNotMatch(JSON.stringify(result),/example.org|Full Name|long commit/);
  for(const wrong of [{private:true},{visibility:'internal'},{full_name:'other/reef'},{private:null}]) {
    let n=0;
    assert.throws(()=>capture(repo,()=>{n++;return {...info,...wrong};}),/public/);
    assert.equal(n,1);
  }
  assert.throws(()=>capture('other/project',()=>{throw new Error('should not query');}),/owner mismatch/);
  assert.throws(()=>samples([{...result,visibility:'private'}]),/public/);
});
