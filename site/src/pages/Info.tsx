import { Command, Markdown } from '../components/ui';
import { en } from '../i18n/en';
import { pluginHref } from '../lib/router';
import type { Catalog } from '../lib/types';

export function WhatsNew({ catalog }: { catalog: Catalog }) {
  const { releases, marketplace } = catalog;
  return (
    <div className="narrow">
      <h1>{en.whatsNew.title}</h1>
      <p className="lead">{en.whatsNew.lead}</p>
      {releases.length === 0 && <p>{en.whatsNew.empty}</p>}
      <ol className="feed">
        {releases.map(({ plugin, version, date, notes }) => (
          <li key={`${plugin}@${version}`}>
            <time dateTime={date ?? undefined}>{date ?? en.whatsNew.undated}</time>
            <div>
              <h2>
                <a href={pluginHref(plugin)}>{plugin}</a> <span className="version">{version}</span>
              </h2>
              <Markdown text={notes} path={`plugins/${plugin}/CHANGELOG.md`} repository={marketplace.repository} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function GettingStarted() {
  return (
    <div className="narrow">
      <h1>{en.gettingStarted.title}</h1>
      <p className="lead">{en.gettingStarted.lead}</p>
      <ol className="steps">
        {en.gettingStarted.steps.map((step) => (
          <li key={step.title}>
            <h2>{step.title}</h2>
            <p>{step.text}</p>
            {step.commands.map((command) => (
              <Command key={command} text={command} />
            ))}
          </li>
        ))}
      </ol>
    </div>
  );
}
