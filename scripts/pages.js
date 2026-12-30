#!/usr/bin/env node
/* Build a local gh-pages commit without modifying the checked-out branch.
 * This command never pushes or changes the remote configuration. */
'use strict';
const {execFileSync} = require('node:child_process');
const {build} = require('./build.js');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const core = require('../src/core.js');
const cwd = path.resolve(__dirname,'..');
const git = (args,input) => execFileSync('git',args,{cwd,encoding:'utf8',input}).trim();
function ref(name) {
  return git(['for-each-ref','--format=%(objectname)',name]) || null;
}

function prepare(archive,samples) {
  const source = git(['rev-parse','HEAD']);
  const expected = ref('refs/remotes/origin/main');
  if (source !== expected || git(['status','--porcelain','--untracked-files=normal'])) {
    throw new Error('Prepare from a clean, pushed main branch.');
  }
  const repo = core.slug(JSON.parse(readFileSync(path.join(cwd,'reef.config.json'),'utf8')).repo);
  const remote = git(['remote','get-url','origin']).replace(/^git@github.com:/,'https://github.com/');
  if (core.slug(remote).toLowerCase() !== repo.toLowerCase()) throw new Error('Owner config and origin differ.');
  const name = 'refs/heads/gh-pages';
  const base = ref(name);
  const prior = ref('refs/remotes/origin/gh-pages');
  if (base && base !== prior) throw new Error('Check the local gh-pages branch before publishing.');
  const parent = base || prior;
  if (parent) {
    const files=git(['ls-tree','--name-only',parent]).split('\n');
    if (files.join(',')!=='.nojekyll,index.html') throw new Error('Refusing to replace an unrelated Pages site.');
  }
  build({archive,samples});
  const html=git(['hash-object','-w','out/site/index.html']);
  const empty=git(['hash-object','-w','--stdin'],'');
  const tree=git(['mktree'],'100644 blob '+empty+'\t.nojekyll\n100644 blob '+html+'\tindex.html\n');
  if (parent && git(['rev-parse',parent+'^{tree}'])===tree) {
    console.log('Site is already up to date.');
    return;
  }
  const id=git(['commit-tree',tree,...(parent?['-p',parent]:[]),'-m','Publish MergeReef from '+source.slice(0,10)]);
  git(['update-ref',name,id,base||'0'.repeat(id.length)]);
  console.log('Prepared gh-pages',id,'· review with git ls-tree gh-pages before pushing.');
}

if(require.main===module)prepare(process.argv[2],process.argv[3]);
