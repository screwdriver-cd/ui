import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import { rememberCurrentUrl } from '~/app/attempted-url';
import { createAppRouter } from '~/app/router';
import { assetUrl } from '~/config/config';
import { useSession } from '~/auth/session';
import { I18nProvider } from '~/i18n/I18nProvider';
import './styles/global.scss';

// After a deploy, an open tab asks for lazy route chunks that no longer exist and nginx answers
// with index.html. Reload once so the tab picks up the new build.
window.addEventListener('vite:preloadError', event => {
  // At most one reload per half minute, so a chunk that stays missing cannot loop. Inside the
  // window the error is left to propagate so the route's error boundary shows it instead of
  // rendering with a half-loaded chunk.
  const last = Number(sessionStorage.getItem('sd-preload-reload') ?? 0);

  if (Date.now() - last > 30_000) {
    try {
      sessionStorage.setItem('sd-preload-reload', String(Date.now()));
    } catch {
      // Storage full or blocked: reloading without the guard could loop, so let the error propagate.
      return;
    }

    event.preventDefault();
    window.location.reload();
  }
});

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } }
});
const router = createAppRouter(queryClient);

// Logging out (here or in another tab) goes back to the login page.
useSession.subscribe((state, previous) => {
  if (previous.isAuthenticated && !state.isAuthenticated) {
    queryClient.clear();
    // Also in tabs that learned of it from another tab: they come back to this page too.
    rememberCurrentUrl();
    window.location.assign(assetUrl('/login'));
  } else if (
    state.data &&
    previous.data &&
    (state.data.username !== previous.data.username || state.data.scmContext !== previous.data.scmContext)
  ) {
    // Signed in as someone else (account switch here or in another tab): nothing loaded for the old
    // account may stay visible. Clearing the cache does not refresh pages already on screen, so reload.
    queryClient.clear();
    window.location.reload();
  }
});

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <RouterProvider router={router} />
      </I18nProvider>
    </QueryClientProvider>
  </StrictMode>
);
