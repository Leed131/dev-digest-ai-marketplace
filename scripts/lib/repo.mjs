import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

export function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new Error(`${path}: ${error.message}`);
  }
}

export function readText(path) {
  return existsSync(path) ? readFileSync(path, 'utf8') : null;
}

/** Every file below `dir`, as POSIX paths relative to `dir`. */
export function walk(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .sort()
    .flatMap((name) => {
      if (name === 'node_modules' || name === '.git' || name === 'results' || name === '.cost-runs') return [];
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path, base) : [relative(base, path).split(sep).join('/')];
    });
}

function unquote(value) {
  const text = value.trim();
  if (/^".*"$/.test(text)) return JSON.parse(text);
  if (/^'.*'$/.test(text)) return text.slice(1, -1).replaceAll("''", "'");
  return text.replace(/\s+#.*$/, '');
}

/**
 * Parses the YAML subset this repository allows in frontmatter: `key: value`,
 * `key: [a, b]` and `key:` followed by `- item` lines. Block scalars are
 * rejected on purpose: formatters break them, and a broken description is a
 * skill that never triggers.
 */
export function parseFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) return { data: {}, body: text, errors: ['missing frontmatter'] };
  const data = {};
  const errors = [];
  let listKey = null;
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const item = /^\s*-\s+(.*)$/.exec(line);
    if (item && listKey) {
      data[listKey].push(unquote(item[1]));
      continue;
    }
    const pair = /^([\w-]+):\s*(.*)$/.exec(line);
    if (!pair) {
      errors.push(`unsupported frontmatter line: ${line.trim()}`);
      continue;
    }
    const [, key, raw] = pair;
    listKey = null;
    if (/^[>|][+-]?$/.test(raw)) {
      errors.push(`"${key}" uses a block scalar; keep it on one line`);
    } else if (raw === '') {
      data[key] = [];
      listKey = key;
    } else if (/^\[.*\]$/.test(raw)) {
      data[key] = raw.slice(1, -1).split(',').map(unquote).filter(Boolean);
    } else {
      data[key] = unquote(raw);
    }
  }
  return { data, body: match[2], errors };
}

export function toList(value) {
  if (Array.isArray(value)) return value;
  return value ? value.split(',').map((part) => part.trim()).filter(Boolean) : [];
}

/** `[{ version, date, notes }]`, newest first, from a Keep a Changelog file. */
export function parseChangelog(text) {
  const releases = [];
  for (const block of (text ?? '').split(/^## /m).slice(1)) {
    const heading = /^\[?(\d+\.\d+\.\d+)\]?(?:\s+-\s+(\d{4}-\d{2}-\d{2}))?/.exec(block);
    if (!heading) continue;
    releases.push({
      version: heading[1],
      date: heading[2] ?? null,
      notes: block.slice(block.indexOf('\n') + 1).trim(),
    });
  }
  return releases;
}

function loadComponents(dir) {
  const files = walk(dir);
  const skills = files.filter((file) => /^skills\/[^/]+\/SKILL\.md$/.test(file));
  const agents = files.filter((file) => /^agents\/.+\.md$/.test(file));
  return [...skills, ...agents].map((file) => {
    const kind = file.startsWith('skills/') ? 'skill' : 'agent';
    const fallback = kind === 'skill' ? file.split('/')[1] : file.split('/').pop().replace(/\.md$/, '');
    const { data, body, errors } = parseFrontmatter(readFileSync(join(dir, file), 'utf8'));
    return { kind, file, name: data.name ?? fallback, directoryName: fallback, data, body, errors };
  });
}

/** The marketplace with every plugin's manifest, docs and components. */
export function loadMarketplace(root = ROOT) {
  const manifest = readJson(join(root, '.claude-plugin', 'marketplace.json'));
  const plugins = manifest.plugins.map((entry) => {
    const dir = join(root, entry.source);
    const manifestPath = join(dir, '.claude-plugin', 'plugin.json');
    return {
      entry,
      dir,
      manifest: existsSync(manifestPath) ? readJson(manifestPath) : null,
      readme: readText(join(dir, 'README.md')),
      changelog: readText(join(dir, 'CHANGELOG.md')),
      compatibility: readText(join(dir, 'COMPATIBILITY.md')),
      components: loadComponents(dir),
      files: walk(dir),
    };
  });
  return { root, manifest, plugins };
}

export function dependenciesOf(plugin) {
  return (plugin.manifest?.dependencies ?? []).map((dependency) =>
    typeof dependency === 'string' ? { name: dependency, version: '*' } : dependency,
  );
}

/** Supports the ranges this marketplace uses: `*`, `1.2.3`, `=1.2.3`, `^1.2.3`, `~1.2.3`. */
export function satisfies(version, range) {
  if (range === '*') return true;
  const match = /^([\^~=]?)(\d+)\.(\d+)\.(\d+)$/.exec(range);
  const actual = SEMVER.exec(version);
  if (!match || !actual) return false;
  const [major, minor, patch] = actual.slice(1).map(Number);
  const [wantMajor, wantMinor, wantPatch] = match.slice(2).map(Number);
  if (match[1] === '' || match[1] === '=') {
    return major === wantMajor && minor === wantMinor && patch === wantPatch;
  }
  if (major !== wantMajor) return false;
  const pinMinor = match[1] === '~' || major === 0;
  if (pinMinor && minor !== wantMinor) return false;
  return minor > wantMinor || (minor === wantMinor && patch >= wantPatch);
}

/** Dependencies first, so the result is also the release order. */
export function releaseOrder(plugins) {
  const byName = new Map(plugins.map((plugin) => [plugin.entry.name, plugin]));
  const done = new Set();
  const order = [];
  const visit = (name, path) => {
    if (path.includes(name)) throw new Error(`dependency cycle: ${[...path, name].join(' -> ')}`);
    if (done.has(name) || !byName.has(name)) return;
    for (const dependency of dependenciesOf(byName.get(name))) visit(dependency.name, [...path, name]);
    done.add(name);
    order.push(byName.get(name));
  };
  for (const name of byName.keys()) visit(name, []);
  return order;
}
