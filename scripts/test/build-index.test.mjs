import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildIndex } from '../build-index.mjs';
import { dependenciesOf, loadMarketplace } from '../lib/repo.mjs';

const { index, stats, bodies, releases } = buildIndex();
const { plugins } = loadMarketplace();

test('versions and dependencies equal the manifests', () => {
  assert.equal(index.plugins.length, plugins.length);
  for (const plugin of plugins) {
    const listed = index.plugins.find((entry) => entry.name === plugin.entry.name);
    assert.equal(listed.version, plugin.manifest.version);
    assert.deepEqual(listed.dependencies, dependenciesOf(plugin));
  }
});

test('every component is listed and has a body', () => {
  const total = plugins.reduce((sum, plugin) => sum + plugin.components.length, 0);
  assert.equal(index.artifacts.length, total);
  assert.equal(stats.skills + stats.agents, total);
  for (const artifact of index.artifacts) assert.ok(bodies[artifact.id].markdown.length > 0, artifact.id);
});

test('dependents mirror dependencies', () => {
  for (const plugin of index.plugins) {
    for (const { name } of plugin.dependencies) {
      assert.ok(index.plugins.find((entry) => entry.name === name).dependents.includes(plugin.name));
    }
  }
});

test('uses and usedBy mirror each other', () => {
  const byId = new Map(index.artifacts.map((artifact) => [artifact.id, artifact]));
  for (const artifact of index.artifacts) {
    for (const id of artifact.uses) assert.ok(byId.get(id).usedBy.includes(artifact.id));
  }
});

test('the newest release of a plugin is its current version', () => {
  for (const plugin of index.plugins) {
    assert.equal(releases.find((release) => release.plugin === plugin.name).version, plugin.version);
  }
});
