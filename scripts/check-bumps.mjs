#!/usr/bin/env node
// Fails when files of a released plugin changed but its version did not.
// People receive new files only with a new version, so such a change reaches nobody.
// Needs the release tags: git fetch --tags origin
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, loadMarketplace } from './lib/repo.mjs';

export const tagOf = ({ entry, manifest }) => `${entry.name}--v${manifest.version}`;

/** One message per plugin whose current version is already tagged with other files. */
export function missingBumps(plugins, tags, changedSince) {
  return plugins.flatMap((plugin) => {
    const tag = tagOf(plugin);
    const changed = tags.has(tag) ? changedSince(tag, `plugins/${plugin.entry.name}`) : [];
    return changed.length ? [`${tag} exists but its files changed since; bump the version:\n${changed.join('\n')}`] : [];
  });
}

export function checkBumps() {
  const lines = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const tags = new Set(lines('tag', '--list'));
  return {
    tags,
    problems: missingBumps(loadMarketplace().plugins, tags, (tag, path) => lines('diff', '--name-only', tag, 'HEAD', '--', path)),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { tags, problems } = checkBumps();
  if (!tags.size) problems.push('no release tags found; run git fetch --tags origin');
  problems.forEach((problem) => console.error(problem));
  console.log(`${tags.size} release tags, ${problems.length} missing version bumps`);
  process.exit(problems.length ? 1 : 0);
}
