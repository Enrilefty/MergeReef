/* Canvas view. All positions are in CSS pixels, including on HiDPI displays. */
(function (root, motion, species, poses) {
  'use strict';

  const hearts = ['.11.11.', '1111111', '1111111', '.11111.', '..111..', '...1...'];
  const flakes = ['#fff4a1', '#ffa64d', '#eb7643'];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const sprites = new Map();

  function body(ctx,item,time) {
    if (!sprites.has(item.id)) {
      sprites.set(item.id,poses.parts(item).map(([part,runs])=>{
        const buffer = document.createElement('canvas');
        buffer.width = species.WIDTH;
        buffer.height = species.HEIGHT;
        const pen = buffer.getContext('2d');
        for (const [x,y,width,ink] of runs) {
          pen.fillStyle = ink;
          pen.fillRect(x,y,width,1);
        }
        return [part,buffer];
      }));
    }
    for (const [part,buffer] of sprites.get(item.id)) {
      const {x,y,angle,sx,sy} = poses.pose(part,time);
      ctx.save();
      ctx.translate(x-10,y-7);
      ctx.rotate(angle*Math.PI/180);
      ctx.scale(sx,sy);
      ctx.drawImage(buffer,-x,-y);
      ctx.restore();
    }
  }

  function heart(ctx, x, y) {
    ctx.fillStyle = '#ff758e';
    hearts.forEach((row, j) => {
      for (let i=0; i<row.length; i++) if (row[i]==='1') ctx.fillRect(x+i*3,y+j*3,3,3);
    });
    ctx.fillStyle='#ffe8da';
    ctx.fillRect(x+4,y+3,3,3);
  }

  function nickname(ctx, text, x, y, width) {
    const size=Math.max(10,Math.min(15,Math.floor((width-18)/(.63*text.length))));
    ctx.font = 'bold '+size+'px Consolas, ui-monospace, monospace';
    const w = Math.ceil(ctx.measureText(text).width)+10;
    const pos = Math.min(width-w/2-4, Math.max(w/2+4, x));
    ctx.save();
    ctx.lineJoin='round';
    ctx.strokeStyle='#fffef2';
    ctx.lineWidth=4;
    ctx.fillStyle='#143048';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(text,pos,y);
    ctx.fillText(text,pos,y);
    ctx.restore();
  }

  function name(fish) { return (fish.person.local || fish.person.star ? '' : '@') + fish.person.author; }

  class Tank {
    constructor(canvas, controls) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this.controls = controls;
      this.scene = { fish:[], time:0, crumbs:[], width:960, height:408 };
      this.people = [];
      this.items = [];
      this.paused = media.matches;
      this.hovered = null;
      this.focus = null;
      this.visible = true;
      this.last = 0;
      this.frame = null;
      this.frameStep = this.frameStep.bind(this);
      media.addEventListener('change', e => {
        if (e.matches && !this.paused) controls.pause(true);
      });
      this.planes = {};
      this.parallax = 0;
      this.target = 0;
      new ResizeObserver(() => this.resize()).observe(canvas);
      new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.refresh();
      }).observe(canvas);
      document.addEventListener('visibilitychange', () => this.refresh());
      canvas.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        const [x,y] = this.point(e);
        this.target = x/this.scene.width-.5;
        this.hovered = motion.hit(this.scene,x,y);
        this.scene.held = this.hovered;
        canvas.style.cursor = this.hovered || this.treasure(x,y) ? 'pointer' : 'crosshair';
        if (this.paused) this.draw();
      });
      canvas.addEventListener('pointerleave', () => {
        this.target = 0;
        this.hovered = null;
        this.scene.held = null;
        this.draw();
      });
      canvas.addEventListener('click', e => {
        const [x,y] = this.point(e);
        const f = motion.hit(this.scene,x,y);
        if (f) controls.select(f.person);
        else if (controls.interact?.(x,y)) return;
        else if (this.treasure(x,y)) controls.treasure();
        else if (!this.paused) motion.drop(this.scene,x,y);
        else controls.pause(false);
      });
    }

    point(event) {
      const rect = this.canvas.getBoundingClientRect();
      return [event.clientX-rect.left, event.clientY-rect.top];
    }

    treasure(x,y) {
      const { width:w, height:h } = this.scene;
      const cx = this.small ? w*.70 : w*.777;
      return Math.abs(x-cx)<Math.max(w*.028,20) && Math.abs(y-h*.864)<Math.max(h*.059,18);
    }

    resize() {
      const { width, height } = this.canvas.getBoundingClientRect();
      if (width < 1 || height < 1) return;
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(width*this.dpr);
      this.canvas.height = Math.round(height*this.dpr);
      this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
      this.ctx.imageSmoothingEnabled = false;
      this.scene.width = width;
      this.scene.height = height;
      this.small = width < 1.55 * height;
      this.setBackground();
      this.fill();
    }

    setBackground() {
      if (!this.theme) return;
      const key = this.theme + (this.small?'-small':'');
      if (key === this.bgKey) return;
      this.bgKey = key;
      const planes = {};
      for (const [layer,url] of Object.entries(root.ReefAssets.scenes[key])) {
        const image = new Image();
        image.onload=()=>this.draw();
        image.src = url;
        planes[layer] = image;
      }
      this.planes = planes;
    }

    update({ people, items, repo, theme }) {
      Object.assign(this, { people, items, repo, theme });
      this.setBackground();
      this.fill();
    }

    fill() {
      const s = this.scene;
      s.fish = motion.layout(this.people,s.width,s.height);
      s.time = 0;
      s.crumbs = [];
      for (const [i,f] of s.fish.entries()) {
        f.item = species.pick(this.items, f.person.author, this.repo);
        f.gait = poses.gait(f.item.id);
        // Keep lower swimmers in front of tall architecture on narrow screens.
        f.layer = f.baseY > s.height*.53 && i%3===0 ? 1 : i%3;
        f.size *= [.92,1.04,1][i%3];
      }
      this.hovered = null;
      s.held = null;
      this.refresh();
    }

    refresh() {
      cancelAnimationFrame(this.frame);
      this.frame = null;
      this.last = 0;
      this.draw();
      if (!this.paused && this.visible && !document.hidden) {
        this.frame = requestAnimationFrame(this.frameStep);
      }
    }

    frameStep(now) {
      const delta = now-this.last;
      if (delta >= 1000/32) {
        motion.tick(this.scene,Math.min(.08,delta/1000));
        this.parallax += (this.target-this.parallax)*.08;
        this.last = now;
        this.draw();
      }
      this.frame = requestAnimationFrame(this.frameStep);
    }

    draw() {
      const ctx = this.ctx;
      const {width:w,height:h,time:t,fish,crumbs} = this.scene;
      if (!this.planes.water || Object.values(this.planes).some(img=>!img.naturalWidth)) return;
      const layer = (key,n) => {
        const pad = n*4;
        const offset = Math.round(Math.sin(t/(4+n))*n + this.parallax*n*5);
        ctx.drawImage(this.planes[key],offset-pad,0,w+2*pad,h);
      };
      layer('water',0);
      const drawDepth = n => {
        for (const f of fish) {
          if (f.hidden || f === this.hovered || f.person === this.focus || f.layer!==n) continue;
          this.actor(f,false);
        }
      };
      drawDepth(0);
      layer('middle',1);
      ctx.fillStyle = '#c8ffff';
      for (let i=0; i<56; i++) {
        const rand = (i*127%53)/53;
        const x = w*(.017+.96*rand) + Math.round(Math.sin(t*.74+i)*9);
        const f = (i*.037+t*.035*(.6+rand))%1;
        const y = Math.round(h*(.98-f));
        const r = i % 4===0 ? 4 : i % 3===0 ? 2 : 1;
        ctx.globalAlpha = Math.min(.54,1-f,f*3);
        if (r>1) {
          ctx.beginPath();
          ctx.arc(x,y,r,0,Math.PI*2);
          ctx.strokeStyle='#a6f9ff';
          ctx.lineWidth=1;
          ctx.stroke();
          ctx.fillRect(x-1,y-r,2,1.5);
        } else ctx.fillRect(x,y,1.6,1.6);
      }
      ctx.globalAlpha = 1;
      drawDepth(2);
      layer('near',2);
      drawDepth(1);
      layer('edge',3);
      const starX = Math.round(w*(this.small ? .67 : .768));
      const starY = Math.round(h*.765);
      const size = Math.max(0,Math.round(5*Math.sin(t*3)));
      if (size) {
        ctx.fillStyle='#fff8b3';
        ctx.fillRect(starX-size,starY,size*2+2,2);
        ctx.fillRect(starX,starY-size,2,size*2+2);
      }
      for (const food of crumbs) {
        for (let i=0;i<flakes.length;i++) {
          ctx.fillStyle=flakes[i];
          ctx.fillRect(food.x+i-2,food.y+i*2,5,3);
        }
      }
      if (this.controls.overlay) this.controls.overlay(ctx,w,h,t);
      for (const f of fish) {
        if (!f.hidden && (f === this.hovered || f.person === this.focus)) this.actor(f,true);
      }
    }

    actor(f,active) {
      const ctx = this.ctx, t = this.scene.time;
      const angle = f.phase + t*f.speed;
      const depth = active ? 1.13 : .98 + Math.sin(angle)*.05;
      const z = f.size * depth;
      const kick = Math.sin(t*3.36 + f.phase);
      const x = Math.round(f.x), y = Math.round(f.y);
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(f.flip * (f.turn ?? 1),1);
      ctx.rotate((f.pitch ?? 0) + kick * (f.gait==='glide' ? .05 : .09));
      ctx.scale(z,z);
      if (!active && f.layer===0 && this.scene.fish.length>2) ctx.globalAlpha=.9;
      body(ctx,f.item,t + f.phase);
      ctx.restore();
      if (f===this.hovered) {
        nickname(ctx,name(f),x,Math.max(15,y-7*z-14),this.scene.width);
      } else if (t-f.ateAt < .98) {
        heart(ctx,x-10,y-7*z-Math.floor((t-f.ateAt)*22));
      }
    }
  }

  root.ReefTank = { Tank, body };
})(globalThis, ReefMotion, ReefSpecies, ReefPoses);
