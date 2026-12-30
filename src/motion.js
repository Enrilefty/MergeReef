/* The same simulation is used for the live aquarium and its still previews. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ReefMotion = factory();
})(globalThis, () => {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const LIMIT = 24;

  // Staggered territories prevent a pile of sprites at t=0. Body size is
  // bounded so a high-volume author never obscures newer contributors.
  function layout(people, width, height) {
    const narrow = width < height * 1.55;
    const n = people.length;
    const cols = n < 2 ? 1 : Math.min(n, Math.ceil(Math.sqrt(n * (narrow ? .79 : 1.48))));
    const rows = Math.ceil(n / cols);
    const left = width * (narrow ? .032 : .06);
    const top = Math.max(50, height * .13);
    const room = height - top - Math.max(59, height * .19);
    const cellH = room / rows;
    const cellW = (width - left*2) / cols;
    return people.map((person, i) => {
      const row = Math.floor(i/cols), col = i%cols;
      const slots = Math.min(n-row*cols, cols);
      const scale = Math.min(cellW / 28, cellH / 16, width / (n <= 2 ? 88 : (narrow?80:138)), height / 50);
      const size = Math.max(1.5, scale * (.85 + Math.min(1, Math.log2(1+person.entries.length)/4)*.21));
      const phase = (person.seed%499) / 499 * TAU;
      const baseX = left+(width-2*left)*(col+.5)/slots;
      const baseY = top + cellH*(row+.5) + cellH*.07*Math.sin(i*4.8);
      const travel = n === 1 ? width*.36 : Math.min(cellW*.34, (cellW - size*20)*.47);
      const dx = Math.max(2, travel);
      const dy = n===1 ? height*.16 : Math.min(cellH*.22, height*.08);
      const speed = (.31 + ((person.seed>>>4) % 97)/320) * (n === 1 ? .46 : 1);
      return { person, baseX, baseY, dx, dy, size, phase, speed,
        x: baseX + Math.sin(phase)*dx, y: baseY + Math.sin(phase*2)*dy,
        flip: Math.cos(phase)<0 ? -1 : 1, interest: null };
    });
  }

  function tick(scene, dt) {
    const { fish, width, height } = scene;
    const t = scene.time += dt;
    for (const crumb of scene.crumbs) {
      crumb.age += dt;
      crumb.y += dt * (height * .083);
      crumb.x += dt * Math.sin(crumb.age*3 + crumb.y)*18;
    }
    for (const f of fish) {
      if (scene.held===f) continue;
      const speed = { pulse:.62, glide:.84, scuttle:.95, dart:1.12 }[f.gait] || 1;
      const a = f.phase + f.speed * speed * t;
      const rush = .31*Math.sin(t*.95+f.phase) + .18*Math.sin(t*.6);
      let tx = f.baseX + Math.sin(a + rush*.5)*f.dx;
      let ty = f.baseY + (Math.sin(a*2)*.75 + .31*Math.sin(a*1.3+t*.9))*f.dy;
      if (f.gait==='pulse') ty+=Math.sin(t*3.36+f.phase)*f.size*1.4;
      if (f.gait==='scuttle') ty+=Math.sin(t*3+f.phase)*f.size*.8;
      let k = 4;
      const food = f.interest;
      if (food && !food.eaten && food.age < 5 && Math.abs(tx-food.x) < width*.8) {
        tx = food.x;
        ty = food.y;
        k = 3;
        if (Math.hypot(f.x-tx, f.y-ty) < f.size*6) {
          food.eaten = true;
          f.ateAt = t;
        }
      } else f.interest = null;
      tx = clamp(tx, f.size*10 + 3, width - f.size*10 - 3);
      ty = clamp(ty, f.size*7 + 3, height - f.size*7 - 3);
      if (Math.abs(tx - f.x) > .6 && f.flip!==Math.sign(tx-f.x)) {
        f.flip = Math.sign(tx - f.x);
        f.turned = t;
      }
      f.turn = 1-Math.max(0,.44-2.3*(t-(f.turned ?? -1)));
      const pitch = clamp((ty-f.y)/Math.max(9,Math.abs(tx-f.x))*.4,-.28,.28);
      f.pitch = lerp(f.pitch || 0,pitch,1-Math.exp(-5*dt));
      const ratio = 1 - Math.exp(-k * dt);
      f.x = lerp(f.x, tx, ratio);
      f.y = lerp(f.y, ty, ratio);
    }
    scene.crumbs = scene.crumbs.filter(c => c.age < 5 && c.y < height*.91 && !c.eaten);
  }

  function drop(scene, x, y) {
    const { width, height } = scene;
    const near = scene.fish.filter(f=>!f.hidden).sort((a,b) =>
      Math.hypot(a.x-x, a.y-y) - Math.hypot(b.x-x, b.y-y)).slice(0, 5);
    near.forEach((f, index) => {
      const s = Math.min(width*.09, 61);
      const food = {
        x: clamp(x + Math.sin(index*2.4)*s, 14, width-14),
        y: clamp(y + Math.cos(index*2.4)*s*.46, 25, height*.75),
        age: 0
      };
      f.interest = food;
      scene.crumbs.push(food);
    });
    scene.crumbs = scene.crumbs.slice(-28);
  }

  function hit(scene, x, y) {
    let best, distance = Infinity;
    for (const f of scene.fish) {
      if (f.hidden) continue;
      const fx = Math.max(22, 10*f.size), fy = Math.max(22, 7*f.size);
      const d = ((f.x-x)/fx)**2 + ((f.y-y)/fy)**2;
      if (d <= 1.1 && d < distance) { best = f; distance = d; }
    }
    return best;
  }

  return { LIMIT, layout, tick, drop, hit };
});
