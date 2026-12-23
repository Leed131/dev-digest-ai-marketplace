import DOMPurify from 'dompurify';
import { Marked } from 'marked';
import { en } from '../i18n/en';
import { pluginHref } from './router';

type Source = { path: string; repository: string | null };

/** Links in the repository are relative to their file. On the site they lead to a catalog page or to GitHub. */
export function resolveLink(href: string, { path, repository }: Source): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return href;
  const file = `${repository ?? ''}/blob/main/${path}`;
  if (href.startsWith('#')) return file + href;
  const url = new URL(href, `https://repository.invalid/${path}`);
  const readme = /^\/plugins\/([^/]+)\/(?:README\.md)?$/.exec(url.pathname);
  if (readme?.[1]) return pluginHref(readme[1]);
  return `${repository ?? ''}/blob/main${url.pathname}${url.hash}`;
}

/** The result is safe to insert: repository Markdown is untrusted and always goes through DOMPurify. */
export function renderMarkdown(markdown: string, source: Source): string {
  const marked = new Marked({ gfm: true });
  marked.use({
    walkTokens(token) {
      if (token.type === 'link') token.href = resolveLink(token.href, source);
    },
    renderer: {
      code({ lang }) {
        if (lang !== 'mermaid' || !source.path.endsWith('README.md')) return false;
        const href = `${source.repository ?? ''}/blob/main/${source.path}`;
        return `<p><a href="${href}">${en.markdown.diagram}</a></p>`;
      },
      table(token) {
        const cell = (tag: string, tokens: typeof token.header) =>
          tokens.map((item) => `<${tag}>${this.parser.parseInline(item.tokens)}</${tag}>`).join('');
        const rows = token.rows.map((row) => `<tr>${cell('td', row)}</tr>`).join('');
        return `<div class="table-scroll" tabindex="0"><table><thead><tr>${cell('th', token.header)}</tr></thead><tbody>${rows}</tbody></table></div>`;
      },
    },
  });
  // The page already shows the title.
  const withoutTitle = markdown.replace(/^\s*# .*\n/, '');
  return DOMPurify.sanitize(marked.parse(withoutTitle, { async: false }), {
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe'],
    FORBID_ATTR: ['style', 'id', 'name'],
  });
}
