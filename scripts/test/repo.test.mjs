import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseChangelog, parseFrontmatter, releaseOrder, satisfies, toList } from '../lib/repo.mjs';

const plugin = (name, dependencies = []) => ({ entry: { name }, manifest: { version: '1.0.0', dependencies } });

test('frontmatter: strings, quotes, inline and block lists', () => {
  const { data, body, errors } = parseFrontmatter(
    '---\nname: a\ndescription: "Use: when \\"x\\""\ntools: Read, Grep\nskills:\n  - p:one   # why\n  - p:two\ntags: [x, y]\n---\nBody\n',
  );
  assert.deepEqual(errors, []);
  assert.equal(data.description, 'Use: when "x"');
  assert.deepEqual(toList(data.tools), ['Read', 'Grep']);
  assert.deepEqual(data.skills, ['p:one', 'p:two']);
  assert.deepEqual(data.tags, ['x', 'y']);
  assert.equal(body, 'Body\n');
});

test('frontmatter: a block scalar is an error', () => {
  assert.match(parseFrontmatter('---\ndescription: >\n  text\n---\n').errors[0], /block scalar/);
});

test('changelog: versions, dates and notes', () => {
  const releases = parseChangelog('# Changelog\n\n## [1.1.0] - 2026-12-24\n\n- New\n\n## 1.0.0\n\n- First\n');
  assert.deepEqual(releases, [
    { version: '1.1.0', date: '2026-12-24', notes: '- New' },
    { version: '1.0.0', date: null, notes: '- First' },
  ]);
});

test('ranges', () => {
  assert.ok(satisfies('1.4.0', '^1.0.0'));
  assert.ok(!satisfies('2.0.0', '^1.0.0'));
  assert.ok(!satisfies('1.0.0', '^1.0.1'));
  assert.ok(satisfies('1.0.5', '~1.0.2'));
  assert.ok(!satisfies('1.1.0', '~1.0.2'));
  assert.ok(!satisfies('0.2.0', '^0.1.0'));
  assert.ok(satisfies('3.2.1', '*'));
  assert.ok(!satisfies('1.0.0', '>=1.0.0'), 'unsupported ranges fail closed');
});

test('release order puts dependencies first and rejects cycles', () => {
  const order = releaseOrder([plugin('app', ['review', 'base']), plugin('review', ['base']), plugin('base')]);
  assert.deepEqual(order.map((item) => item.entry.name), ['base', 'review', 'app']);
  assert.throws(() => releaseOrder([plugin('a', ['b']), plugin('b', ['a'])]), /cycle/);
});
