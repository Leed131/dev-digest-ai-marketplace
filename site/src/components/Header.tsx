import { useEffect, useRef, useState } from 'react';
import { en } from '../i18n/en';
import { replaceHash, searchHref, type Route } from '../lib/router';

function ThemeToggle() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be blocked; the choice then lasts until the page is closed.
    }
    setTheme(next);
  }
  const label = theme === 'dark' ? en.theme.toLight : en.theme.toDark;
  return (
    <button type="button" className="icon-button" onClick={toggle} aria-label={label} title={label}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
        <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M10 3a7 7 0 0 1 0 14Z" fill="currentColor" />
      </svg>
    </button>
  );
}

export function Header({ route }: { route: Route }) {
  const input = useRef<HTMLInputElement>(null);
  const query = route.page === 'search' ? route.query : '';

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (event.key !== '/' || event.metaKey || event.ctrlKey || target.closest('input, textarea, select')) return;
      event.preventDefault();
      input.current?.focus();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function onChange(value: string) {
    const filters = route.page === 'search' ? route : { kind: '', plugin: '' };
    const href = searchHref({ kind: filters.kind, plugin: filters.plugin, query: value });
    // The first character opens the search page; the next ones only refine it.
    if (route.page === 'search') replaceHash(href);
    else window.location.hash = href;
  }

  const link = (href: string, label: string, current: boolean) => (
    <a href={href} aria-current={current ? 'page' : undefined}>
      {label}
    </a>
  );

  return (
    <header className="header">
      <div className="header-inner">
        <a href="#/" className="brand">
          {en.siteName}
        </a>
        <form role="search" className="search" onSubmit={(event) => event.preventDefault()}>
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(event) => onChange(event.target.value)}
            aria-label={en.search.label}
            placeholder={en.search.placeholder}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd aria-hidden="true">/</kbd>
        </form>
        <nav aria-label={en.nav.label}>
          {link('#/', en.nav.plugins, route.page === 'home')}
          {link('#/whats-new', en.nav.whatsNew, route.page === 'whats-new')}
          {link('#/getting-started', en.nav.gettingStarted, route.page === 'getting-started')}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
