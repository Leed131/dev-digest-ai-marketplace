import type { Plugin } from './types';

export type GraphNode = { name: string; x: number; y: number };
export type GraphEdge = { from: string; to: string };

export const NODE = { width: 172, height: 46, gapX: 28, gapY: 54 };

/** Rows by distance from the plugins that nothing depends on; a dependency is always below its consumers. */
export function layoutGraph(plugins: Plugin[]) {
  const byName = new Map(plugins.map((plugin) => [plugin.name, plugin]));
  const depth = (name: string): number =>
    Math.max(-1, ...(byName.get(name)?.dependents ?? []).map(depth)) + 1;
  const rows: string[][] = [];
  for (const { name } of plugins) (rows[depth(name)] ??= []).push(name);

  const widest = Math.max(1, ...rows.map((row) => row.length));
  const width = widest * (NODE.width + NODE.gapX) - NODE.gapX;
  const nodes: GraphNode[] = rows.flatMap((row, level) => {
    const rowWidth = row.length * (NODE.width + NODE.gapX) - NODE.gapX;
    return row.map((name, column) => ({
      name,
      x: (width - rowWidth) / 2 + column * (NODE.width + NODE.gapX),
      y: level * (NODE.height + NODE.gapY),
    }));
  });
  const edges: GraphEdge[] = plugins.flatMap((plugin) =>
    plugin.dependencies.filter(({ name }) => byName.has(name)).map(({ name }) => ({ from: plugin.name, to: name })),
  );
  return { nodes, edges, width, height: rows.length * (NODE.height + NODE.gapY) - NODE.gapY };
}
