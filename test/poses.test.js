'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const poses = require('../src/poses.js');
const catalog = require('../scripts/catalog.js');

test('each animal has moving parts and no duplicate or missing pixels', () => {
  for (const item of catalog()) {
    const grid = Array.from({length:14},()=>Array(20).fill('.'));
    const parts = poses.parts(item);
    assert.ok(parts.length>=2,item.id);
    assert.ok(parts.some(([joint])=>JSON.stringify(poses.pose(joint,0))!==JSON.stringify(poses.pose(joint,.71))));
    for(const [key,runs] of parts){
      if (key!=='body') assert.match(poses.style(new Set([key])),/12.5%/);
      for(let frame=0;frame<100;frame++) {
        const {angle,sx,sy}=poses.pose(key,frame*.05);
        assert.ok(Math.abs(angle)<=23 && sx>=.7 && sy>=.7);
      }
      for(const [x,y,w,color] of runs) for(let px=x;px<x+w;px++){
        assert.equal(grid[y][px],'.');
        grid[y][px] = String(item.colors.indexOf(color)+1);
      }
    }
    assert.deepEqual(grid.map(r=>r.join('')),item.pixels);
  }
});

test('paired fins and tentacle groups recover at different times',()=>{
  for(const pair of [['fringeL','fringeR'],['gillL','gillR'],['wing','lowerWing'],['kick','paw']]){
    const [a,b]=pair.map(key=>poses.pose(key,.47));
    assert.notEqual(a.angle,b.angle);
    assert.notEqual(a.sy,b.sy);
  }
});
