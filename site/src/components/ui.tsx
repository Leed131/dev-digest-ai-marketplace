import { useEffect, useMemo, useRef, useState } from 'react';
import { en } from '../i18n/en';
import { loadBody } from '../lib/data';
import { renderMarkdown } from '../lib/markdown';
import { artifactHref, pluginHref } from '../lib/router';
import type { Hit } from '../lib/search';
import type { Kind } from '../lib/types';

export function CopyButton({ text, label = en.copy.command, primary = false }: { text: string; label?: string; primary?: boolean }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('done');
    } catch {
      setState('failed');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2500);
  }

  return (
    <span className="copy">
      <button type="button" className={primary ? 'button primary' : 'button'} onClick={copy}>
        {state === 'done' ? en.copy.done : label}
      </button>
      <span role="status" className={state === 'failed' ? 'copy-failed' : 'visually-hidden'}>
        {state === 'done' && en.copy.done}
        {state === 'failed' && en.copy.failed}
      </span>
    </span>
  );
}

export function Command({ text, label, primary }: { text: string; label?: string; primary?: boolean }) {
  return (
    <div className="command">
      <code>{text}</code>
      <CopyButton text={text} label={label} primary={primary} />
    </div>
  );
}

export const KindTag = ({ kind }: { kind: Kind }) => <span className={`kind kind-${kind}`}>{en.kind[kind]}</span>;

export function HitCard({ hit }: { hit: Hit }) {
  return (
    <li className="card">
      <div className="card-head">
        <h3>
          <a href={hit.kind === 'plugin' ? pluginHref(hit.name) : artifactHref(hit.id)}>{hit.name}</a>
        </h3>
        <KindTag kind={hit.kind} />
      </div>
      <p>{hit.description}</p>
      {hit.kind !== 'plugin' && <p className="card-foot">{hit.plugin}</p>}
    </li>
  );
}

export function Markdown({ text, path, repository }: { text: string; path: string; repository: string | null }) {
  const html = useMemo(() => renderMarkdown(text, { path, repository }), [text, path, repository]);
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function BodyMarkdown({ id, repository }: { id: string; repository: string | null }) {
  const [state, setState] = useState<{ path: string; markdown: string } | 'loading' | 'failed'>('loading');
  useEffect(() => {
    let active = true;
    setState('loading');
    loadBody(id).then(
      (body) => active && setState(body),
      () => active && setState('failed'),
    );
    return () => {
      active = false;
    };
  }, [id]);
  if (state === 'loading') return <p className="muted">{en.errors.loading}</p>;
  if (state === 'failed') return <p role="alert">{en.errors.bodyFailed}</p>;
  return <Markdown text={state.markdown} path={state.path} repository={repository} />;
}

export function Message({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="message">
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </div>
  );
}
