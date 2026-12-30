#!/usr/bin/env node
/* Read the whole merge history of one public repository. This is separate from
 * the interactive REST sample. Requires an authenticated GitHub CLI (gh). */
'use strict';
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../src/core.js');
const history = require('../src/history.js');

const QUERY = `query($owner:String!,$name:String!,$after:String){
  repository(owner:$owner,name:$name){
    isPrivate nameWithOwner
    pullRequests(first:100,after:$after,states:[MERGED],orderBy:{field:CREATED_AT,direction:ASC}){
      totalCount pageInfo{endCursor hasNextPage}
      nodes{number mergedAt author{login __typename}}
    }
  }
}`;

function request(repo, cursor) {
  const [owner, name] = repo.split('/');
  const args = ['api','graphql','-f','query='+QUERY,'-f','owner='+owner,'-f','name='+name];
  if (cursor) args.push('-f','after='+cursor);
  return JSON.parse(execFileSync('gh',args,{encoding:'utf8',timeout:45000,windowsHide:true})).data.repository;
}

function collect(input, read = request) {
  const repo = core.slug(input);
  const pages = new Set();
  let cursor = null, expected;
  const merged = [];
  for (;;) {
    const result = read(repo,cursor);
    if (result?.isPrivate !== false || result.nameWithOwner.toLowerCase() !== repo.toLowerCase()) {
      throw new Error('Only public repositories with a matching name can be published.');
    }
    const { nodes, totalCount, pageInfo } = result.pullRequests;
    expected ??= totalCount;
    if (!Number.isSafeInteger(expected) || totalCount !== expected || !Array.isArray(nodes)) {
      throw new Error('Merge history changed. Retry the build.');
    }
    merged.push(...nodes);
    if (!pageInfo.hasNextPage) break;
    cursor = pageInfo.endCursor;
    if (!cursor || pages.has(cursor)) throw new Error('Incomplete pagination. Refusing a partial archive.');
    pages.add(cursor);
  }
  const archive = history.pack(repo,merged);
  if (archive.rows.length !== expected) throw new Error('Incomplete merge history. Retry the build.');
  return archive;
}

if (require.main === module) {
  try {
    const target = process.argv[3] || 'out/history.json';
    if (!target.endsWith('.json')) throw new Error('Expected a .json file');
    const data = collect(process.argv[2]);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,JSON.stringify(data)+'\n');
    console.log(data.repo, data.rows.length, 'merged PRs →', target);
  } catch (err) {
    console.error('No new archive written.',err.message);
    process.exitCode = 1;
  }
}
module.exports = { collect };
