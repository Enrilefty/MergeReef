'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const trails=require('../src/trails.js');
const hab=require('../src/habitats.js');
const core=require('../src/core.js');
const demo=core.school(require('../examples/tidepool.json'));

test('walkers stay grounded, paddlers stay in water and fliers clear the canopy edges',()=>{
  for (const [theme,items] of Object.entries(hab.LAND)) {
    for (const [w,h] of [[960,408],[320,304]]) {
      for (const cast of [items,...items.map(i=>[i])]) {
        for (const count of [1,5,12]) {
          const fish=trails.layout(demo.slice(0,count),cast,'a/b',{theme},w,h);
          for (const f of fish) {
            const route=trails.keyframes(f);
            assert.equal(route.at(-1).p,1);
            for (let i=0;i<=100;i++) {
              const pos=trails.path(f,i/100);
              const x=f.cx+pos.x, y=f.cy+pos.y;
              assert.ok(x>=29*f.size && x<=w-29*f.size);
              if (f.air) assert.ok(y>=f.size*23 && y<h*.65);
              else if (theme==='wetland') assert.ok(y>h*.62 && y<h*.9);
              else assert.ok(y===f.cy && y>=h*.77 && y<h*.93);
              assert.ok(pos.turn>=.65);
            }
            if (!f.air) assert.ok(trails.path(f,.25).idle);
          }
        }
      }
    }
  }
});

test('a held animal remains selectable, then resumes at the same point in its stride',()=>{
  const theme='rainforest';
  const fish=trails.layout(demo,hab.LAND[theme],'a/b',{theme},960,408);
  const held=fish[0], x=held.x;
  const scene={fish,held,time:0};
  assert.equal(trails.hit(scene,x,held.y),held);
  trails.tick(scene,1);
  assert.equal(held.x,x);
  scene.held=null;
  trails.tick(scene,1/30);
  assert.ok(Math.abs(held.x-x)<8);
  assert.equal(scene.time,1+1/30);
});
