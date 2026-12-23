export type Kind = 'plugin' | 'skill' | 'agent';

export type Plugin = {
  name: string;
  version: string;
  description: string;
  keywords: string[];
  category: string | null;
  owner: { name: string; url?: string };
  license: string | null;
  claudeCode: string | null;
  dependencies: { name: string; version: string }[];
  dependents: string[];
  artifacts: string[];
  releasedAt: string | null;
  path: string;
  text: string;
};

export type Artifact = {
  id: string;
  kind: 'skill' | 'agent';
  name: string;
  plugin: string;
  description: string;
  tools: string[];
  model: string | null;
  manualOnly: boolean;
  uses: string[];
  usedBy: string[];
  path: string;
  text: string;
};

export type Release = { plugin: string; version: string; date: string | null; notes: string };
export type Stats = { plugins: number; skills: number; agents: number; releases: number };
export type Body = { path: string; markdown: string };

export type Catalog = {
  marketplace: { name: string; repository: string | null };
  plugins: Plugin[];
  artifacts: Artifact[];
  releases: Release[];
  stats: Stats;
};
