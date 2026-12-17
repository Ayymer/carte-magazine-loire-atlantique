import { useCallback, useEffect, useState } from 'react';

export type Route =
  | { name: 'map'; params: URLSearchParams }
  | { name: 'articles'; params: URLSearchParams }
  | { name: 'article'; slug: string; params: URLSearchParams }
  | { name: 'podcasts'; params: URLSearchParams }
  | { name: 'magazine'; params: URLSearchParams }
  | { name: 'magazine-issue'; issueNumber: number; params: URLSearchParams }
  | { name: 'about'; params: URLSearchParams };

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseHash(rawHash: string): Route {
  const hash = rawHash.replace(/^#/, '');

  // Backward compatibility with v2 deep links (#article=<slug>)
  const legacyMatch = hash.match(/^article=([a-z0-9-]+)$/i);
  if (legacyMatch) {
    return { name: 'article', slug: legacyMatch[1], params: new URLSearchParams() };
  }

  const [rawPath, rawQuery = ''] = hash.split('?');
  const path = (rawPath || '/').replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(rawQuery);

  if (path === '/' || path === '') {
    return { name: 'map', params };
  }
  if (path === '/articles') {
    return { name: 'articles', params };
  }
  const articleMatch = path.match(/^\/articles\/([^/]+)$/);
  if (articleMatch) {
    return { name: 'article', slug: safeDecodeURIComponent(articleMatch[1]), params };
  }
  if (path === '/podcasts') {
    return { name: 'podcasts', params };
  }
  if (path === '/magazine') {
    return { name: 'magazine', params };
  }
  const issueMatch = path.match(/^\/magazine\/(\d+)$/);
  if (issueMatch) {
    return { name: 'magazine-issue', issueNumber: Number.parseInt(issueMatch[1], 10), params };
  }
  if (path === '/a-propos') {
    return { name: 'about', params };
  }

  return { name: 'map', params };
}

export function navigateHash(targetHash: string, replace = false): void {
  const normalized = targetHash.startsWith('#') ? targetHash : `#${targetHash}`;
  if (window.location.hash === normalized) return;
  if (replace) {
    window.history.replaceState(null, '', normalized);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = normalized;
  }
}

export function buildPermanentArticleUrl(slug: string): string {
  if (typeof window === 'undefined') return `#/articles/${slug}`;
  return `${window.location.origin}${window.location.pathname}#/articles/${encodeURIComponent(slug)}`;
}

export function useHashRoute(): {
  route: Route;
  navigate: (target: string, replace?: boolean) => void;
} {
  const [route, setRoute] = useState<Route>(() =>
    parseHash(typeof window !== 'undefined' ? window.location.hash : '#/')
  );

  useEffect(() => {
    const handleHashChange = () => {
      const next = parseHash(window.location.hash);
      setRoute(next);
      // Scroll to top when changing editorial pages
      if (next.name !== 'map') {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((target: string, replace = false) => {
    navigateHash(target, replace);
  }, []);

  return { route, navigate };
}
