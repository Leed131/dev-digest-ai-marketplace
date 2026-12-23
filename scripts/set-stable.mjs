#!/usr/bin/env node
// Writes the marketplace file of the stable channel, with every plugin pinned
// to the commit of an existing release tag. Commit the result on the `stable`
// branch; docs/RELEASES.md has the whole rollback procedure.
//   node scripts/set-stable.mjs --out <file> sdd-engineering@1.0.0 [plugin@version ...]
// A plugin that is not listed is pinned to its highest release tag.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { ROOT, SEMVER, loadMarketplace } from './lib/repo.mjs';

export const STABLE_NAME = 'dev-digest-ai-marketplace-stable';

export function highestVersion(versions) {
  const key = (version) => SEMVER.exec(version).slice(1).map(Number);
  return versions
    .filter((version) => SEMVER.test(version))
    .sort((a, b) => key(a).reduce((order, part, index) => order || part - key(b)[index], 0))
    .at(-1);
}

/** `tags` maps a tag name to the commit it points at. */
export function stableMarketplace({ manifest, plugins }, tags, pins, url) {
  for (const name of Object.keys(pins)) {
    if (!plugins.some((plugin) => plugin.entry.name === name)) throw new Error(`unknown plugin "${name}"`);
  }
  return {
    $schema: manifest.$schema,
    name: STABLE_NAME,
    description: `${manifest.description} (stable channel, pinned to verified releases)`,
    owner: manifest.owner,
    plugins: plugins.map(({ entry }) => {
      const prefix = `${entry.name}--v`;
      const released = [...tags.keys()].filter((tag) => tag.startsWith(prefix)).map((tag) => tag.slice(prefix.length));
      const version = pins[entry.name] ?? highestVersion(released);
      const ref = `${prefix}${version}`;
      if (!tags.has(ref)) throw new Error(`no release tag ${ref}`);
      return {
        ...entry,
        source: { source: 'git-subdir', url, path: entry.source.replace(/^\.\//, ''), ref, sha: tags.get(ref) },
      };
    }),
  };
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: 'string' },
      url: { type: 'string', default: 'https://github.com/Leed131/dev-digest-ai-marketplace.git' },
    },
  });
  const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
  const names = git('tag', '--list', '*--v*').split('\n').filter(Boolean);
  const tags = new Map(names.map((tag) => [tag, git('rev-list', '-n', '1', tag)]));
  const pins = Object.fromEntries(positionals.map((pin) => pin.split('@')));
  const json = `${JSON.stringify(stableMarketplace(loadMarketplace(), tags, pins, values.url), null, 2)}\n`;
  if (!values.out) return process.stdout.write(json);
  mkdirSync(dirname(resolve(values.out)), { recursive: true });
  writeFileSync(resolve(values.out), json);
  console.log(`Wrote ${values.out}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
