'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {GIFTS}=require('../src/history.js');
const {svg,pixels}=require('../src/gifts.js');

test('all built-in keepsakes fit a twelve-pixel grid in SVG and Canvas',()=>{
  assert.equal(new Set(GIFTS.map(svg)).size,GIFTS.length);
  for(const gift of GIFTS){
    let count=0;
    pixels(gift,(x,y,c)=>{
      assert.ok(x>=0&&x<12&&y>=0&&y<12);
      assert.match(c,/^#[a-f0-9]{6}$/);
      count++;
    });
    assert.ok(count>25);
  }
});
