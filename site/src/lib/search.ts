import MiniSearch from 'minisearch';
import type { Catalog, Kind } from './types';

export type Hit = { id: string; kind: Kind; name: string; plugin: string; description: string };

/** Words that say nothing about what is wanted: "I need a skill for reviews". */
const FILLER = new Set('a an and any for from get have help i in is it me my need of on or plugin skill agent some something that the to tool want which with'.split(' '));

function contentWords(query: string) {
  const words = query.trim().split(/\s+/);
  const useful = words.filter((word) => !FILLER.has(word.toLowerCase()));
  return (useful.length ? useful : words).join(' ');
}

type Entry = Hit & { words: string; keywords: string; text: string };

export function createSearch({ plugins, artifacts }: Pick<Catalog, 'plugins' | 'artifacts'>) {
  const entries: Entry[] = [
    ...plugins.map((plugin) => ({
      id: plugin.name,
      kind: 'plugin' as const,
      name: plugin.name,
      plugin: plugin.name,
      description: plugin.description,
      words: plugin.name,
      keywords: plugin.keywords.join(' '),
      text: plugin.text,
    })),
    ...artifacts.map((artifact) => ({ ...artifact, words: artifact.name, keywords: '' })),
  ];
  const engine = new MiniSearch<Entry>({
    fields: ['words', 'keywords', 'description', 'text'],
    searchOptions: {
      boost: { words: 6, keywords: 3, description: 3 },
      prefix: (term) => term.length > 1,
      fuzzy: (term) => (term.length > 4 ? 1 : false),
    },
  });
  engine.addAll(entries);
  const byId = new Map(entries.map((entry) => [entry.id, entry]));

  return (query: string, filters: { kind?: string; plugin?: string } = {}): Hit[] => {
    const text = contentWords(query);
    const all = { combineWith: 'AND' } as const;
    let ids = entries.map((entry) => entry.id);
    if (text) {
      // Every word first. A sentence rarely matches completely, so fall back to any word.
      const strict = engine.search(text, all);
      ids = (strict.length ? strict : engine.search(text)).map((result) => String(result.id));
    }
    return ids
      .flatMap((id) => byId.get(id) ?? [])
      .filter((hit) => !filters.kind || hit.kind === filters.kind)
      .filter((hit) => !filters.plugin || hit.plugin === filters.plugin);
  };
}
