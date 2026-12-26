---
type: decision
description: An application is updated when the person chooses — vite-plugin-pwa in the mode prompt, a new service worker that waits, a window that offers to reload, the API past the worker, headers that let the browser cache only the hashed files, and a boundary of errors at the root; the kit only draws the window, UpdatePromptModal, and the screen of an error, ErrorBoundary, while the worker, its checks, the reload, the recovery from a stale chunk and the reset are the product's. Read before changing UpdatePromptModal or ErrorBoundary, or how a product registers its service worker, reloads into a new version or recovers from a stale chunk.
status: accepted
date: 2026-07-27
related: [docs/decisions/0009-local-db-not-published.md, docs/decisions/0034-strings-of-the-kit.md, docs/decisions/0042-the-kit-in-a-product.md, docs/decisions/0043-package-boundaries.md, packages/ui/docs/components/update-prompt-modal.md, packages/ui/docs/components/error-boundary.md]
---

# 0050. An application is updated when the person chooses: the product's service worker waits, and the kit draws the window and the screen of an error

## Context

In the repository the framework came from, the front ends are single-page applications built by Vite, and people keep them open for a long time — a tab, sometimes for days — on phones, tablets and desktops. The releases of the first product brought four problems:

1. **A stale chunk.** A screen that an application loads by `import()` comes in a chunk, a file of code with a hash in its name. A tab that still runs the old version asks for a chunk of the previous release, and the chunk is gone. On the first host, a new build deleted the old files, and the tab got a 404. Later the server served only the directory of the active release, and answered a request for an old chunk with `index.html` and the code 200, so the error came as `Unexpected token '<'` or as a refusal of the wrong MIME type.
2. **An old front end and a new API.** A front end of an old version may send requests in a form that the updated API refuses.
3. **No PWA.** The application had no manifest, no icons for the home screen, and no shell that opens without a network.
4. **A white screen of an installed application on iOS.** When a new worker took control and the application called `window.location.reload()`, iOS in the mode standalone opened a stale `index.html` from the HTTP cache, which asked for a bundle that had been deleted. The server answered with its fallback, `index.html` with the code 200, and the browser failed with `Uncaught SyntaxError: Unexpected token '<'` before React started.

The PWA and its service worker had to be set up so that:

- the application can be installed on the home screen;
- new releases are checked for safely, in the background;
- the interface never restarts by itself while a person fills a form;
- when a new version is ready, a window offers to reload the page;
- an installed application on iOS is protected from the white screen, by strict headers of `Cache-Control` on `index.html`, and by a boundary of errors at the root with a recovery.

## Options

### A service worker of our own, with a poll of the version on the server

A worker written by hand, `sw.js`, registered by `navigator.serviceWorker.register()`.

- Full control of the code of the worker.
- The list of the hashed bundles to precache has to be kept by hand at every build of Vite.
- A high risk of errors of caching, and a hard integration with the pipeline of the build.

### `vite-plugin-pwa` in the mode `prompt`, with a window, a boundary of errors and a way past the HTTP cache

The plugin of Vite on Workbox, with `registerType: 'prompt'`: a new version is applied only when the person confirms it, and protections are added around it.

- The build of Vite generates the manifest and the table of the precached shell.
- Hooks of React, `useRegisterSW` of `virtual:pwa-register/react`, follow the state of the worker.
- A new worker is downloaded in the background and waits in the state `waiting`, without breaking the current session.
- The person chooses the moment of the reload in the window: "Reload now" or "Later".
- `Cache-Control: no-cache` on `index.html`, and a move to an address with `?v=` and the time when the worker changes, get past the HTTP cache of an installed application on iOS.
- A boundary of errors at the root and listeners of `vite:preloadError` catch the errors of stale chunks, and the application recovers by itself.

### `vite-plugin-pwa` in the mode `autoUpdate`

A new worker takes control at once, and the page reloads.

- The least code of the interface.
- Unacceptable for an application people work in: the page could reload while a person enters data, places an order or takes a payment.

## Decision

`vite-plugin-pwa` in the mode `prompt`, with a window and a boundary of errors at the root, accepted on 2026-07-29. A product that connects the update follows one mechanism: a new worker waits, the person chooses the moment of the reload, the API goes past the worker, the server lets the browser cache only the files with a hash in their names, and a stale chunk restarts the tab. Its manifest and its icons are its own.

### What is the kit's, and what is the product's

The kit gives two components, and only draws them:

- **`UpdatePromptModal`,** the window that says a new version is ready. The product opens it by its prop `open`, and passes its reload in `onReload` and its postponing in `onLater`; without `onLater`, the window has no button "Later". Its texts come from the kit's dictionary, the section `pwa` of the namespace `ui` ([0034](0034-strings-of-the-kit.md)), and its description names the product by the `name` of `configureBrand`, or, without a name, names none.
- **`ErrorBoundary`,** with its screen of an error, `DefaultErrorFallback`. It catches an error in the tree of React under it and shows the message of the error, with a reload button and, when the product gives `onResetCache`, a reset button. Without the product's `onReload`, the reload button calls `window.location.reload()`, which reloads the page at its address, with its query and hash; without `onResetCache` there is no reset button, and the text doesn't advise clearing the cache ([0042](0042-the-kit-in-a-product.md)).

