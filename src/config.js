/* Presets are data only. The owner of the destination repository chooses
 * what is published. An author, a PR title and URL parameters cannot edit it. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./core.js'),require('./species.js'),require('./card.js'));
  } else root.ReefConfig = factory(root.ReefCore,root.ReefSpecies,root.ReefCard);
})(globalThis, (core,species,card) => {
  'use strict';
  const MODES = ['auto','pulls','commits','stars','forks'];
  function parse(value,items) {
    const fail = field => { throw new core.ReefError('badConfig',field); };
    if (!value || typeof value!=='object' || Array.isArray(value)) fail('config');
    const config = { mode:'auto', theme:'lagoon', pool:'classic', labels:true, bots:false, pages:1, ...value };
    const keys = ['repo','mode','theme','pool','labels','bots','pages'];
    for (const k of Object.keys(config)) if (!keys.includes(k)) fail(k);
    config.repo = core.slug(config.repo);
    if (!MODES.includes(config.mode)) fail('mode');
    if (!card.THEMES.includes(config.theme)) fail('theme');
    if (!Number.isInteger(config.pages) || config.pages<1 || config.pages>10) fail('pages');
    if (typeof config.labels!=='boolean' || typeof config.bots!=='boolean') fail('flags');
    species.pool(items,config.pool);
    return config;
  }
  return { MODES,parse };
});
