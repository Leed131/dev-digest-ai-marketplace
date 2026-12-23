import { DependencyGraph } from '../components/DependencyGraph';
import { Command, CopyButton } from '../components/ui';
import { en } from '../i18n/en';
import { installCommand } from '../lib/data';
import { pluginHref } from '../lib/router';
import type { Catalog } from '../lib/types';

export function Home({ catalog }: { catalog: Catalog }) {
  const { plugins, artifacts, marketplace, stats } = catalog;
  const first = plugins[0];
  const count = (plugin: string, kind: string) =>
    artifacts.filter((artifact) => artifact.plugin === plugin && artifact.kind === kind).length;

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>{en.home.title}</h1>
          <p className="lead">{en.home.lead}</p>
          <h2 className="label">{en.home.addFirst}</h2>
          <Command text={en.gettingStarted.steps[0]!.commands[0]!} />
          {first && (
            <>
              <h2 className="label">{en.home.thenInstall}</h2>
              <Command text={installCommand(first.name, marketplace.name)} label={en.copy.install} primary />
            </>
          )}
        </div>
        {first && (
          <figure className="hero-graph">
            <DependencyGraph plugins={plugins} />
            <figcaption>{en.home.graphHint}</figcaption>
          </figure>
        )}
      </section>
      <section>
        <div className="section-head">
          <h2>{en.home.pluginsTitle}</h2>
          <p className="muted">{en.home.stats(stats.skills, stats.agents)}</p>
        </div>
        {!first && <p>{en.home.empty}</p>}
        <ul className="rows">
          {plugins.map((plugin) => (
            <li key={plugin.name}>
              <div>
                <h3>
                  <a href={pluginHref(plugin.name)}>{plugin.name}</a> <span className="version">{plugin.version}</span>
                </h3>
                <p>{plugin.description}</p>
                <p className="muted small">{en.home.contents(count(plugin.name, 'skill'), count(plugin.name, 'agent'))}</p>
              </div>
              <CopyButton text={installCommand(plugin.name, marketplace.name)} label={en.copy.install} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