The documents of the two: [UpdatePromptModal](../../packages/ui/docs/components/update-prompt-modal.md) and [ErrorBoundary](../../packages/ui/docs/components/error-boundary.md).

The kit has no service worker and no manifest, and doesn't depend on `vite-plugin-pwa`: it registers no worker, doesn't learn of a new version, and clears no cache or storage. Nor does it know the version of an application: a product that shows its version puts it into a slot of the shell ([0046](0046-navigation.md)). A reset clears what an application keeps — its service workers, its caches, its storage — and only the product knows what that is; the kit knows no data at all ([0043](0043-package-boundaries.md)).

The product has the rest:

- its manifest and icons, and the configuration of `vite-plugin-pwa` in its build;
- the provider of the update, which registers the worker, checks for a new version, opens the window, and on "Reload now" activates the new worker and reloads the page;
- the recovery from a stale chunk;
- what the screen of an error does: its reset, given as `onResetCache`, and its reload, given as `onReload` where a reload of the page at its address is not enough.

The headers of caching belong to the server that serves the static files of the product. The framework gives no provider of the update and no recovery from a stale chunk as code: each product keeps its own, copied from the guide that ships with the kit, [updating an application](../../packages/ui/docs/updating-an-application.md).

### The life cycle of an update

1. **Registration.** At the start of the application, the hook `useRegisterSW()` in the product's provider of the update registers the worker. Where it is registered is the product's choice: one product doesn't register it on a public page that people open without signing in, as that page has no window of the update.
2. **Checks.** A new version is checked for at load, every 60 minutes by `setInterval`, and when the application gets the focus or its tab is shown again, by `visibilitychange` of `document` and `focus` of `window`.
3. **Waiting.** The new worker precaches the new files and waits in the state `waiting`.
4. **The window.** The hook sets `needRefresh` to `true`, and the product opens `UpdatePromptModal`.
5. **Activation.** On "Reload now", the product calls `updateServiceWorker(true)`, which sends the message `SKIP_WAITING` to the waiting worker. When the controller changes, `controllerchange`, the page goes to its address with `v=` and the time in the query, which gets past the HTTP cache of iOS; the rest of the query and the hash stay. Only the tab where the person agreed goes there: the plugin would reload every tab the new worker takes, a half-filled form included, so the product gives it `onNeedReload`, and the other tabs open the window again. If `controllerchange` doesn't come within 500 ms — in Safari on iOS, in the mode standalone, it doesn't always come — the page goes there anyway. On "Later", the product closes the window.

### What the worker caches

- **The shell only:** the static files of the build — `.html`, `.js`, `.css`, SVG, icons, fonts.
- **The API goes past the worker.** The worker has no rules of `runtimeCaching`, the answers of the API don't go into its precache, and a request goes to the network as it would without a worker. No rule `NetworkOnly` is needed for that, and there is none. Where the API answers on the origin of the static files, as at `/api/*` in the repository the framework came from, the navigation fallback of the worker to `index.html` has to skip it — `navigateFallbackDenylist` with `/^\/api/` in the configuration of the product — or a navigation to an address of the API would get the shell of the application.
- **Data without a network is not the worker's.** A decision of the repository the framework came from on the data of a front end gave the caching of data on the client to a layer of data on IndexedDB, not to the worker. The framework has no such layer, and a local cache is a task still to be decided ([0009](0009-local-db-not-published.md)), so without a network an application shows only its shell.

### The headers of caching on the server

So that `sw.js` and `index.html` don't stick in the HTTP cache of the browser, the files fall into exactly two groups:

