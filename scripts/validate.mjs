#!/usr/bin/env node
// Repository policy checks that `claude plugin validate` does not cover.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  ROOT, SEMVER, dependenciesOf, loadMarketplace, parseChangelog, releaseOrder, satisfies, toList, walk,
} from './lib/repo.mjs';

const REQUIRED_MANIFEST_FIELDS = ['name', 'version', 'description', 'author', 'license', 'repository', 'keywords'];
const REQUIRED_FILES = ['README.md', 'CHANGELOG.md', 'COMPATIBILITY.md'];
const MAX_DESCRIPTION = 1024;

const FORBIDDEN = [
  { rule: 'product-reference', pattern: /@devdigest\b|\bdev-?digest\b(?!-ai-marketplace)|\breviewer-core\b/i },
  { rule: 'absolute-path', pattern: /(?:^|[\s"'`(=])(?:\/Users\/|\/home\/|[A-Z]:\\)\w/ },
  { rule: 'secret', pattern: /\b(?:sk-(?:ant-|or-|proj-)?[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|AKIA[0-9A-Z]{16})\b|-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];
const NON_ENGLISH = /\p{Script=Cyrillic}/u;
const TEXT_FILE = /\.(?:md|json|ya?ml|mjs|js|ts|tsx|css|html|py|sh|txt)$|^(?:CODEOWNERS|LICENSE|\.gitignore)$/;
// Attribution has to name the product the components were extracted from.
const PRODUCT_NAME_ALLOWED = /(?:^|\/)(?:THIRD_PARTY\.md|LICENSE)$/;

export function checkText(file, text) {
  const problems = [];
  text.split('\n').forEach((line, index) => {
    const at = `${file}:${index + 1}`;
    if (NON_ENGLISH.test(line)) problems.push(`${at} [english-only] ${line.trim().slice(0, 80)}`);
    if (!file.startsWith('plugins/')) {
      if (FORBIDDEN[2].pattern.test(line)) problems.push(`${at} [secret] looks like a credential`);
      return;
    }
    for (const { rule, pattern } of FORBIDDEN) {
      if (rule === 'product-reference' && PRODUCT_NAME_ALLOWED.test(file)) continue;
      if (pattern.test(line)) problems.push(`${at} [${rule}] ${rule === 'secret' ? 'looks like a credential' : line.trim().slice(0, 100)}`);
    }
  });
  return problems;
}

/** Relative Markdown links outside code fences must resolve. */
export function checkLinks(root, file, text) {
  const prose = text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '');
  return [...prose.matchAll(/\]\((?!https?:|mailto:|#)([^)\s#]+)[^)]*\)/g)]
    .filter(([, target]) => !target.includes('${') && !existsSync(join(root, dirname(file), decodeURI(target))))
    .map(([, target]) => `${file} [broken-link] ${target}`);
}

function checkManifest(plugin) {
  const { entry, manifest } = plugin;
  const problems = [];
  const report = (message) => problems.push(`plugins/${entry.name} [manifest] ${message}`);
  if (!manifest) return [`plugins/${entry.name} [manifest] missing .claude-plugin/plugin.json`];
  for (const field of REQUIRED_MANIFEST_FIELDS) if (!manifest[field]) report(`missing "${field}"`);
  if (manifest.name !== entry.name) report(`name "${manifest.name}" differs from the marketplace entry`);
  if (entry.source !== `./plugins/${entry.name}`) report(`source must be ./plugins/${entry.name}`);
  if ('version' in entry) report('version belongs in plugin.json only, not in the marketplace entry');
  if (!SEMVER.test(manifest.version ?? '')) report(`version "${manifest.version}" is not MAJOR.MINOR.PATCH`);
  for (const file of REQUIRED_FILES) if (!plugin.files.includes(file)) report(`missing ${file}`);
  const latest = parseChangelog(plugin.changelog)[0]?.version;
  if (latest !== manifest.version) report(`CHANGELOG.md starts at ${latest}, plugin.json is ${manifest.version}`);
  return problems;
}

function checkDependencies(plugin, byName) {
  return dependenciesOf(plugin).flatMap(({ name, version }) => {
    const target = byName.get(name);
    const at = `plugins/${plugin.entry.name} [dependency]`;
    if (!target) return [`${at} ${name} is not in this marketplace`];
    return satisfies(target.manifest?.version ?? '', version)
      ? []
      : [`${at} ${name}@${target.manifest?.version} is outside ${version}`];
  });
}

/** Every `plugin:component` mentioned must exist in the plugin or a declared dependency. */
function checkReferences(plugin, byName) {
  const own = plugin.entry.name;
  const declared = new Set([own, ...dependenciesOf(plugin).map((dependency) => dependency.name)]);
  const pattern = new RegExp(`\\b(${[...byName.keys()].join('|')}):([a-z][a-z0-9-]*)`, 'g');
  return plugin.files
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) => {
      const text = readFileSync(join(plugin.dir, file), 'utf8');
      return [...text.matchAll(pattern)].flatMap(([reference, target, component]) => {
        const at = `plugins/${own}/${file} [reference] ${reference}`;
        if (!byName.get(target).components.some((item) => item.name === component)) return [`${at} does not exist`];
        if (!declared.has(target)) return [`${at} needs "${target}" in dependencies`];
        return [];
      });
    });
}

function checkComponents(plugin) {
  return plugin.components.flatMap((component) => {
    const at = `plugins/${plugin.entry.name}/${component.file} [component]`;
    const problems = component.errors.map((error) => `${at} ${error}`);
    if (component.name !== component.directoryName) problems.push(`${at} name "${component.name}" differs from its path`);
    const { description } = component.data;
    if (!description) problems.push(`${at} missing description`);
    else if (description.length > MAX_DESCRIPTION) problems.push(`${at} description is over ${MAX_DESCRIPTION} characters`);
    if (component.kind === 'agent') {
      if (toList(component.data.tools).length === 0) problems.push(`${at} must list its tools explicitly`);
      for (const skill of toList(component.data.skills)) {
        if (!skill.includes(':')) problems.push(`${at} skill "${skill}" must be namespaced as plugin:skill`);
      }
    }
    return problems;
  });
}

/** A plugin whose dependencies are not loaded is disabled, and then a negative eval passes for nothing. */
function checkEvals(plugin, byName) {
  const needed = new Set();
  const collect = (name) => {
    if (needed.has(name) || !byName.has(name)) return;
    needed.add(name);
    dependenciesOf(byName.get(name)).forEach((dependency) => collect(dependency.name));
  };
  dependenciesOf(plugin).forEach((dependency) => collect(dependency.name));
  const expected = ['../..', ...[...needed].map((name) => `../../../${name}`)];
  return plugin.files
    .filter((file) => /^evals\/[^/]+\/prompt\.md$/.test(file))
    .flatMap((file) => {
      const path = file.replace('prompt.md', 'case.yaml');
      const text = plugin.files.includes(path) ? readFileSync(join(plugin.dir, path), 'utf8') : '';
      const listed = [...(/^plugins:\s*\[(.*)\]\s*$/m.exec(text)?.[1] ?? '').matchAll(/"([^"]+)"/g)].map((match) => match[1]);
      return expected
        .filter((folder) => !listed.includes(folder))
        .map((folder) => `plugins/${plugin.entry.name}/${path} [eval] must list "${folder}" in plugins`);
    });
}

export function validate(root = ROOT) {
  const { plugins } = loadMarketplace(root);
  const byName = new Map(plugins.map((plugin) => [plugin.entry.name, plugin]));
  const problems = plugins.flatMap((plugin) => [
    ...checkManifest(plugin),
    ...checkDependencies(plugin, byName),
    ...checkComponents(plugin),
    ...checkReferences(plugin, byName),
    ...checkEvals(plugin, byName),
  ]);
  try {
    releaseOrder(plugins);
  } catch (error) {
    problems.push(`[dependency] ${error.message}`);
  }
  for (const file of walk(root)) {
    if (/^site\/(?:dist|public)\//.test(file) || file.endsWith('package-lock.json')) continue;
    if (!TEXT_FILE.test(file.split('/').pop())) continue;
    const text = readFileSync(join(root, file), 'utf8');
    problems.push(...checkText(file, text));
    if (file.endsWith('.md')) problems.push(...checkLinks(root, file, text));
  }
  return { problems, plugins };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { problems, plugins } = validate();
  for (const problem of problems) console.error(problem);
  const components = plugins.reduce((sum, plugin) => sum + plugin.components.length, 0);
  console.log(`${plugins.length} plugins, ${components} components, ${problems.length} problems (${relative(process.cwd(), ROOT) || '.'})`);
  process.exit(problems.length ? 1 : 0);
}
