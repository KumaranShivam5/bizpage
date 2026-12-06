import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { view: 'directory' }
  | { view: 'microsite'; slug: string }
  | { view: 'admin' };

function shouldUseHashRouting(): boolean {
  if (import.meta.env?.VITE_HASH_ROUTING === 'true') {
    return true;
  }
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io')) {
    return true;
  }
  return false;
}

function stripBasePath(pathname: string): string {
  const base = (import.meta.env?.BASE_URL || '/').replace(/\/+$/, '');
  if (base && pathname.startsWith(base)) {
    return pathname.slice(base.length) || '/';
  }
  return pathname;
}

export function parseRoute(rawPath: string): AppRoute {
  const normalized = rawPath.replace(/\/+$/, '') || '/';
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

function getCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') return { view: 'directory' };
  if (shouldUseHashRouting()) {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash) {
      return parseRoute(hash.startsWith('/') ? hash : `/${hash}`);
    }
  }
  return parseRoute(stripBasePath(window.location.pathname));
}

export function navigateTo(path: string): void {
  if (typeof window === 'undefined') return;
  const cleanTarget = path.startsWith('/') ? path : `/${path}`;

  if (shouldUseHashRouting()) {
    const nextHash = `#${cleanTarget}`;
    if (window.location.hash === nextHash) return;
    window.location.hash = nextHash;
    window.scrollTo({ top: 0, behavior: 'auto' });
    return;
  }

  const base = (import.meta.env?.BASE_URL || '/').replace(/\/+$/, '');
  const fullPath = `${base}${cleanTarget}`;
  if (window.location.pathname === fullPath) return;
  window.history.pushState({}, '', fullPath);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function useAppRoute(): { route: AppRoute; navigate: (path: string) => void } {
  const [route, setRoute] = useState<AppRoute>(() => getCurrentRoute());

  useEffect(() => {
    const syncRoute = () => {
      setRoute(getCurrentRoute());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigate = useCallback((path: string) => {
    navigateTo(path);
  }, []);

  return { route, navigate };
}
