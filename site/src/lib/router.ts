import { useSyncExternalStore } from 'react';

export type Route =
  | { page: 'home' }
  | { page: 'search'; query: string; kind: string; plugin: string }
  | { page: 'plugin'; name: string }
  | { page: 'artifact'; id: string }
  | { page: 'whats-new' }
  | { page: 'getting-started' }
  | { page: 'not-found' };

function decode(text: string) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

export function parseRoute(hash: string): Route {
  const [path = '', search = ''] = hash.replace(/^#\/?/, '').split('?', 2);
  const [page, ...rest] = path.split('/');
  const value = decode(rest.join('/'));
  const params = new URLSearchParams(search);
  if (!page) return { page: 'home' };
  if (page === 'search') {
    return {
      page,
      query: params.get('q') ?? '',
      kind: params.get('kind') ?? '',
      plugin: params.get('plugin') ?? '',
    };
  }
  if (page === 'plugin' && value) return { page, name: value };
  if (page === 'artifact' && value) return { page, id: value };
  if ((page === 'whats-new' || page === 'getting-started') && !value) return { page };
  return { page: 'not-found' };
}

export function searchHref(filters: { query?: string; kind?: string; plugin?: string }) {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  if (filters.kind) params.set('kind', filters.kind);
  if (filters.plugin) params.set('plugin', filters.plugin);
  const search = params.toString();
  return search ? `#/search?${search}` : '#/search';
}

export const pluginHref = (name: string) => `#/plugin/${encodeURIComponent(name)}`;
export const artifactHref = (id: string) => `#/artifact/${id.split(':').map(encodeURIComponent).join(':')}`;

/** Replaces the entry, so that typing does not fill the browser history. */
export function replaceHash(hash: string) {
  history.replaceState(null, '', hash);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);
