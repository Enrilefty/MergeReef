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
      const scale = Math.min(cellW / 31, cellH / 17.8, width / (n <= 2 ? 102 : 170), height / 69);
      const size = Math.max(1.5, scale * (.85 + Math.min(1, Math.log2(1+person.entries.length)/4)*.21));
      const phase = (person.seed%499) / 499 * TAU;
      const baseX = left+(width-2*left)*(col+.5)/slots;
      const baseY = top + cellH*(row+.5);
      const travel = n === 1 ? width*.32 : Math.min(cellW*.29, (cellW - size*20)*.44);
      const dx = Math.max(2, travel);
      const dy = Math.min(cellH*.19, height*.062);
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
      const a = f.phase + f.speed * t;
      let tx = f.baseX + Math.sin(a)*f.dx;
      let ty = f.baseY + Math.sin(a*2)*f.dy;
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
      if (Math.abs(tx - f.x) > .38) f.flip = Math.sign(tx - f.x);
      const ratio = 1 - Math.exp(-k * dt);
      f.x = lerp(f.x, tx, ratio);
      f.y = lerp(f.y, ty, ratio);
    }
    scene.crumbs = scene.crumbs.filter(c => c.age < 5 && c.y < height*.91 && !c.eaten);
  }

  function drop(scene, x, y) {
    const { width, height } = scene;
    const near = [...scene.fish].sort((a,b) =>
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
      const fx = Math.max(22, 10*f.size), fy = Math.max(22, 7*f.size);
      const d = ((f.x-x)/fx)**2 + ((f.y-y)/fy)**2;
      if (d <= 1.1 && d < distance) { best = f; distance = d; }
    }
    return best;
  }

  return { LIMIT, layout, tick, drop, hit };
});
