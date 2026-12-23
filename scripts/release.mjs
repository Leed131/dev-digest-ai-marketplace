#!/usr/bin/env node
// Tags plugin releases in dependency order.
//   node scripts/release.mjs            show what would be released
//   node scripts/release.mjs --push     create and push the missing tags
//   node scripts/release.mjs <plugin>   limit the run to one plugin
import { execFileSync, spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { ROOT, dependenciesOf, loadMarketplace, releaseOrder } from './lib/repo.mjs';
import { validate } from './validate.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { push: { type: 'boolean', default: false } },
});

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const fail = (message) => {
  console.error(`release: ${message}`);
  process.exit(1);
};
const tagOf = (plugin) => `${plugin.entry.name}--v${plugin.manifest.version}`;

const { problems } = validate();
if (problems.length) fail(`fix ${problems.length} validation problems first (npm run check)`);

git('fetch', '--quiet', '--tags', 'origin', 'main');
const head = git('rev-parse', 'HEAD');
if (values.push) {
  if (git('status', '--porcelain')) fail('the working tree is not clean');
  if (head !== git('rev-parse', 'origin/main')) fail('HEAD is not origin/main; release only merged commits');
}

const tags = new Set(git('tag', '--list').split('\n'));
const only = positionals[0];
const all = releaseOrder(loadMarketplace().plugins);
if (only && !all.some((plugin) => plugin.entry.name === only)) fail(`unknown plugin "${only}"`);

for (const plugin of all) {
  const tag = tagOf(plugin);
  if (tags.has(tag)) {
    // A tag is immutable: changed files without a version bump would never reach users.
    const changed = git('diff', '--name-only', tag, 'HEAD', '--', `plugins/${plugin.entry.name}`);
    if (changed) fail(`${tag} exists but its files changed since; bump the version:\n${changed}`);
  }
}

const pending = all.filter((plugin) => !tags.has(tagOf(plugin)) && (!only || plugin.entry.name === only));
if (!pending.length) {
  console.log('Nothing to release: every version is tagged.');
  process.exit(0);
}

for (const plugin of pending) {
  const missing = dependenciesOf(plugin)
    .map((dependency) => all.find((candidate) => candidate.entry.name === dependency.name))
    .filter((dependency) => !tags.has(tagOf(dependency)));
  if (missing.length) fail(`${tagOf(plugin)} needs ${missing.map(tagOf).join(', ')} first`);
  console.log(`${values.push ? 'Releasing' : 'Would release'} ${tagOf(plugin)} at ${head.slice(0, 12)}`);
  const { status } = spawnSync('claude', ['plugin', 'tag', plugin.dir, values.push ? '--push' : '--dry-run'], {
    cwd: ROOT,
    stdio: 'inherit',
  });
  if (status !== 0) fail(`claude plugin tag failed for ${plugin.entry.name}`);
  tags.add(tagOf(plugin));
}
