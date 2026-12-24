import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { missingBumps } from '../check-bumps.mjs';
import { highestVersion, stableMarketplace } from '../set-stable.mjs';
import { checkText, validate } from '../validate.mjs';

const created = [];
after(() => created.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function fixture(overrides = {}) {
  const root = mkdtempSync(join(tmpdir(), 'marketplace-'));
  created.push(root);
  const manifest = {
    name: 'demo', version: '1.0.0', description: 'Demo', author: { name: 'A' }, license: 'MIT',
    repository: 'https://example.com', keywords: ['x'],
  };
  const files = {
    '.claude-plugin/marketplace.json': JSON.stringify({
      name: 'm', owner: { name: 'o' }, plugins: [{ name: 'demo', source: './plugins/demo' }],
    }),
    'plugins/demo/.claude-plugin/plugin.json': JSON.stringify(manifest),
    'plugins/demo/README.md': '# Demo\n',
    'plugins/demo/CHANGELOG.md': '# Changelog\n\n## [1.0.0] - 2026-01-01\n\n- First\n',
    'plugins/demo/COMPATIBILITY.md': '# Compatibility\n',
    'plugins/demo/agents/reader.md': '---\nname: reader\ndescription: Reads\ntools: Read\n---\nUse `demo:reader`.\n',
    ...overrides,
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  return validate(root).problems;
}

test('a well-formed plugin has no problems', () => assert.deepEqual(fixture(), []));

test('an unknown component reference is reported', () => {
  assert.match(fixture({ 'plugins/demo/README.md': 'Run `demo:missing`.\n' }).join('\n'), /demo:missing does not exist/);
});

test('a version without a changelog entry is reported', () => {
  assert.match(fixture({ 'plugins/demo/CHANGELOG.md': '## [0.9.0]\n' }).join('\n'), /CHANGELOG\.md starts at 0\.9\.0/);
});

test('a bare skill name in an agent is reported', () => {
  const agent = '---\nname: reader\ndescription: Reads\ntools: Read\nskills:\n  - zod\n---\n';
  assert.match(fixture({ 'plugins/demo/agents/reader.md': agent }).join('\n'), /must be namespaced/);
});

test('a broken link is reported, a link inside code is not', () => {
  assert.match(fixture({ 'plugins/demo/README.md': '[x](./nope.md)\n' }).join('\n'), /broken-link/);
  assert.deepEqual(fixture({ 'plugins/demo/README.md': '```md\n[x](./nope.md)\n```\n' }), []);
});

test('text rules: secrets everywhere, paths and product names in plugins', () => {
  const token = `ghp_${'a'.repeat(36)}`;
  assert.match(checkText('docs/a.md', `token ${token}`)[0], /\[secret\]/);
  assert.match(checkText('plugins/x/a.md', 'cd /home/someone/app')[0], /\[absolute-path\]/);
  assert.match(checkText('plugins/x/a.md', "import x from '@devdigest/shared'")[0], /\[product-reference\]/);
  assert.deepEqual(checkText('plugins/x/a.md', 'sdd-engineering@dev-digest-ai-marketplace'), []);
  assert.match(checkText('docs/a.md', String.fromCharCode(0x41f, 0x440))[0], /\[english-only\]/);
});

test('stable channel: pins by tag and commit, highest release by default', () => {
  assert.equal(highestVersion(['1.2.0', '1.10.0', '1.9.3']), '1.10.0');
  const marketplace = {
    manifest: { $schema: 's', description: 'D', owner: { name: 'o' } },
    plugins: ['a', 'b'].map((name) => ({ entry: { name, source: `./plugins/${name}` } })),
  };
  const tags = new Map([['a--v1.0.0', 'sha-a1'], ['a--v1.1.0', 'sha-a2'], ['b--v1.0.0', 'sha-b1']]);
  const [a, b] = stableMarketplace(marketplace, tags, { a: '1.0.0' }, 'https://example.com/r.git').plugins;
  assert.deepEqual(a.source, {
    source: 'git-subdir', url: 'https://example.com/r.git', path: 'plugins/a', ref: 'a--v1.0.0', sha: 'sha-a1',
  });
  assert.equal(b.source.sha, 'sha-b1');
  assert.throws(() => stableMarketplace(marketplace, tags, { a: '9.0.0' }, 'u'), /no release tag a--v9\.0\.0/);
  assert.throws(() => stableMarketplace(marketplace, tags, { c: '1.0.0' }, 'u'), /unknown plugin/);
});

test('an eval that does not load its plugin is reported', () => {
  const prompt = { 'plugins/demo/evals/a/prompt.md': '---\ndescription: A\n---\nDo it.\n' };
  assert.match(fixture(prompt).join('\n'), /must list "\.\.\/\.\."/);
  assert.deepEqual(fixture({ ...prompt, 'plugins/demo/evals/a/case.yaml': 'name: a\nplugins: ["../.."]\n' }), []);
});

test('changed files of a released version need a bump', () => {
  const plugins = [
    { entry: { name: 'same' }, manifest: { version: '1.0.0' } },
    { entry: { name: 'changed' }, manifest: { version: '1.0.0' } },
    { entry: { name: 'bumped' }, manifest: { version: '1.0.1' } },
  ];
  const tags = new Set(['same--v1.0.0', 'changed--v1.0.0', 'bumped--v1.0.0']);
  const changedSince = (tag) => (tag === 'same--v1.0.0' ? [] : ['agents/a.md']);
  const problems = missingBumps(plugins, tags, changedSince);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^changed--v1\.0\.0 exists/);
});
