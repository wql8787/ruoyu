import { useCallback, useEffect, useState } from 'react';
import type { PortalMode } from '../components/ModeTogglePill';

export type RoutePage = 'home' | 'lab' | 'gallery' | 'cv';

export interface ParsedRoute {
  page: RoutePage;
  params: URLSearchParams;
}

function parseHashRoute(): ParsedRoute {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '/') {
    return { page: 'home', params: new URLSearchParams() };
  }

  const [pathPart, queryPart = ''] = raw.split('?');
  const normalized = pathPart.replace(/^\/+/, '').toLowerCase();
  const params = new URLSearchParams(queryPart);

  if (normalized === 'lab' || normalized.startsWith('lab/')) {
    return { page: 'lab', params };
  }
  if (normalized === 'gallery' || normalized.startsWith('gallery/')) {
    return { page: 'gallery', params };
  }
  if (normalized === 'cv' || normalized.startsWith('cv/')) {
    return { page: 'cv', params };
  }

  return { page: 'home', params };
}

export function getInitialPortalMode(): PortalMode {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('mode') === 'fantasy') return 'fantasy';
    const hashQuery = window.location.hash.split('?')[1] ?? '';
    const hashParams = new URLSearchParams(hashQuery);
    if (hashParams.get('mode') === 'fantasy') return 'fantasy';
  } catch {
    // Ignore URL errors
  }
  return 'reality';
}

export function useHashRoute() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHashRoute());

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((hashHref: string) => {
    if (!hashHref || hashHref === '#/' || hashHref === '/') {
      if (window.location.hash) {
        window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`);
        setRoute({ page: 'home', params: new URLSearchParams() });
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    const normalized = hashHref.startsWith('#') ? hashHref : `#${hashHref}`;
    if (window.location.hash === normalized) {
      setRoute(parseHashRoute());
      return;
    }
    window.location.hash = normalized;
  }, []);

  return { route, navigate };
}
