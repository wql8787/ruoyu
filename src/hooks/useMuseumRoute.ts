import { useCallback, useEffect, useState } from 'react';

export type MuseumRoutePage = 'hall' | 'pulse' | 'gallery' | 'chimes' | 'rain' | 'notes';

export interface MuseumRoute {
  page: MuseumRoutePage;
  modal: 'about' | 'letter' | null;
}

function parseHash(rawHash: string): MuseumRoute {
  const cleaned = rawHash.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  switch (cleaned) {
    case 'pulse':
      return { page: 'pulse', modal: null };
    case 'gallery':
      return { page: 'gallery', modal: null };
    case 'chimes':
      return { page: 'chimes', modal: null };
    case 'rain':
      return { page: 'rain', modal: null };
    case 'notes':
      return { page: 'notes', modal: null };
    case 'about':
      return { page: 'hall', modal: 'about' };
    case 'letter':
      return { page: 'hall', modal: 'letter' };
    default:
      return { page: 'hall', modal: null };
  }
}

export function useMuseumRoute() {
  const [route, setRoute] = useState<MuseumRoute>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute((prev) => {
        const next = parseHash(window.location.hash);
        if (prev.page !== next.page) {
          window.scrollTo(0, 0);
        }
        return next;
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((target: string) => {
    const nextHash = target.startsWith('#') ? target : `#/${target.replace(/^\/+/, '')}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(parseHash(nextHash));
    }
  }, []);

  return { route, navigate };
}
