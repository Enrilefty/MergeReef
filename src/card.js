/* Self-contained SVG for GitHub's image sandbox: no scripts, fonts or network. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./core.js'), require('./species.js'), require('./poses.js'),
      require('./history.js'), require('./gifts.js'));
  } else root.ReefCard = factory(root.ReefCore, root.ReefSpecies, root.ReefPoses,root.ReefHistory,root.ReefGifts);
})(globalThis, (core, species, poses, history, gifts) => {
  'use strict';
  const THEMES = ['lagoon', 'twilight', 'abyss', 'lotus', 'arctic', 'ruins'];
  const PLANES = ['water','middle','near','edge'];
  const MAX_FISH = 15;

  function esc(value) {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
  }

  function pathsFor(runs) {
    const paths = new Map();
    for (const [x, y, w, ink] of runs) {
      paths.set(ink, (paths.get(ink) || '') + 'M' + x + ' ' + y + 'h' + w + 'v1h-' + w + 'Z');
    }
    return [...paths].map(([ink, path]) => '<path fill="' + ink + '" d="' + path + '"/>').join('');
  }

  function sprite(item) {
    return pathsFor(species.runs(species.validate(item)));
  }

  function swimmer(item) {
    return poses.parts(item).map(([part,runs]) =>
      '<g class="part-' + part + '">' + pathsFor(runs) + '</g>').join('');
  }

  function nameTag(person, scale) {
    const label = (person.local || person.star ? '' : '@') + person.author;
    const text = label.length > 20 ? label.slice(0, 18) + '…' : label;
    const w = text.length * 9.1 + 22;
    return `<g transform="translate(0 ${-7 * scale - 21})">
      <rect x="${-w/2}" y="-16" width="${w}" height="29" rx="8" fill="#06162c" opacity=".86"/>
      <path d="M-6 12h12L0 18Z" fill="#06162c" opacity=".86"/>
      <text y="4" font-size="15" text-anchor="middle" fill="#f4ffff">${esc(text)}</text>
    </g>`;
  }

  function positions(n) {
    if (!n) return [];
    const rows = n < 3 ? 1 : n <= 8 ? 2 : 3;
    const slots = [];
    let left = n;
    for (let row = 0; row < rows; row++) {
      const count = Math.ceil(left / (rows - row));
      const y = rows === 1 ? 191 : rows === 2 ? 145 + row * 115 : 106 + row * 89;
      const range = count === 1 ? 550 : 820;
      for (let col = 0; col < count; col++) {
        const x = 480 - range / 2 + (col + .5) * range / count;
        const travel = (count === 1 ? 368 : count === 2 ? 133 : count === 3 ? 83 : count === 4 ? 60 : 42);
        slots.push({ x: Math.round(x), y:y+(count>1 ? (col+row*2)%3*10-10 : 0), travel });
      }
      left -= count;
    }
    return slots;
  }

  function keepsakes(data, bots) {
    if (!data.pulls) return '';
    const recent=data.pulls.filter(row=>bots || !row.bot).slice(0,6).reverse();
    return recent.map((row,i)=>{
      const key=history.gift(data.repo,row.number);
      const x=480+(i-(recent.length-1)/2)*45;
      const y=350+Math.round(7*Math.sin(i*1.7));
      return `<g transform="translate(${x} ${y})"><title>PR #${row.number}</title>
        <ellipse cx="0" cy="17" rx="18" ry="4" fill="#091739" opacity=".74"/>
        <g class="bob" style="animation-delay:${-i*.53}s">
          <g transform="scale(2.5) translate(-6 -6)" shape-rendering="crispEdges">${gifts.svg(key)}</g>
          <path class="glint" fill="#feffcd" d="M12 -23h2v4h3v2h-3v4h-2v-4h-3v-2h3Z"/>
        </g></g>`;
    }).join('');
  }

  function svg(data, items, background, options = {}) {
    if (!PLANES.every(key => /^data:image\/png;base64,[a-zA-Z0-9+/]+=*$/.test(background?.[key]))) {
      throw new core.ReefError('invalidBackground');
    }
    const plane = (key, pad = 0) => `<image class="${key}" width="${960+2*pad}" x="${-pad}" height="408" preserveAspectRatio="none" style="image-rendering:pixelated" xlink:href="${background[key]}"/>`;
    const people = core.school(data, options.bots);
    const available = species.pool(items, options.pool);
    const shown = people.slice(0, MAX_FISH);
    const slots = positions(shown.length);
    const type = { commits: 'COMMIT AUTHOR', pulls: 'PR AUTHOR', forks: 'FORK OWNER', stars: 'STAR' }[core.kind(data)];
    const count = data.stars ?? people.length;
    const caption = (options.demo ? 'DEMO  ·  ' : '') + (shown.length < people.length
      ? shown.length + '/' + count : count) + ' ' + type + (count === 1 ? '' : 'S');
    const title = data.repo + ' · ' + caption + ' · MergeReef';
    const style = [
      'text{font-family:ui-monospace,Consolas,monospace;font-weight:bold}',
      poses.style(),
      '.bob{animation:bob 4s ease-in-out infinite}',
      '.flip{animation:turn linear infinite}',
      '.bubble{animation:rise 8s linear infinite}',
      '.glint{animation:twinkle 2.4s ease-in-out infinite}',
      '.middle{animation:swell 12s ease-in-out infinite alternate}',
      '.near{animation:swell 8s ease-in-out infinite alternate-reverse}',
      '.edge{animation:surge 6s ease-in-out infinite alternate}',
      '@keyframes swell{0%{transform:translateX(-3px)}100%{transform:translateX(3px)}}',
      '@keyframes surge{0%{transform:translateX(-7px)}100%{transform:translateX(7px)}}',
      '@keyframes turn{0%,23%,77%,100%{transform:scaleX(1)}24.5%{transform:scaleX(.65);animation-timing-function:step-end}25%,74.5%{transform:scaleX(-.65);animation-timing-function:step-end}27%,73%{transform:scaleX(-1)}75%{transform:scaleX(.65)}}',
      '@keyframes bob{0%,100%{transform:translateY(-4px)}50%{transform:translateY(5px)}}',
      '@keyframes pulse{0%,100%{transform:translateY(5px) rotate(1deg)}32%{transform:translateY(-8px) rotate(-4deg)}65%{transform:translateY(-6px) rotate(3deg)}}',
      '@keyframes glide{0%,100%{transform:rotate(4deg)}50%{transform:rotate(-5deg)}}',
      '@keyframes dart{0%,100%{transform:rotate(-2deg)}22%{transform:rotate(3deg) translateX(5px)}58%{transform:rotate(-4deg) translateY(-2px)}}',
      '@keyframes scuttle{0%,100%{transform:translate(2px,-4px) rotate(4deg)}24%{transform:translate(-6px,4px) rotate(-5deg)}65%{transform:translate(0,1px)}}',
      '@keyframes rise{0%{opacity:0;transform:translate(0,35px)}15%,75%{opacity:.7}100%{opacity:0;transform:translate(9px,-185px)}}',
      '@keyframes twinkle{0%,100%{opacity:.08}50%{opacity:1}}',
      '@media(prefers-reduced-motion:reduce){*{animation:none!important}}'
    ];
    const defs = new Map();
    const fish = shown.map((person, i) => {
      const { x, y, travel } = slots[i];
      const solo = shown.length === 1;
      const scale = solo ? 7.2 : shown.length <= 4 ? 4.6 : shown.length <= 8 ? 3.8 : 3.3;
      const item = species.pick(available, person.author, data.repo);
      if (!defs.has(item.id)) defs.set(item.id, '<g id="s-' + item.id + '">' + swimmer(item) + '</g>');
      const gait = poses.gait(item.id);
      const cycle = {dart:1.8,glide:3.5,pulse:1.87,scuttle:2.4}[gait];
      const duration = Math.round(7+travel/28) + (person.seed % 5) + Number(gait==='pulse')*2;
      const delay = solo ? 0 : -Math.round((person.seed % 91) / 100 * duration*100)/100;
      const dive = solo ? 69 : shown.length<=4 ? 22 : 12;
      const turns = [[0,0,0,1],[9,.46,-.46,1],[17,.82,.1,.94],[22,.97,.84,.87],
        [25,1,1,.84],[30,.926,.5,.82],[37,.63,-.1,.82],[49,.07,-.42,.85],
        [60,-.49,.31,.94],[70,-.94,.97,1],[75,-1,.7,1.02],[80,-.95,.08,1.03],
        [88,-.64,-.43,1.01],[94,-.29,-.28,1],[100,0,0,1]];
      const timeline = turns.map(([p,dx,dy,s]) => p+'%{transform:translate('+
        Math.round(dx*travel)+'px,'+Math.round(dy*dive)+'px) scale('+s+')}').join('');
      style.push('@keyframes swim'+i+'{'+timeline+'}');
      const tag = shown.length <= 5 && options.labels !== false ? nameTag(person, scale) : '';
      return `<g transform="translate(${x} ${y})"><title>${esc(person.author)} · ${esc(item.name.en)}</title>
        <g style="animation:swim${i} ${duration}s linear ${delay}s infinite">
          <g class="bob" style="animation-delay:-${i % 4}s">${tag}
            <g class="flip" style="animation-duration:${duration}s;animation-delay:${delay}s"><g style="animation:${gait} ${cycle}s ease-in-out ${-i*.33}s infinite">
              <use xlink:href="#s-${item.id}" transform="scale(${scale}) translate(-10 -7)" shape-rendering="crispEdges"/>
            </g></g>
          </g>
        </g>
      </g>`;
    });
    const bubbles = Array.from({ length: 21 }, (_, i) => {
      const x = 43 + (i * 239) % 865;
      const y = 207 + (i * 53) % 141;
      return `<g transform="translate(${x} ${y})"><circle class="bubble" style="animation-delay:-${(i * 3.73 % 8).toFixed(2)}s;animation-duration:${7+i%5}s" r="${2+i%4}" fill="none" opacity=".45" stroke="#b1ffff" stroke-width="1.5"/></g>`;
    });
    const width = 41 + 9 * caption.length;
    const repo = data.repo.length > 47 ? data.repo.slice(0, 45) + '…' : data.repo;
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 960 408" width="960" height="408" role="img" aria-labelledby="title desc">
<title id="title">${esc(title)}</title>
<desc id="desc">${esc(shown.map(p => p.author).join(', ') || 'No authors in this sample')}</desc>
<defs><style>${style.join('\n')}</style><clipPath id="glass"><rect width="960" height="408" rx="18"/></clipPath>${[...defs.values()].join('')}</defs>
<g clip-path="url(#glass)">
<rect width="960" height="408" fill="#075088"/>
${plane('water')}
${plane('middle', 4)}
${bubbles.join('\n')}
${fish.filter((_,i)=>i%3!==1).join('\n')}
${plane('near', 5)}
${keepsakes(data,options.bots)}
${fish.filter((_,i)=>i%3===1).join('\n')}
${plane('edge', 8)}
<path class="glint" fill="#fffcb3" d="M736 304h3v6h5v3h-5v6h-3v-6h-5v-3h5z"/>
<g transform="translate(18 16)">
  <rect width="${32+10*repo.length}" height="34" rx="9" fill="#06162c" opacity=".8"/>
  <text x="15" y="23" font-size="16" fill="#eefaff">${esc(repo)}</text>
</g>
<g transform="translate(${942-width} 16)">
  <rect width="${width}" height="34" rx="9" fill="#06162c" opacity=".8"/>
  <circle cx="16" cy="17" r="4" fill="#79f8c7"/>
  <text x="28" y="22" font-size="14" fill="#c1fff1">${esc(caption)}</text>
</g>
<g transform="translate(831 370)"><rect width="113" height="26" rx="8" fill="#051529" opacity=".76"/>
<text x="56.5" y="18" text-anchor="middle" font-size="14" fill="#bcf9ef" letter-spacing="1.4">MERGEREEF</text></g>
</g></svg>\n`;
  }

  return { svg, sprite, THEMES, PLANES, MAX_FISH };
});
