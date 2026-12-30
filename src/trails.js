/* A shared patrol path for a CSS-only README and the interactive Canvas.
 * Walking distance is measured in footfalls. An animal finishes a whole
 * stride before it rests, turns its head, and sets off in reverse. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./habitats.js'));
  else root.ReefTrails = factory(root.ReefHabitats);
})(globalThis, habitats => {
  'use strict';
  const TAU = Math.PI*2;
  const clamp = (x,a,b)=>Math.min(b,Math.max(a,x));
  const airborne = item=>item.gait==='fly' || item.gait==='flutter';

  function layout(people, items, repo, options, width, height) {
    const {theme}=options;
    const narrow=width<height*1.55;
    const actors=people.map(person=>({person,item:habitats.pick(items,person,repo,options)}));
    const solo=actors.length===1;
    for(const isAir of [false,true]) {
      const group=actors.filter(f=>airborne(f.item)===isAir);
      if (!group.length) continue;
      const maxCols=narrow ? 3 : 6;
      const rows=Math.ceil(group.length/maxCols);
      const cols=Math.ceil(group.length/rows);
      const water=theme==='wetland';
      for (const [i,f] of group.entries()) {
        const {item,person}=f;
        const row=Math.floor(i/cols), col=i%cols;
        const n=Math.min(cols,group.length-row*cols);
        // Dense reeds and banana leaves may hide a tail, never a whole row.
        const span=water ? (narrow?.69:.73) : theme==='rainforest' ? (narrow?.73:.80) : narrow?.81:.87;
        const space=width*span/n;
        const cx=width*.5+(col-(n-1)/2)*space;
        const bottom=water?.86:.916;
        const top=water?.68:theme==='rainforest'?.83:.78;
        const ground=rows===1 ? (water?.78:.87)+.021*Math.sin(i*4.4) :
          top+(bottom-top)*row/(rows-1);
        const band=rows===1?.39+.083*Math.sin(i*4.4):.21+row/(rows-1)*.36;
        const cy=height*(isAir?band:ground);
        const dy=height*(isAir ? (rows===1?.123:.052) : water ? .025 : 0);
        const k=rows===1?1:.86+.17*row/(rows-1);
        const size=Math.min(height/(solo?139:193)*item.scale*k,
          space/(n===1?139:n===2?101:92),width/(narrow?224:304));
        const maxRadius=space*.5-size*29;
        const reach=Math.min(maxRadius,space*(n===1?.39:.32));
        const steps=Math.max(1,Math.round(reach/(size*item.stride)));
        const dx=Math.min(reach,steps*item.stride*size);
        const cycle=item.cycle*(.95+(person.seed%13)*.009);
        const rest=isAir?0:Math.max(1,Math.round(1.55/cycle));
        const total=steps*4+rest*2;
        const period=cycle*total;
        const phase=solo?0:(person.seed%113)/113;
        const layer=!isAir && (ground>.87 || (narrow && (col===0 || col===n-1))) ? 1 : 2;
        Object.assign(f,{cx,cy,dx,dy,size,steps,cycle,rest,total,period,phase,
          layer,air:isAir,localTime:phase*period});
        position(f);
      }
    }
    return actors;
  }

  // At each end the animal rests for an integral number of animation cycles.
  function path(f,p) {
    const q=p*f.total;
    const {steps:n,rest:r}=f;
    const a=n, b=a+r, c=b+2*n, d=c+r;
    const idle=(q>=a && q<b) || (q>=c && q<d);
    const flip=p>=.25 && p<.75 ? -1 : 1;
    const untilTurn=(Math.abs(p%0.5-.25))*f.period;
    const turn=1-.34*clamp(1-untilTurn/.19,0,1);
    let x;
    if (f.air || f.item.gait==='paddle') x=Math.sin(p*TAU);
    else {
      let t=q;
      if (f.item.gait==='hop') {
        // Hold still during crouch and follow-through, travel while airborne.
        const u=clamp((q%1-.105)*2,0,1);
        t=Math.floor(q)+u*u*(3-2*u);
      }
      x=q<a ? t/n : q<b ? 1 : q<c ? 1-(t-b)/n : q<d ? -1 : -1+(t-d)/n;
    }
    const v=p*TAU;
    const flutter=f.item.gait==='flutter';
    const y=f.dy*(.77*Math.sin(2*v+f.phase*TAU) + .23*Math.sin((flutter?7:3)*v));
    const pitch=f.air ? (flutter?8:5)*Math.cos(v*2+f.phase*TAU) : 0;
    return {x:x*f.dx,y,pitch,idle,flip,turn};
  }

  function position(f) {
    const p=f.localTime%f.period/f.period;
    const step=path(f,p);
    f.x=f.cx+step.x;
    f.base=f.cy+step.y;
    f.y=f.base-(f.air?0:f.item.height*.46*f.size);
    f.flip=step.flip;
    f.turn=step.turn;
    f.pitch=step.pitch;
    f.idle=step.idle;
    f.frame=Math.floor((f.localTime/f.cycle)%1*16);
  }

  function keyframes(f) {
    const times=new Set([0,1]);
    if (f.air || f.item.gait==='paddle') {
      for (let i=0;i<40;i++) times.add(i/40);
    } else {
      for (const end of [f.steps,3*f.steps+f.rest]) {
        times.add(end/f.total);
        times.add((end+f.rest)/f.total);
      }
      if (f.item.gait==='hop') {
        for (let i=0;i<f.total;i++) {
          if (!path(f,(i+.5)/f.total).idle)
            for (const k of [.105,.23,.48,.605]) times.add((i+k)/f.total);
        }
      }
    }
    return [...times].sort((a,b)=>a-b).map(p=>({p,...path(f,p)}));
  }

  function tick(scene,dt) {
    scene.time+=dt;
    for (const f of scene.fish) {
      if (scene.held===f) continue;
      f.localTime+=dt;
      position(f);
    }
  }

  function hit(scene,x,y) {
    let best, distance=Infinity;
    for (const f of scene.fish) {
      if (f.hidden) continue;
      const rx=Math.max(19,f.size*26);
      const ry=Math.max(17,f.size*f.item.height*.48);
      const d=((f.x-x)/rx)**2+((f.y-y)/ry)**2;
      if(d<=1 && d<distance){best=f;distance=d;}
    }
    return best;
  }

  return {layout,path,position,tick,hit,keyframes};
});
