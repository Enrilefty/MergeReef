'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {GIFTS}=require('../src/history.js');
const {svg,pixels,label}=require('../src/gifts.js');
const {THEMES,wild}=require('../src/habitats.js');

test('all built-in keepsakes fit a twelve-pixel grid in SVG and Canvas',()=>{
  assert.equal(new Set(GIFTS.map(svg)).size,GIFTS.length);
  for(const theme of THEMES)for(const gift of GIFTS){
    if(wild(theme)){
      assert.notEqual(svg(gift,theme),svg(gift));
      assert.equal(label(gift,theme).length,2);
    }
    let count=0;
    pixels(gift,(x,y,c)=>{
      assert.ok(x>=0&&x<12&&y>=0&&y<12);
      assert.match(c,/^#[a-f0-9]{6}$/);
      count++;
    },theme);
    assert.ok(count>25);
  }
});
