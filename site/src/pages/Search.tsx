import { useMemo } from 'react';
import { HitCard } from '../components/ui';
import { en } from '../i18n/en';
import { replaceHash, searchHref } from '../lib/router';
import { createSearch } from '../lib/search';
import type { Catalog } from '../lib/types';

type Filters = { query: string; kind: string; plugin: string };

export function Search({ catalog, filters }: { catalog: Catalog; filters: Filters }) {
  const search = useMemo(() => createSearch(catalog), [catalog]);
  const hits = search(filters.query, filters);
  const set = (change: Partial<Filters>) => replaceHash(searchHref({ ...filters, ...change }));
  const kinds = [
    ['', en.search.all],
    ['plugin', en.kind.plugin],
    ['skill', en.kind.skill],
    ['agent', en.kind.agent],
  ] as const;

  return (
    <>
      <h1 className="visually-hidden">{en.search.title}</h1>
      <div className="filters">
        <div role="group" aria-label={en.search.filterKind} className="segments">
          {kinds.map(([kind, label]) => (
            <button key={kind} type="button" aria-pressed={filters.kind === kind} onClick={() => set({ kind })}>
              {label}
            </button>
          ))}
        </div>
        <select aria-label={en.search.filterPlugin} value={filters.plugin} onChange={(event) => set({ plugin: event.target.value })}>
          <option value="">{en.search.anyPlugin}</option>
          {catalog.plugins.map(({ name }) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <p role="status" className="muted">
          {en.search.results(hits.length)}
        </p>
      </div>
      {hits.length > 0 ? (
        <ul className="cards">
          {hits.map((hit) => (
            <HitCard key={hit.id} hit={hit} />
          ))}
        </ul>
      ) : (
        <div className="message">
          <h2>{filters.query ? en.search.none(filters.query) : en.search.noneFiltered}</h2>
          <p>{en.search.noneHint}</p>
          <a className="button" href="#/search">
            {en.search.clear}
          </a>
        </div>
      )}
    </>
  );
}
