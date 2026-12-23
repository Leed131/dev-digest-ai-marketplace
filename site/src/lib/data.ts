import type { Body, Catalog } from './types';

async function load<T>(file: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}${file}`);
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return response.json() as Promise<T>;
}

export async function loadCatalog(): Promise<Catalog> {
  const [index, releases, stats] = await Promise.all([
    load<Pick<Catalog, 'marketplace' | 'plugins' | 'artifacts'>>('index.json'),
    load<Catalog['releases']>('releases.json'),
    load<Catalog['stats']>('stats.json'),
  ]);
  return { ...index, releases, stats };
}

export const loadBody = (id: string) => load<Body>(`bodies/${id.replace(':', '.')}.json`);

export const installCommand = (plugin: string, marketplace: string) => `/plugin install ${plugin}@${marketplace}`;
