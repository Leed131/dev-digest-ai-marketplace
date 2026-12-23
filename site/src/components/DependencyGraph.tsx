import { useId, useState } from 'react';
import { en } from '../i18n/en';
import { NODE, layoutGraph } from '../lib/graph';
import { pluginHref } from '../lib/router';
import type { Plugin } from '../lib/types';

export function DependencyGraph({ plugins }: { plugins: Plugin[] }) {
  const [active, setActive] = useState<string | null>(null);
  const arrow = useId();
  const { nodes, edges, width, height } = layoutGraph(plugins);
  const at = new Map(nodes.map((node) => [node.name, node]));
  const version = new Map(plugins.map((plugin) => [plugin.name, plugin.version]));
  const linked = (name: string) =>
    !active || name === active || edges.some((e) => (e.from === active && e.to === name) || (e.to === active && e.from === name));

  return (
    <svg className="graph" viewBox={`-2 -2 ${width + 4} ${height + 4}`} role="group" aria-label={en.home.graphTitle}>
      <defs>
        {['', '-on'].map((suffix) => (
          <marker key={suffix} id={arrow + suffix} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M0 0 8 4 0 8Z" className={`graph-arrow${suffix}`} />
          </marker>
        ))}
      </defs>
      {edges.map(({ from, to }) => {
        const a = at.get(from)!;
        const b = at.get(to)!;
        const x1 = a.x + NODE.width / 2;
        const x2 = b.x + NODE.width / 2;
        const y1 = a.y + NODE.height;
        const y2 = b.y - 3;
        const bend = NODE.gapY / 2;
        const on = active === from || active === to;
        return (
          <path
            key={`${from}>${to}`}
            d={`M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend} ${x2} ${y2}`}
            className={`graph-edge${on ? ' on' : ''}`}
            markerEnd={`url(#${arrow}${on ? '-on' : ''})`}
          />
        );
      })}
      {nodes.map(({ name, x, y }) => (
        <a
          key={name}
          href={pluginHref(name)}
          className={`graph-node${linked(name) ? '' : ' dim'}`}
          onMouseEnter={() => setActive(name)}
          onMouseLeave={() => setActive(null)}
          onFocus={() => setActive(name)}
          onBlur={() => setActive(null)}
        >
          <rect x={x} y={y} width={NODE.width} height={NODE.height} rx="6" />
          <text x={x + NODE.width / 2} y={y + 20} textAnchor="middle">
            {name}
          </text>
          <text x={x + NODE.width / 2} y={y + 36} textAnchor="middle" className="graph-version">
            {version.get(name)}
          </text>
        </a>
      ))}
    </svg>
  );
}
