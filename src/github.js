/* Read-only GitHub REST adapter. The browser never needs a token. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core.js'));
  else root.ReefGitHub = factory(root.ReefCore);
})(globalThis, core => {
  'use strict';
  const PAGE_SIZE = 100;
  const MAX_PAGES = 10;

  async function load(input, options = {}) {
    const { pages = 1, signal, request = globalThis.fetch, timeout = 20000, mode = 'pulls' } = options;
    if (!['pulls', 'commits', 'forks', 'stars'].includes(mode)) throw new core.ReefError('invalidMode');
    if (!Number.isInteger(pages) || pages < 1 || pages > MAX_PAGES) {
      throw new core.ReefError('invalidPages');
    }
    const repo = core.slug(input);
    const records = [];
    let scanned = 0;
    let hasMore = false;
    for (let page = 1; page <= pages; page++) {
      // GitHub orders by updated_at, not merged_at. Filter after pagination.
      const endpoint = {
        commits: '/commits?per_page=' + PAGE_SIZE,
        forks: '/forks?sort=newest&per_page=' + PAGE_SIZE,
        pulls: '/pulls?state=closed&per_page=' + PAGE_SIZE + '&sort=updated&direction=desc'
      }[mode];
      const url = 'https://api.github.com/repos/' + repo + (endpoint ? endpoint + '&page=' + page : '');
      const controller = new AbortController();
      const cancel = () => controller.abort();
      if (signal?.aborted) cancel();
      signal?.addEventListener('abort', cancel, { once: true });
      const timer = setTimeout(cancel, timeout);
      try {
        const response = await request(url, {
          signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
          headers: { Accept: 'application/vnd.github+json' }
        });
        if (response.status === 404) throw new core.ReefError('notFound');
        if (response.status === 409 && mode === 'commits') {
          return { data: core.commitSnapshot(repo, []), scanned: 0, hasMore: false };
        }
        if (response.status === 429 || response.status === 403) {
          throw new core.ReefError('limited', response.headers.get('x-ratelimit-reset'));
        }
        if (!response.ok) throw new core.ReefError('badResponse', response.status);
        const rows = await response.json();
        if (mode === 'stars') {
          return { data: core.starSnapshot(repo, rows?.stargazers_count), scanned: 1, hasMore: false };
        }
        if (!Array.isArray(rows)) throw new core.ReefError('badResponse');
        scanned += rows.length;
        const normalize = { pulls: core.fromGitHub, commits: core.fromCommits, forks: core.fromForks }[mode];
        records.push(...core.records(normalize(repo, rows)));
        hasMore = /rel="next"/.test(response.headers.get('link') || '');
        if (!hasMore) break;
      } catch (err) {
        if (signal?.aborted) throw new core.ReefError('cancelled');
        if (controller.signal.aborted) throw new core.ReefError('timeout');
        if (err instanceof core.ReefError) throw err;
        throw new core.ReefError('network');
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', cancel);
      }
    }
    const pack = { pulls: core.snapshot, commits: core.commitSnapshot, forks: core.forkSnapshot }[mode];
    return { data: pack(repo, records), scanned, hasMore };
  }

  async function reef(repo, options = {}) {
    if (options.mode && options.mode !== 'auto') return load(repo, options);
    const result = await load(repo, { ...options, mode: 'pulls' });
    if (core.school(result.data, options.bots).length) return result;
    const commits = await load(repo, { ...options, mode: 'commits' });
    return { ...commits, fallback: true, checked: result.scanned };
  }

  return { load, reef, PAGE_SIZE, MAX_PAGES };
});
