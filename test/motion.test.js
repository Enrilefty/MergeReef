'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const motion = require('../src/motion.js');
const core = require('../src/core.js');
const species = require('../src/species.js');
const items = species.pool(require('../scripts/catalog.js')(), 'classic');
const demo = core.parseFile(JSON.stringify(require('../examples/tidepool.json')));
const people = core.school(demo);

test('the fictional offline example demonstrates all twelve starter species', () => {
  assert.equal(people.length, 12);
  assert.equal(new Set(people.map(p => species.pick(items, p.author, demo.repo).id)).size, 12);
});

test('each author has a hittable starting position on desktop and mobile', () => {
  for (const [w,h] of [[1120,476],[680,398],[342,360],[280,352]]) {
    for (const n of [1, 5, 12, motion.LIMIT]) {
      const list = people.concat(people).slice(0,n);
      const scene = { width:w, height:h, time:0, crumbs:[], fish:motion.layout(list,w,h) };
      for (const f of scene.fish) assert.equal(motion.hit(scene,f.x,f.y),f);
      for (let i = 0; i < 900; i++) {
        if (i % 300 === 0) motion.drop(scene,w-5,0);
        motion.tick(scene,1/30);
        for (const f of scene.fish) {
          assert.ok(f.x >= 10*f.size - 1 && f.x <= w-10*f.size+1);
          assert.ok(f.y >= 7*f.size - 1 && f.y <= h-7*f.size+1);
        }
      }
      assert.equal(scene.crumbs.length,0);
    }
  }
});

test('feeding is bounded, temporary and attracts fish', () => {
  const scene = {width:960,height:408,time:0,crumbs:[],fish:motion.layout(people,960,408)};
  for (let i=0;i<500;i++) motion.drop(scene,480,210);
  assert.ok(scene.crumbs.length<=28);
  for (let i=0;i<200;i++) motion.tick(scene,1/30);
  assert.ok(scene.fish.some(f=>f.ateAt>0));
  assert.equal(scene.crumbs.length,0);
});

test('held animals continue breathing without jumping forward when released',()=>{
  for (const gait of ['glide','pulse','scuttle','dart']) {
    const scene={width:960,height:408,time:0,crumbs:[],fish:motion.layout(people.slice(0,1),960,408)};
    const f=scene.fish[0];
    f.gait=gait;
    for(let i=0;i<120;i++)motion.tick(scene,1/30);
    const {x,y,beat,swim}=f;
    scene.held=f;
    for(let i=0;i<200;i++)motion.tick(scene,1/30);
    assert.ok(f.x===x && f.y===y && f.swim===swim && f.beat>beat);
    scene.held=null;
    motion.tick(scene,1/30);
    assert.ok(Math.hypot(f.x-x,f.y-y)<12);
  }
});
