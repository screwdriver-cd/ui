# e2e

Playwright specs for the UI. The API is mocked: `support/mocks` holds the data and default routes,
and `support/app.ts` wires them into every test.

## Running

```sh
npm run build                                            # at the repo root
E2E_CSP=1 npx vite preview --port 5203 --strictPort      # E2E_CSP=1 sends the nginx-style CSP header
cd e2e && npm ci && npx playwright install chromium && E2E_ENFORCE_CSP=1 npx playwright test                  # E2E_BASE_URL defaults to http://localhost:5203
```

`specs/csp.spec.ts` visits each page and fails on any CSP violation. Run it with
`E2E_ENFORCE_CSP=1` against the preview above. Note: nginx.conf sets `worker-src blob:`, which is what
the ELK layout worker needs (it is created from a `blob:` URL); the spec fails if a worker URL is
anything else.

## Graph specs

`specs/graph-perf.spec.ts` (layout time budgets, layout off the main thread) and
`specs/graph-visual.spec.ts` (screenshots and rendering checks) drive the workflow graph's bench
page on a vite dev server at 127.0.0.1:5201, started for you if nothing answers there
(`E2E_GRAPH_URL` points them at another one). They are opt-in:

```sh
npm run test:graph             # E2E_GRAPH=1; the screenshots inside also need E2E_VISUAL=1
```

## Visual regression

Opt-in (`E2E_VISUAL=1`) because baselines depend on the platform and its fonts.

- `specs/visual.spec.ts`: seven screens (login, dashboard, search, validator, user settings,
  templates list, jobs page) in `en`, `ja` and `en-XA` (`?locale=en-XA`), at 1280x720, with a
  fixed clock (2024-03-15T12:00Z, UTC) and fixtures. A second suite checks ja and en-XA for
  horizontal overflow at 1280 and 1024 wide.
- `specs/graph-visual.spec.ts`: ten graph fixtures in `en` and `ja`.

```sh
npm run test:visual            # compare both
npm run test:visual:update     # regenerate baselines, then review the png diff in git
```

Baselines live in `snapshots/` as `<name>-<project>-<platform>.png`, with
41 each for `darwin` and `linux` (21 screens from `visual.spec.ts`, 20 from `graph-visual.spec.ts`). Run them
against a built preview (port 5203 locally), never the dev server.

Linux baselines come from the Playwright image, with container-only `node_modules` so the host's
are left alone:

```sh
docker run --rm --ipc=host -v "$PWD/..:/repo" \
  -v sdui-nm:/repo/node_modules -v sdui-e2e-nm:/repo/e2e/node_modules \
  mcr.microsoft.com/playwright:v1.64.1-noble bash -c '
    cd /repo && npm ci && npx vite build --outDir /tmp/dist --emptyOutDir &&
    (npx vite preview --outDir /tmp/dist --host 127.0.0.1 --port 4173 --strictPort &) &&
    (npx vite --host 127.0.0.1 --port 5201 --strictPort &) &&
    cd /repo/e2e && npm ci &&
    npx wait-on -t 180000 http://127.0.0.1:4173 http://127.0.0.1:5201/src/features/workflow-graph/bench/index.html &&
    E2E_VISUAL=1 E2E_GRAPH=1 E2E_GRAPH_URL=http://127.0.0.1:5201 E2E_BASE_URL=http://127.0.0.1:4173 \
      npx playwright test specs/graph-visual.spec.ts specs/visual.spec.ts --update-snapshots'
```
