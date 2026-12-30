/* Small movements reveal the depth of each landscape. Every particle is
 * derived from the theme, avoiding remote assets or nondeterministic SVGs. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.ReefWeather=factory();
})(globalThis,()=>{
  'use strict';
  const modes={
    desert:['sand','ember'], savanna:['seed','ember'],wetland:['petal','ripple','spark'],
    rainforest:['cascade','leaf','spark'],lagoon:['glow'],twilight:['glow'],
    abyss:['spark'],lotus:['petal'],arctic:['snow'],ruins:['petal','glow']
  };
  // Ink, native-pixel marks, duration, displacement, mid-flight drift, spin.
  const effects={
    petal:['#ffb1cb',[[0,0,3,2],[2,-1,2,2]],8.7,42,111,14,-2,270],
    leaf:['#b5eb64',[[-2,-1,2,2],[0,0,3,2],[2,2,2,1]],6,38,88,19,-4,255],
    cascade:['#edfff1',[[0,0,1,9],[1,2,1,4]],.94,0,59,0,0,0],
    ripple:['#fff1bd',[[-11,0,8,1],[2,0,8,1],[-7,2,12,1]],3.7,3,1,0,2,0],
    seed:['#fff198',[[0,0,5,1],[4,-1,2,1]],6.2,111,22,-5,-17,80],
    sand:['#ffdf84',[[0,0,13,1],[-4,2,6,1]],3.2,138,-5,-12,-4,0],
    ember:['#fff4af',[[0,0,2,2]],7.7,46,-49,19,9,0],
    spark:['#f8ff8a',[[-2,0,5,1],[0,-2,1,5]],4.7,7,-8,5,1,0],
    glow:['#b3fbff',[[0,0,2,2]],7,-19,-76,12,-4,0],
    snow:['#f5ffff',[[0,0,2,2],[-2,-2,1,1]],8.3,10,94,11,-4,0]
  };
  const sizes={cascade:15,snow:13,glow:8,petal:9,leaf:7,ripple:10,spark:9,sand:7,seed:9,ember:9};
  const num=n=>+n.toFixed(2);

  function particles(theme,small=false) {
    const out=[],width=small?240:480, height=small?228:204;
    let seed=49;
    function random(){
      seed=(seed*16807)%2147483647;
      return seed/2147483647;
    }
    for(const key of modes[theme]||[]){
      const [tint,marks,life,dx,dy,wx,wy,rotation]=effects[key];
      const count=sizes[key];
      for(let j=0;j<count;j++){
        const u=random(),v=random();
        let x=(.05+.90*u)*width,y=(.11+.62*v)*height;
        if(key==='sand') {x=u*width-72;y=(.76+.18*v)*height;}
        if(key==='seed'){x=u*width-55;y=(.54+.31*v)*height;}
        if(key==='cascade'){
          const major=j%4!==0;
          x=width*((major?.57:.494)+(u-.5)*(major?.056:.019));
          y=height*(major?.407:.432)+v*3;
        }
        if(key==='spark' || key==='ripple')y=(key==='spark'?.33+.4*v:.65+.21*v)*height;
        if(key==='petal' || key==='leaf'||key==='snow')y=(.04+v*.34)*height;
        if(key==='glow')y=(.52+v*.43)*height;
        const color=theme==='abyss'?'#83fcff':theme==='twilight'?'#ffd3a9':tint;
        const duration=life*(.78+.44*random());
        out.push({key,x:num(x),y:num(y),color,marks,dx,dy,wx,wy,rotation,
          duration:num(duration),delay:num(duration*random())});
      }
    }
    return out;
  }

  function sample(o,p) {
    const drift=1-Math.abs(2*p-1);
    const size=o.key==='ripple'?.18+1.4*p:o.key==='spark'?.5+drift*.9:1;
    return {x:o.dx*p+o.wx*drift, y:o.dy*p+o.wy*drift, angle:o.rotation*p,
      size,alpha:drift*(o.key==='spark'?.98:o.key==='sand'?.52:.82)};
  }

  function svg(theme,style){
    const seen=new Set();
    const marks=particles(theme).map(o=>{
      const {key,delay,duration,color}=o;
      if(!seen.has(key)){
        const frames=[0,.5,1].map(p=>{
          const {x,y,size,alpha,angle}=sample(o,p);
          return p*100+'%{opacity:'+num(alpha)+';transform:translate('+x+'px,'+y+'px) rotate('+
            angle+'deg) scale('+num(size)+')}';
        });
        style.push('@keyframes air-'+key+'{'+frames.join('')+'}');
        seen.add(key);
      }
      const path=o.marks.map(([x,y,w,h])=>'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z').join('');
      return '<g transform="translate('+o.x+' '+o.y+')"><path opacity="0" fill="'+color+'" d="'+path+
        '" style="animation:air-'+key+' '+duration+'s linear -'+delay+'s infinite"/></g>';
    });
    return '<g transform="scale(2)" pointer-events="none" shape-rendering="crispEdges">'+marks.join('')+'</g>';
  }

  function draw(ctx,particles,w,h,t,small) {
    ctx.save();
    ctx.scale(w/(small?240:480),h/(small?228:204));
    for(const o of particles) {
      const {x,y,size,alpha,angle}=sample(o,(t+o.delay)%o.duration/o.duration);
      ctx.save();
      ctx.translate(Math.round(o.x+x),Math.round(o.y+y));
      ctx.rotate(angle*Math.PI/180);
      ctx.scale(size,size);
      ctx.globalAlpha=alpha;
      ctx.fillStyle=o.color;
      for(const mark of o.marks) ctx.fillRect(...mark);
      ctx.restore();
    }
    ctx.restore();
  }
  return {particles,sample,svg,draw};
});
