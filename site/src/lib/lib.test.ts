import { describe, expect, it } from 'vitest';
import { layoutGraph } from './graph';
import { renderMarkdown, resolveLink } from './markdown';
import { artifactHref, parseRoute, searchHref } from './router';
import { createSearch } from './search';
import type { Artifact, Plugin } from './types';

const plugin = (name: string, dependencies: string[] = [], dependents: string[] = []): Plugin => ({
  name, version: '1.0.0', description: `About ${name}`, keywords: [], category: null, owner: { name: 'o' }, license: null,
  claudeCode: null, dependencies: dependencies.map((d) => ({ name: d, version: '^1.0.0' })), dependents, artifacts: [],
  releasedAt: null, path: `plugins/${name}`, text: '',
});
const artifact = (id: string, description: string, text = ''): Artifact => ({
  id, kind: 'skill', name: id.split(':')[1]!, plugin: id.split(':')[0]!, description, tools: [], model: null,
  manualOnly: false, uses: [], usedBy: [], path: '', text,
});
const source = { path: 'plugins/a/README.md', repository: 'https://github.com/o/r' };

describe('router', () => {
  it('keeps the query and the filters in the address', () => {
    const filters = { query: 'c# & more', kind: 'skill', plugin: 'a' };
    expect(parseRoute(searchHref(filters))).toEqual({ page: 'search', ...filters });
  });
  it('round-trips artifact ids', () => {
    expect(parseRoute(artifactHref('a:zod'))).toEqual({ page: 'artifact', id: 'a:zod' });
  });
  it('survives unknown and broken addresses', () => {
    expect(parseRoute('')).toEqual({ page: 'home' });
    expect(parseRoute('#/nope')).toEqual({ page: 'not-found' });
    expect(parseRoute('#/plugin/%E0%A4%A')).toEqual({ page: 'plugin', name: '%E0%A4%A' });
  });
});

describe('search', () => {
  const search = createSearch({
    plugins: [plugin('paved')],
    artifacts: [artifact('paved:zod', 'Validation'), artifact('paved:forms', 'Forms', 'validated with zod')],
  });
  it('ranks a name above a mention in the text', () => {
    expect(search('zod').map((hit) => hit.name)).toEqual(['zod', 'forms']);
  });
  it('accepts prefixes and one typo', () => {
    expect(search('valid')[0]?.name).toBe('zod');
    expect(search('validaton')[0]?.name).toBe('zod');
  });
  it('finds something for a sentence', () => {
    expect(search('I need a skill for zod')[0]?.name).toBe('zod');
  });
  it('filters, also without a query', () => {
    expect(search('', { kind: 'plugin' }).map((hit) => hit.name)).toEqual(['paved']);
    expect(search('zod', { plugin: 'other' })).toEqual([]);
  });
});

describe('markdown', () => {
  it('removes scripts, handlers and script links', () => {
    const html = renderMarkdown('<img src=x onerror=alert(1)><script>alert(1)</script>\n\n[a](javascript:alert(1))', source);
    expect(html).not.toMatch(/onerror|<script|javascript:/i);
  });
  it('sends relative links to the catalog or to GitHub', () => {
    expect(resolveLink('../b/README.md', source)).toBe('#/plugin/b');
    expect(resolveLink('CHANGELOG.md', source)).toBe('https://github.com/o/r/blob/main/plugins/a/CHANGELOG.md');
    expect(resolveLink('#use', source)).toBe('https://github.com/o/r/blob/main/plugins/a/README.md#use');
    expect(resolveLink('https://x.dev', source)).toBe('https://x.dev');
  });
});

describe('graph', () => {
  it('puts a dependency below everything that uses it', () => {
    const { nodes, edges } = layoutGraph([plugin('top', ['mid', 'base']), plugin('mid', ['base'], ['top']), plugin('base', [], ['top', 'mid'])]);
    const y = (name: string) => nodes.find((node) => node.name === name)!.y;
    expect(edges).toHaveLength(3);
    expect(y('top')).toBeLessThan(y('mid'));
    expect(y('mid')).toBeLessThan(y('base'));
  });
});
