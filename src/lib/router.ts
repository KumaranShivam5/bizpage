import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { view: 'directory' }
  | { view: 'microsite'; slug: string }
  | { view: 'admin' };

export function parseRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/admin') {
    return { view: 'admin' };
  }
  if (normalized.startsWith('/biz/')) {
    const slug = decodeURIComponent(normalized.slice('/biz/'.length)).trim();
    if (slug) {
      return { view: 'microsite', slug };
    }
  }
  return { view: 'directory' };
}

export function navigateTo(path: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname === path) return;
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function useAppRoute(): { route: AppRoute; navigate: (path: string) => void } {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : { view: 'directory' }
  );

  useEffect(() => {
    const handlePop = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = useCallback((path: string) => {
    navigateTo(path);
  }, []);

  return { route, navigate };
}
