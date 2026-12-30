/* Shared by the standalone page and the Node exporter. No DOM or network required. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ReefCore = api;
})(globalThis, () => {
  'use strict';

  const MAX_PULLS = 10000;
  const LOGIN = /^[a-z\d](?:[a-z\d-]{0,38})(?:\[bot\])?$/i;
  const FILE_VERSION = 'mergereef/1';
  const COMMIT_VERSION = 'mergereef/commits/1';

  class ReefError extends Error {
    constructor(code, detail) {
      super(code);
      this.name = 'ReefError';
      this.code = code;
      this.detail = detail;
    }
  }

  /** Only canonical GitHub names leave this boundary, never arbitrary URLs. */
  function slug(input) {
    const name = String(input ?? '').trim()
      .replace(/^https?:\/\/(?:www\.)?github\.com\//i, '')
      .replace(/\/$/, '').replace(/\.git$/i, '');
    const match = /^([a-z\d][a-z\d-]{0,38})\/([a-z\d_.-]{1,100})$/i.exec(name);
    if (!match || /^\.{1,2}$/.test(match[2])) throw new ReefError('invalidRepo');
    return name;
  }

  function plain(value, limit) {
    return typeof value === 'string'
      ? Array.from(value.replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, ' ').trim())
        .slice(0, limit).join('') : '';
  }

  function pull(row) {
    const { author, number, mergedAt } = row ?? {};
    if (!Number.isSafeInteger(number) || number < 1 || typeof author !== 'string' ||
        !LOGIN.test(author) || typeof mergedAt !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(mergedAt) ||
        !Number.isFinite(Date.parse(mergedAt))) throw new ReefError('invalidPull');
    return {
      number, author, title: plain(row.title, 180),
      mergedAt: new Date(mergedAt).toISOString(),
      bot: row.bot === true || /\[bot\]$/i.test(author)
    };
  }

  /** A snapshot contains only explicit, displayable merged PR fields. */
  function snapshot(repo, rows) {
    if (!Array.isArray(rows) || rows.length > MAX_PULLS) throw new ReefError('invalidFile');
    const seen = new Map();
    for (const row of rows) {
      const item = pull(row);
      if (!seen.has(item.number)) seen.set(item.number, item);
    }
    const pulls = [...seen.values()].sort((a, b) =>
      b.mergedAt.localeCompare(a.mergedAt) || b.number - a.number);
    return { format: FILE_VERSION, repo: slug(repo), pulls };
  }

  function parseFile(text) {
    let file;
    try { file = JSON.parse(text); } catch { throw new ReefError('invalidFile'); }
    if (file?.format === COMMIT_VERSION) return commitSnapshot(file.repo, file.commits);
    if (file?.format !== FILE_VERSION) throw new ReefError('invalidFile');
    return snapshot(file.repo, file.pulls);
  }

  function fromGitHub(repo, items) {
    if (!Array.isArray(items)) throw new ReefError('badResponse');
    return snapshot(repo, items
      .filter(row => row?.state === 'closed' && row.merged_at && row.user?.login)
      .map(row => ({
        author: row.user.login, number: row.number, title: row.title,
        mergedAt: row.merged_at, bot: row.user.type === 'Bot'
      })));
  }

  /** Git authors can exist without a GitHub login. Never synthesize a profile URL. */
  function commitSnapshot(repo, rows) {
    if (!Array.isArray(rows) || rows.length > MAX_PULLS) throw new ReefError('invalidFile');
    const seen = new Map();
    for (const row of rows) {
      if (typeof row?.sha !== 'string' || !/^[0-9a-f]{40}$/i.test(row.sha)) {
        throw new ReefError('invalidCommit');
      }
      const { author, bot, title, mergedAt: committedAt } = pull({
        ...row, number: 1, mergedAt: row.committedAt
      });
      const sha = row.sha.toLowerCase();
      if (!seen.has(sha)) seen.set(sha, { sha, author, title, committedAt, bot, local: row.local === true });
    }
    const commits = [...seen.values()].sort((a, b) =>
      b.committedAt.localeCompare(a.committedAt) || b.sha.localeCompare(a.sha));
    return { format: COMMIT_VERSION, repo: slug(repo), commits };
  }

  function fromCommits(repo, items) {
    if (!Array.isArray(items)) throw new ReefError('badResponse');
    return commitSnapshot(repo, items.filter(item => item?.commit?.author).map(item => {
      const person = item.commit.author;
      const local = !item.author?.login;
      const name = plain(person.name, 80);
      // Do not copy emails, arbitrary display names, or full commit bodies into a snapshot.
      const unlinked = LOGIN.test(name) ? name : 'git-' + seed(name).toString(16);
      return {
        sha: item.sha, local, author: local ? unlinked : item.author.login,
        title: String(item.commit.message ?? '').split(/\r?\n/)[0],
        committedAt: item.commit.committer?.date || person.date, bot: item.author?.type === 'Bot'
      };
    }));
  }

  function records(data) {
    return data.format === COMMIT_VERSION ? data.commits : data.pulls;
  }

  // An intentionally small non-cryptographic seed for reproducible sprites and paths.
  function seed(text) {
    let h = 2166136261;
    for (const letter of text.toLowerCase()) h = Math.imul(h ^ letter.charCodeAt(0), 16777619);
    return h >>> 0;
  }

  function school(data, includeBots = false) {
    const groups = new Map();
    for (const entry of records(data)) {
      if (entry.bot && !includeBots) continue;
      const key = (entry.local ? 'git:' : '') + entry.author.toLowerCase();
      if (!groups.has(key)) {
        groups.set(key, { author: entry.author, local: Boolean(entry.local), seed: seed(key),
          bot: entry.bot, entries: [] });
      }
      groups.get(key).entries.push(entry);
    }
    return [...groups.values()];
  }

  return { FILE_VERSION, COMMIT_VERSION, MAX_PULLS, ReefError, slug, snapshot, parseFile,
    fromGitHub, commitSnapshot, fromCommits, records, school, seed };
});
