#!/usr/bin/env node
// Turns the repository into the JSON files that the catalog site loads.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, dependenciesOf, loadMarketplace, parseChangelog, releaseOrder, toList } from './lib/repo.mjs';

export function buildIndex(root = ROOT) {
  const { manifest, plugins } = loadMarketplace(root);
  const bodies = {};
  const artifacts = [];
  const releases = [];

  // Consumers first: the plugin most people want is the one that uses the others.
  const catalog = releaseOrder(plugins).reverse().map((plugin) => {
    const { name } = plugin.entry;
    if (!plugin.manifest) throw new Error(`${name}: plugin.json is missing`);
    const path = relative(root, plugin.dir).split(sep).join('/');
    const changelog = parseChangelog(plugin.changelog);
    releases.push(...changelog.map((release) => ({ plugin: name, ...release })));
    bodies[name] = { path: `${path}/README.md`, markdown: plugin.readme ?? '' };

    const ids = plugin.components.map((component) => {
      const id = `${name}:${component.name}`;
      if (bodies[id]) throw new Error(`two components are called ${id}`);
      const file = `${path}/${component.file}`;
      bodies[id] = { path: file, markdown: component.body };
      artifacts.push({
        id,
        kind: component.kind,
        name: component.name,
        plugin: name,
        description: component.data.description ?? '',
        tools: toList(component.data.tools ?? component.data['allowed-tools']),
        model: component.data.model ?? null,
        manualOnly: component.data['disable-model-invocation'] === 'true',
        path: file,
        text: component.body,
      });
      return id;
    });

    return {
      name,
      version: plugin.manifest.version,
      description: plugin.manifest.description,
      keywords: plugin.manifest.keywords ?? [],
      category: plugin.entry.category ?? null,
      owner: plugin.manifest.author ?? manifest.owner,
      license: plugin.manifest.license ?? null,
      claudeCode: /Claude Code\s*\|\s*`([^`]+)`/.exec(plugin.compatibility ?? '')?.[1] ?? null,
      dependencies: dependenciesOf(plugin),
      dependents: plugins
        .filter((other) => dependenciesOf(other).some((dependency) => dependency.name === name))
        .map((other) => other.entry.name),
      artifacts: ids,
      releasedAt: changelog[0]?.date ?? null,
      path,
      text: plugin.readme ?? '',
    };
  });

  // "Uses" is every full component name that another component mentions.
  const known = new Set(artifacts.map((artifact) => artifact.id));
  const sources = new Map(
    plugins.flatMap((plugin) =>
      plugin.components.map((component) => [
        `${plugin.entry.name}:${component.name}`,
        [component.body, ...toList(component.data.skills)].join('\n'),
      ]),
    ),
  );
  for (const artifact of artifacts) {
    const mentioned = sources.get(artifact.id).match(/[a-z0-9-]+:[a-z0-9-]+/g) ?? [];
    artifact.uses = [...new Set(mentioned)].filter((id) => known.has(id) && id !== artifact.id).sort();
  }
  for (const artifact of artifacts) {
    artifact.usedBy = artifacts.filter((other) => other.uses.includes(artifact.id)).map((other) => other.id);
  }

  releases.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  return {
    index: {
      marketplace: { name: manifest.name, repository: plugins[0]?.manifest?.repository ?? null },
      plugins: catalog,
      artifacts,
    },
    releases,
    stats: {
      plugins: catalog.length,
      skills: artifacts.filter((artifact) => artifact.kind === 'skill').length,
      agents: artifacts.filter((artifact) => artifact.kind === 'agent').length,
      releases: releases.length,
    },
    bodies,
  };
}

/** `plugin:component` is not a valid file name on Windows. */
export const bodyFile = (id) => `${id.replace(':', '.')}.json`;

export function writeIndex(outDir, { index, releases, stats, bodies }) {
  rmSync(join(outDir, 'bodies'), { recursive: true, force: true });
  mkdirSync(join(outDir, 'bodies'), { recursive: true });
  const write = (file, data) => writeFileSync(join(outDir, file), JSON.stringify(data));
  write('index.json', index);
  write('releases.json', releases);
  write('stats.json', stats);
  for (const [id, body] of Object.entries(bodies)) write(join('bodies', bodyFile(id)), body);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const result = buildIndex();
  writeIndex(join(ROOT, 'site', 'public'), result);
  const { plugins, skills, agents, releases } = result.stats;
  console.log(`indexed ${plugins} plugins, ${skills} skills, ${agents} agents, ${releases} releases`);
}
