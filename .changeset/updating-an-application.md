---
"@verstat/ui": patch
---

A guide to moving people to a new version of an application without breaking what they do, with the code to copy.

**What changes.** Only the documents. `node_modules/@verstat/ui/docs/updating-an-application.md`, new, has what `UpdatePromptModal` and `ErrorBoundary` leave to the application: a service worker that waits, the reload of the one tab where the person agreed, a restart when a file of an old version is gone, and the headers of caching on the server.

**Where to find it.** Search the application for `vite-plugin-pwa`, `serviceWorker`, `<UpdatePromptModal`, `vite:preloadError` and `import(`, and its server for `Cache-Control`.

**What to do.** Nothing is required. Hold what the search has found against the guide, tell the user what differs, and change it on their word. Look at three things first: `onNeedReload` isn't given, so one tab reloads the others with their forms; a missing file of `/assets/` gets `index.html` in place of a 404; an application with `import()` has no recovery.

**How to check.** As the guide says, in "How to check".
