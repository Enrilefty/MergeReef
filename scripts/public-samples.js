#!/usr/bin/env node
/* Optional publication-time commit samples for the owner's public READMEs.
 * Data comes from GitHub, never from the local git log or imported files. */
'use strict';
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const core=require('../src/core.js');
const owner=require('../reef.config.json').repo.split('/')[0];

function request(route) {
  return JSON.parse(execFileSync('gh',['api',route],{
    encoding:'utf8',timeout:45000,windowsHide:true,maxBuffer:20_000_000
  }));
}
function capture(input,read=request) {
  const repo=core.slug(input);
  const route='repos/'+repo;
  if (owner.toLowerCase()!==repo.split('/')[0].toLowerCase()) throw new Error('Repository owner mismatch.');
  const info=read(route);
  if(info?.private!==false || info.visibility!=='public' || info.full_name!==repo)
    throw new Error('Only matching public repositories are allowed.');
  const commits=read(route+'/commits?per_page=100');
  const data=core.fromCommits(repo,commits);
  for (const row of data.commits) delete row.title;
  return {visibility:'public',data};
}

function samples(list) {
  if (!Array.isArray(list) || list.length>20) throw new Error('Invalid sample list.');
  return list.map(({data,visibility})=>{
    const sample=core.parseFile(JSON.stringify(data));
    if (visibility!=='public' || core.kind(sample)!=='commits' || sample.commits.length>100 ||
      sample.repo.split('/')[0].toLowerCase()!==owner.toLowerCase()) throw new Error('Invalid public sample.');
    for (const row of sample.commits) delete row.title;
    return sample;
  });
}

if(require.main===module) {
  const inputs=process.argv.slice(2);
  if(!inputs.length)throw new Error('Supply one or more public owner/repo names.');
  const list=inputs.map(repo=>capture(repo));
  for(const data of samples(list))console.log(data.repo,data.commits.length,'commits,',
    core.school(data).length,'authors at',data.commits[0]?.committedAt);
  const dir=path.join(__dirname,'..','out');
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'public-samples.json'),JSON.stringify(list)+'\n');
}

module.exports={capture,samples};
