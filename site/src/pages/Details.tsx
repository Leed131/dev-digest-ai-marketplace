import type { ReactNode } from 'react';
import { BodyMarkdown, Command, KindTag, Markdown, Message } from '../components/ui';
import { en } from '../i18n/en';
import { installCommand } from '../lib/data';
import { artifactHref, pluginHref } from '../lib/router';
import type { Artifact, Catalog } from '../lib/types';

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);

const Links = ({ items }: { items: { href: string; label: string; note?: string }[] }) => (
  <ul className="links">
    {items.map(({ href, label, note }) => (
      <li key={href}>
        <a href={href}>{label}</a> {note && <span className="version">{note}</span>}
      </li>
    ))}
  </ul>
);

const Missing = ({ title }: { title: string }) => (
  <Message title={title} text={en.errors.notFoundText}>
    <a className="button" href="#/search">
      {en.errors.goSearch}
    </a>
  </Message>
);

const sourceUrl = (catalog: Catalog, path: string) => `${catalog.marketplace.repository}/blob/main/${path}`;

export function PluginPage({ catalog, name }: { catalog: Catalog; name: string }) {
  const plugin = catalog.plugins.find((entry) => entry.name === name);
  if (!plugin) return <Missing title={en.errors.pluginTitle(name)} />;
  const contents = catalog.artifacts.filter((artifact) => artifact.plugin === name);
  const releases = catalog.releases.filter((release) => release.plugin === name);
  const { repository } = catalog.marketplace;

  return (
    <article className="detail">
      <header>
        <KindTag kind="plugin" />
        <h1>{plugin.name}</h1>
        <p className="lead">{plugin.description}</p>
        <Command text={installCommand(name, catalog.marketplace.name)} label={en.copy.install} primary />
      </header>
      <aside>
        <dl>
          <Fact label={en.plugin.version}>{plugin.version}</Fact>
          {plugin.releasedAt && <Fact label={en.plugin.released}>{plugin.releasedAt}</Fact>}
          <Fact label={en.plugin.owner}>
            {plugin.owner.url ? <a href={plugin.owner.url}>{plugin.owner.name}</a> : plugin.owner.name}
          </Fact>
          {plugin.claudeCode && <Fact label={en.plugin.claudeCode}>{plugin.claudeCode}</Fact>}
          {plugin.license && <Fact label={en.plugin.license}>{plugin.license}</Fact>}
          <Fact label={en.plugin.dependencies}>
            {plugin.dependencies.length ? (
              <Links items={plugin.dependencies.map((d) => ({ href: pluginHref(d.name), label: d.name, note: d.version }))} />
            ) : (
              en.plugin.noDependencies
            )}
          </Fact>
          {plugin.dependents.length > 0 && (
            <Fact label={en.plugin.dependents}>
              <Links items={plugin.dependents.map((other) => ({ href: pluginHref(other), label: other }))} />
            </Fact>
          )}
        </dl>
        <a href={sourceUrl(catalog, `${plugin.path}/README.md`)}>{en.plugin.source}</a>
      </aside>
      <div className="detail-main">
        <section>
          <h2>{en.plugin.contents}</h2>
          <ul className="contents">
            {contents.map((artifact) => (
              <li key={artifact.id}>
                <a href={artifactHref(artifact.id)}>{artifact.name}</a>
                <KindTag kind={artifact.kind} />
                <p>{artifact.description}</p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>{en.plugin.readme}</h2>
          <BodyMarkdown id={name} repository={repository} />
        </section>
        <section>
          <h2>{en.plugin.releases}</h2>
          {releases.map((release) => (
            <div key={release.version} className="release">
              <h3>
                {release.version} <span className="muted">{release.date ?? en.whatsNew.undated}</span>
              </h3>
              <Markdown text={release.notes} path={`${plugin.path}/CHANGELOG.md`} repository={repository} />
            </div>
          ))}
        </section>
      </div>
    </article>
  );
}

function howToCall(artifact: Artifact) {
  if (artifact.kind === 'agent') return { hint: en.artifact.callAgent, command: en.artifact.agentPrompt(artifact.id) };
  return { hint: artifact.manualOnly ? en.artifact.callManual : en.artifact.callSkill, command: `/${artifact.id}` };
}

export function ArtifactPage({ catalog, id }: { catalog: Catalog; id: string }) {
  const artifact = catalog.artifacts.find((entry) => entry.id === id);
  if (!artifact) return <Missing title={en.errors.artifactTitle(id)} />;
  const { hint, command } = howToCall(artifact);
  const related = (ids: string[]) => ids.map((other) => ({ href: artifactHref(other), label: other }));

  return (
    <article className="detail">
      <header>
        <KindTag kind={artifact.kind} />
        <h1>{artifact.name}</h1>
        <p className="lead">{artifact.description}</p>
        <h2 className="label">{en.artifact.call}</h2>
        <p className="muted">{hint}</p>
        <Command text={command} />
        <Command text={installCommand(artifact.plugin, catalog.marketplace.name)} label={en.copy.install} primary />
      </header>
      <aside>
        <dl>
          <Fact label={en.artifact.from}>
            <a href={pluginHref(artifact.plugin)}>{artifact.plugin}</a>
          </Fact>
          {artifact.kind === 'agent' && (
            <Fact label={en.artifact.tools}>{artifact.tools.join(', ') || en.artifact.allTools}</Fact>
          )}
          {artifact.model && <Fact label={en.artifact.model}>{artifact.model}</Fact>}
          {artifact.uses.length > 0 && (
            <Fact label={en.artifact.uses}>
              <Links items={related(artifact.uses)} />
            </Fact>
          )}
          {artifact.usedBy.length > 0 && (
            <Fact label={en.artifact.usedBy}>
              <Links items={related(artifact.usedBy)} />
            </Fact>
          )}
        </dl>
        <a href={sourceUrl(catalog, artifact.path)}>{en.artifact.source}</a>
      </aside>
      <div className="detail-main">
        <BodyMarkdown id={id} repository={catalog.marketplace.repository} />
      </div>
    </article>
  );
}
