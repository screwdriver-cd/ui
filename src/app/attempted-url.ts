import { config } from '~/config/config';

const KEY = 'sd-attempted-url';

/** Where to return after login (ember-simple-auth's `attemptedTransition`). */
export function rememberAttemptedUrl(url: string) {
  try {
    sessionStorage.setItem(KEY, url);
  } catch {
    // not remembered
  }
}

export function consumeAttemptedUrl(): string | null {
  try {
    const url = sessionStorage.getItem(KEY);

    sessionStorage.removeItem(KEY);

    // Only a path on this site: `//host/...` would send the browser to another origin.
    return url && /^\/(?![/\\])/.test(url) ? url : null;
  } catch {
    return null;
  }
}

/** Remembers the page this tab is on (without the ROOT_URL prefix) unless it is the login page. */
export function rememberCurrentUrl() {
  const root = config.rootURL === '/' ? '' : config.rootURL;
  const { pathname, search, hash } = window.location;
  const path = root && pathname.startsWith(root) ? pathname.slice(root.length) || '/' : pathname;

  if (!path.startsWith('/login')) {
    rememberAttemptedUrl(`${path}${search}${hash}`);
  }
}
