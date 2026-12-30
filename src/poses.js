/* A tiny joint rig shared by Canvas and SVG. Pixel runs are assigned to
 * moving parts, so the head stays readable while the tail beats. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./species.js'));
  else root.ReefPoses = factory(root.ReefSpecies);
})(globalThis, species => {
  'use strict';
  const joints = {
    tail:    [6,7, 11, .91, .4, .08, 0],
    streamer:[8,7, 13, 1.45, .2, .13, .03],
    fluke:   [6,8, 15, 1.52, .5, .02, 0],
    flipper: [11,9,21, 1.74, .1, .04, .06],
    paw:     [12,10,12,.92, .1, 0, .04],
    tendril: [11,9, 9, 1.87, .8, .05, .17],
    tentacle:[10,9, -9,1.16, .4, .09, .15],
    ear:     [11,5, 4, 1.3, .4, .08, .15],
    gill:    [11,4, 4, 1.39, .3, .08, .14],
    bell:    [10,9, 0, 1.87, .1, .07,-.09],
    wing:    [12,7, 4, 1.9, .6, .03, .25],
    puff:    [10,7, 0, 2.31, .4, .05, .07],
    antenna: [12,4, 7, 1.7, .4, .03, 0],
    coil:    [10,9, 9, 1.48, .3, .05, .04],
    fins:    [9,7, 3, .97, .5, .04, .06],
    claw:    [11,9, 5, 1.32, .8, .06, .07],
    dorsal:  [11,4, 6, 1.55, .1, .04, .09],
    body:    [10,7, 0, 1, 0, 0, 0]
  };

  function joint(id,x,y) {
    switch (id) {
      case 'mochi':
        if (x<5 && y>=4) return 'fluke';
        if (y<=3 || (x>=17 && y<=6) || (x<=7 && y<=6)) return 'gill';
        if (y>=11) return 'paw';
        break;
      case 'orchid': return y>=9 ? 'tendril' : 'bell';
      case 'dumbo':
        if ((x<6 || x>13) && y<=6) return 'ear';
        return y>=9 ? 'tentacle' : 'body';
      case 'ember': return y>=9 ? 'tentacle' : 'body';
      case 'pearl': return x<7 ? 'fluke' : (y<5 || y>8) ? 'wing' : 'body';
      case 'pistachio': return y>=9 ? 'flipper' : 'body';
      case 'tux': return x<7 && y>4 ? 'flipper' : y>=11 ? 'paw' : 'body';
      case 'prawn': return y<3 ? 'antenna' : x<5 ? 'tail' : y>=10 ? 'paw' : 'body';
      case 'pumpkin': return y>=11 ? 'paw' : y>=6 && (x<5 || x>=15) ? 'claw' : 'body';
      case 'midnight':
        if (y<5 && x>=9) return 'antenna';
        return x<=5 ? 'tail' : 'body';
      case 'orion': case 'mint': case 'ice': case 'saw':
        return x<6 ? 'fluke' : y>=10 && x>7 && x<15 ? 'flipper' : 'body';
      case 'luna': return y<4 || y>=10 ? 'fins' : 'body';
      case 'bamboo': return y>=8 ? 'coil' : 'body';
      case 'ribbon': case 'silk': return x<8 ? 'streamer' : y>10 ? 'fins' : 'body';
      case 'poppy': return x<6 ? 'tail' : y<4 ? 'dorsal' : y>=10 ? 'fins' : 'body';
      case 'bubble': return x<5 ? 'tail' : 'puff';
      default: return x<6 ? 'tail' : y<4 ? 'dorsal' : y>=11 ? 'fins' : 'body';
    }
    return 'body';
  }

  function parts(item) {
    const groups = new Map();
    for (const [x,y,w,ink] of species.runs(species.validate(item))) {
      for (let i=x; i<x+w;) {
        const key = joint(item.id,i,y);
        let end = i+1;
        while (end<x+w && joint(item.id,end,y)===key) end++;
        if (!groups.has(key)) groups.set(key,[]);
        groups.get(key).push([i,y,end-i,ink]);
        i = end;
      }
    }
    return [...groups].sort(([a],[b])=>Number(a==='body')-Number(b==='body'));
  }

  function pose(key,t) {
    const [x,y,r,d,phase,sx,sy] = joints[key];
    const beat = Math.sin(2*Math.PI*t/d + phase*Math.PI);
    return {x,y,angle:r*beat,sx:1+sx*beat,sy:1+sy*beat};
  }

  function style() {
    return Object.entries(joints).filter(([key])=>key!=='body').map(([key,[x,y,r,d,p,sx,sy]]) =>
      `.part-${key}{transform-origin:${x}px ${y}px;animation:pose-${key} ${d}s ease-in-out ${(-d*(p+.5)/2).toFixed(3)}s infinite}`+
      `@keyframes pose-${key}{0%,100%{transform:rotate(${-r}deg) scale(${1-sx},${1-sy})}50%{transform:rotate(${r}deg) scale(${1+sx},${1+sy})}}`
    ).join('\n');
  }

  function gait(id) {
    if (['dumbo','orchid','ember','bamboo','tux'].includes(id)) return 'pulse';
    if (['mint','ice','orion','pearl','pistachio','saw'].includes(id)) return 'glide';
    if (['prawn','pumpkin','bubble'].includes(id)) return 'scuttle';
    return 'dart';
  }

  return { parts, pose, style, gait };
});
