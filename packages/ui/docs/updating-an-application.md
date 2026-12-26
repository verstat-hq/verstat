---
type: guide
description: How a front end built by Vite moves people to its new version without breaking what they do — a service worker that waits, the window of the kit that offers to reload, the other tabs left alone, a restart when a file of an old version is gone, and the headers of caching on the server; with the code to copy. Read before you connect a service worker, make an application installable on a phone, or look for the cause of a white screen or a failed import after a release.
---

# Updating an application

People keep an application open for days, and a release changes it under them. Three things go wrong without a care of it: a tab of the old version asks for a file that the release has deleted; a page that reloads by itself takes a half-filled form with it; and an application on the home screen of an iPhone opens a stale `index.html` and shows a white screen.

The kit draws the window that offers the new version, `node_modules/@verstat/ui/docs/components/update-prompt-modal.md`, and the screen of an error, `node_modules/@verstat/ui/docs/components/error-boundary.md`. The service worker, the reload and the headers are the application's: copy them from here.

An application without a service worker needs steps 3 and 4 only, with `open-anew.ts` of step 2: its tabs meet a deleted file too.

## 1. The service worker

Add `vite-plugin-pwa`, with `workbox-build` and `workbox-window`, which it asks for, as development dependencies. The code here is written for its version 2.

```ts
// vite.config.ts
import { VitePWA } from "vite-plugin-pwa";

VitePWA({
	registerType: "prompt", // a new worker waits until the person agrees
	manifest: {
		name: "Acme",
		short_name: "Acme",
		display: "standalone",
		start_url: "/",
		icons: [
			{ src: "/icon-192.png", sizes: "192x192", type: "image/png" },
			{ src: "/icon-512.png", sizes: "512x512", type: "image/png" },
		],
	},
	workbox: {
		globPatterns: ["**/*.{js,css,html,svg,woff2}"],
		navigateFallbackDenylist: [/^\/api\//],
	},
});
```

- **Don't take `registerType: "autoUpdate"`:** it reloads the page by itself, whatever the person is doing.
- **The worker keeps the files of the build alone.** Don't write a rule for the API into `runtimeCaching`: a person would see old records as if they were new.
- **`navigateFallbackDenylist`** names the addresses of the API on the same origin. Without it, a file opened from there, such as `/api/reports/7.pdf`, gives the application in its place.
- An iPhone takes the icon of the home screen from `index.html`: `<link rel="apple-touch-icon" href="/icon-180.png">`.
- The types: `"vite-plugin-pwa/react"` in `types` of `tsconfig.json`.

## 2. The window of the update

```ts
// src/app/open-anew.ts
let isLeaving = false;

/** Opens the page anew, at an address that no HTTP cache holds. */
export function openAnew(): void {
	if (isLeaving) return;
	isLeaving = true;
	const url = new URL(window.location.href);
	url.searchParams.set("v", Date.now().toString());
	window.location.replace(url);
}
```

```tsx
// src/app/AppUpdate.tsx
import { UpdatePromptModal } from "@verstat/ui";
import { useRef } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { openAnew } from "./open-anew";

const HOUR = 60 * 60 * 1000;

function watchForUpdates(_url: string, registration: ServiceWorkerRegistration | undefined): void {
	if (!registration) return;
	const check = () => {
		if (registration.installing || !navigator.onLine) return;
		// The server may be down: the next check comes anyway
		registration.update().catch(() => undefined);
	};
	setInterval(check, HOUR);
	window.addEventListener("focus", check);
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") check();
	});
}

export function AppUpdate() {
	const isApplying = useRef(false);
	const {
		needRefresh: [isReady, setIsReady],
		updateServiceWorker,
	} = useRegisterSW({
		onRegisteredSW: watchForUpdates,
		// The new worker has taken over: in the tab where the person agreed, and in every other one
		onNeedReload: () => {
			if (isApplying.current) openAnew();
			else setIsReady(true);
		},
	});

	function apply() {
		isApplying.current = true;
		void updateServiceWorker();
		// The worker doesn't always tell that it has taken over, as in Safari on iOS
		setTimeout(openAnew, 500);
	}

	return <UpdatePromptModal open={isReady} onReload={apply} onLater={() => setIsReady(false)} />;
}
```

Put `<AppUpdate />` once, at the root, beside the application and inside `EnvironmentProvider`. A public page that people open without signing in may do without it, and then without the worker.

- **`onNeedReload` is what keeps the other tabs.** Without it the plugin reloads every tab as soon as one of them has agreed, a half-filled form included. With it, the others show the window again and wait.
- **The reload goes to an address with `?v=`,** not to `location.reload()`: an installed application on iOS may take `index.html` from its HTTP cache.
- **"Later" lasts until the page is loaded again** or a newer version comes.

## 3. A file of an old version that is gone

A screen loaded by `import()` is a file with a hash in its name. A tab of the old version asks for it after a release, and the server no longer has it. Vite tells of it by the event `vite:preloadError`, in every browser alike.

```ts
// src/app/stale-chunk.ts
import { openAnew } from "./open-anew";

const KEY = "app_restarted_at";
const PAUSE = 10_000;

async function dropWorkerAndCaches(): Promise<void> {
	const registrations = (await navigator.serviceWorker?.getRegistrations()) ?? [];
	await Promise.all(registrations.map((registration) => registration.unregister()));
	const keys = "caches" in window ? await caches.keys() : [];
	await Promise.all(keys.map((key) => caches.delete(key)));
}

window.addEventListener("vite:preloadError", () => {
	// A restart that didn't help isn't repeated: the error goes to the ErrorBoundary
	if (Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < PAUSE) return;
	sessionStorage.setItem(KEY, Date.now().toString());
	dropWorkerAndCaches()
		.catch((error) => console.error("Could not drop the worker and its caches:", error))
		.finally(openAnew);
});
```

Import it first in `main.tsx`, `import "./app/stale-chunk";`, and put an `ErrorBoundary` at the root: it shows what a restart hasn't mended.

`dropWorkerAndCaches` empties the whole `CacheStorage` of the origin. An application that keeps something of its own there leaves it out by the name of its cache.

## 4. The headers of the server

The files fall into two groups:

| What | Headers |
|---|---|
| `/assets/*`, the files with a hash in their names | `Cache-Control: public, max-age=31536000, immutable` |
| Everything else: `index.html`, every route of the application, `sw.js`, the manifest | `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, `Expires: 0` |

- **The rule is "everything but `/assets/*`",** not a list of files: a route such as `/orders` gets `index.html` too, and a rule on `/index.html` wouldn't cover it.
- **A missing file of `/assets/` is a 404.** Leave it out of the fallback to `index.html`: a page given in place of a script is kept by the browser for a year, under the name of the script.
- **Where the host allows it, keep the files of the last releases** beside the new ones: a tab opened before a release then finds its screens, and step 3 is seldom needed.

## How to check

Development has no worker: build the application, and serve the build with the headers above, on `localhost` or over HTTPS.

1. Open the application in two tabs, and type something into a form of the second one.
2. Build it with a visible change, and put it in place of the first build.
3. Go back to the first tab: the window comes. Press "Reload now": the tab shows the change, and the second one keeps its form and shows the window.
4. For step 3: open the application, put a new build in its place with the old files deleted, empty the cache of the browser, and open a screen loaded by `import()`: the tab restarts once, at the new version.
5. `curl -I` of `/`, of a route, of `/sw.js`, of a file of `/assets/` and of a name that isn't there: the headers and the 404 are as in step 4.