- **`/assets/*`,** the files with a hash in their names: `Cache-Control: public, max-age=31536000, immutable`;
- **everything else** — `index.html`, the routes of the application, `sw.js`, `registerSW.js`, the manifest: `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, `Expires: 0`.

The rule is "everything but `/assets/*`", not a list of files: a route of the application, such as `/orders`, gets `index.html` by the fallback of the server, and a rule on `/index.html` itself wouldn't cover it.

Neither the kit nor the code of an application sets these headers: the server does. In the repository the framework came from, one snippet of the configuration of its server sets them in the block of each product, and a product declares none of its own.

### Errors and recovery

- **The kit's boundary at the root.** The product wraps its application in `ErrorBoundary`. An error in the tree of React shows the screen of the error, with its reload and, if the product gives one, its reset, instead of an empty page. What fails before React starts, as the white screen of iOS did, no boundary catches: the headers on `index.html` and the move with `?v=` prevent that one.
- **The product's recovery from a stale chunk.** Listeners of `error`, `unhandledrejection` and `vite:preloadError`, when a chunk fails to load — `SyntaxError: Unexpected token '<'`, `Failed to fetch dynamically imported module` and related texts — reset the worker and its caches, and reload the page. Of the products of the repository the framework came from, two connected the update, and each wrote its own recovery. One, on `error` and `unhandledrejection`, tries once in a session of a tab, by a mark in `sessionStorage` that is never cleared, and of the texts of a failed import knows only Chrome's; on `vite:preloadError` it reloads at once, without resetting the worker and past the mark, so with no guard against a loop. The other restarts at most once in 10 seconds, knows the texts of Chrome, Firefox and Safari, and leaves the error to the boundary when the chunk doesn't come after the restart either.

Where the server serves only the directory of the active release, as the server of the repository the framework came from does, the chunks of the previous release disappear at the moment of a release, not later: a tab opened before the release meets this on its first lazy screen.

## Consequences

- A tab of an old version restarts on a stale chunk instead of failing, and an installed application on iOS doesn't open on a white screen after a release — as far as the product's recovery knows the error: of the two recoveries above, one knows only the text of Chrome and has no guard against a loop.
- The person chooses the moment of the reload, and doesn't lose a form half filled.
- An unexpected error in the interface shows a screen of the error, not an empty page.
- An application can be installed on a phone as a PWA.
- The configuration of the PWA in the build of Vite and the headers of caching on the server have to be maintained.
- The kit gives the window and the screen of an error, but not the provider of the update or the recovery: each product that connects the update writes them or copies them. In the repository the framework came from, two products keep nearly the same provider and two different recoveries; a new product takes both from the guide.
- After "Later", the application goes on at the version it holds in memory, until the page is reloaded or the window opens again.

## History

- 2026-07-27: made in the repository the framework came from, for its first product, and proposed: `vite-plugin-pwa` in the mode `prompt`, the window of the update in the kit, `window.location.reload()` once the new worker took control, the API in the mode `NetworkOnly` of the worker with its data cached by a layer of data of the client, and headers against caching on `sw.js` alone. The strings of the window were to go into a namespace `pwa` of the package of languages; the code put them into the kit's own dictionary from the start.
- 2026-07-29: accepted, with the protection from the white screen on iOS: headers against caching on `index.html`, `registerSW.js` and the manifest too, and a year of caching on `/assets/*`; the move to an address with `?v=` in place of `window.location.reload()`; listeners of stale chunks in the product; and the boundary of errors at the root, in the kit, with a recovery of its own. Its reload went to the path of the page with a mark of the time, dropping the query and the hash; its reset unregistered the service workers, cleared the caches and the storage of the session, and did the same.
- 2026-08-22: marked: the manifest, the icons, the domain of the API and the headers of the first product are its configuration on its host, and another product declares its own; every product takes the mechanism — `vite-plugin-pwa` in the mode `prompt`, the worker that waits, `NetworkOnly` for the API, and the window and the boundary of errors from the kit.
- 2026-10-27: checked against the code, and against the server the products had moved to on 2026-08-29. Only the window and the boundary come from the kit: each of the two products that connected the update keeps the provider and the recovery from a stale chunk itself. One snippet of the configuration of the server sets the headers for every product, by the rule "everything but `/assets/*`". The API has no domain of its own and answers at `/api/*` on the origin of the static files, so the navigation fallback of the worker skips it. There is no rule `NetworkOnly`, since there is no `runtimeCaching` at all; data without a network is the business of the layer of data on IndexedDB, as the decision on the data of a front end says, and that layer isn't built. A stale chunk gets `index.html` with the code 200 rather than a 404. The move after 500 ms without `controllerchange` was written down.
- 2026-12-21: recovery after an error left the kit with the move of its code: `ErrorBoundary` takes the product's `onReload` and `onResetCache`; without the first it reloads the page at its address, its query and hash kept, and without the second it shows no reset button, and its text doesn't advise clearing the cache. The maintainer accepted that shape on 2026-12-22 ([0042](0042-the-kit-in-a-product.md)).
- 2026-12-22: moved to the framework with the kit. What the boundary catches is said as its code does it: an error in the tree of React under it, where the record said any error of syntax or of run time. What the record said of the manifest and the host of one product, and of the files of the products, is left out.
- 2026-12-22: without the name of a brand, the description of `UpdatePromptModal` names no product, with the findings fixed before the first release of the kit ([0035](0035-kit-before-its-first-release.md)). Until then it left a gap where the name was.
- 2026-12-22: the shell no longer shows the version of an application, `appVersion`: a product that shows it puts it into a slot of the shell, with the navigation made anew ([0046](0046-navigation.md)).
- 2026-12-26: the mechanism became a guide that ships with the kit, since a project couldn't find it: the provider, the recovery, the settings of the plugin and the headers. Its code was tried on `vite-plugin-pwa` 2.0.0 and Vite 8.4 in Chrome, with three releases and two tabs. It differs from the two products in three things. The other tabs aren't reloaded when one of them agrees, which the plugin does by itself. The query and the hash of the address are kept. And the recovery listens to `vite:preloadError` alone, which comes for every failed `import()` in every browser, so no texts of errors are compared; it resets the worker, restarts at most once in 10 seconds, and then leaves the error to the boundary. Also new: a missing file of `/assets/` is a 404, for a page given in its place would be kept for a year. In a tab of Safari on iOS, in the simulator, the window came once the person returned to it, the reload opened the new version, and a missing file restarted the tab once. Not tried: an application on the home screen of an iPhone, for which the move with `v=` and the 500 ms are kept.
