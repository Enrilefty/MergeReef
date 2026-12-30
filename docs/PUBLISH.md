# Publish a maintainer-owned reef

The source branch contains code and preset artwork. Only the built HTML and a
`.nojekyll` marker are put on the publication branch. You can also open
`out/site/index.html` directly after `npm run build`.

1. Use a public repository. Set `repo` in `reef.config.json` to its canonical
   name, choose a theme and an animal pool, and push the reviewed source to
   `main`. A fork must update the owner config before publishing.
2. In a clean checkout, run `git fetch origin` and `npm test`. Use Node 20+
   and a signed-in GitHub CLI for the public merge history. Review the output
   for names and PR numbers before publishing.
3. Run these commands, replacing `owner/repo` with your project's name.

```sh
node scripts/archive.js owner/repo out/history.json
node scripts/pages.js out/history.json
git ls-tree gh-pages
git push origin gh-pages
```

4. In Settings → Pages, choose **Deploy from a branch** and publish the root of
   `gh-pages`. Use an otherwise unused Pages branch. Never force-push over an existing site.

Refresh the deployment by repeating steps 2–3. The archive only covers merged PRs
read at build time. The demo and imported JSON stay offline. Loading a live
repository in the browser uses GitHub's public REST API and displays a bounded
sample. A new deployment is independent of images previously committed to READMEs.

`scripts/pages.js` only prepares a local branch. It refuses to replace a branch
with an unexpected file list and never pushes or requests account permissions.

## Optional public snapshots

To make a published commit scene work offline or during GitHub API rate
limits, include a publication-time snapshot. The signed-in CLI checks that
each requested repository is public and belongs to the configured owner.
The sample contains at most 100 recent commits per repository, without
titles, email addresses or commit bodies. Review the sample before use.

```sh
node scripts/public-samples.js owner/repo
node scripts/build.js out/history.json out/public-samples.json
node scripts/pages.js out/history.json out/public-samples.json
```

Only pass output from the public sampler to these commands. Never include
private repository files in a Pages build.
