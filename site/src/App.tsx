import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { Message } from './components/ui';
import { en } from './i18n/en';
import { loadCatalog } from './lib/data';
import { parseRoute, useHash, type Route } from './lib/router';
import type { Catalog } from './lib/types';
import { ArtifactPage, PluginPage } from './pages/Details';
import { Home } from './pages/Home';
import { GettingStarted, WhatsNew } from './pages/Info';
import { Search } from './pages/Search';

function Page({ route, catalog }: { route: Route; catalog: Catalog }) {
  switch (route.page) {
    case 'home':
      return <Home catalog={catalog} />;
    case 'search':
      return <Search catalog={catalog} filters={route} />;
    case 'plugin':
      return <PluginPage catalog={catalog} name={route.name} />;
    case 'artifact':
      return <ArtifactPage catalog={catalog} id={route.id} />;
    case 'whats-new':
      return <WhatsNew catalog={catalog} />;
    case 'getting-started':
      return <GettingStarted />;
    case 'not-found':
      return <Message title={en.errors.notFoundTitle} text={en.errors.notFoundText} />;
  }
}

function pageTitle(route: Route) {
  const titles: Partial<Record<Route['page'], string>> = {
    search: en.search.title,
    'whats-new': en.whatsNew.title,
    'getting-started': en.gettingStarted.title,
    'not-found': en.errors.notFoundTitle,
  };
  const title = route.page === 'plugin' ? route.name : route.page === 'artifact' ? route.id : titles[route.page];
  return title ? `${title} · ${en.siteName}` : en.siteName;
}

export function App() {
  const route = parseRoute(useHash());
  const [catalog, setCatalog] = useState<Catalog | 'loading' | 'failed'>('loading');
  const main = useRef<HTMLElement>(null);
  const mounted = useRef(false);

  const load = useCallback(() => {
    setCatalog('loading');
    loadCatalog().then(setCatalog, () => setCatalog('failed'));
  }, []);
  useEffect(load, [load]);

  // A new page starts at the top. Typing in the search field stays on one page and keeps its focus.
  const pageKey = route.page === 'plugin' ? route.name : route.page === 'artifact' ? route.id : route.page;
  useEffect(() => {
    document.title = pageTitle(route);
    if (mounted.current) {
      window.scrollTo(0, 0);
      if (route.page !== 'search') main.current?.focus({ preventScroll: true });
    }
    mounted.current = true;
  }, [pageKey]);

  return (
    <>
      <button type="button" className="skip" onClick={() => main.current?.focus()}>
        {en.skipToContent}
      </button>
      <Header route={route} />
      <main ref={main} tabIndex={-1}>
        {catalog === 'loading' && <p className="muted">{en.errors.loading}</p>}
        {catalog === 'failed' && (
          <Message title={en.errors.loadTitle} text={en.errors.loadText}>
            <button type="button" className="button" onClick={load}>
              {en.errors.retry}
            </button>
          </Message>
        )}
        {typeof catalog === 'object' && <Page route={route} catalog={catalog} />}
      </main>
    </>
  );
}
