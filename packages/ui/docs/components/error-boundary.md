---
type: component
description: ErrorBoundary and DefaultErrorFallback — the boundary that catches an error in the tree of React under it and shows a screen of the error, with a reload button and, when the product gives its own reset, a reset button; the kit clears nothing itself. Read before you put a boundary at the root of an application, or give it the product's reload and reset.
---

# ErrorBoundary

A boundary of errors of React: it catches an error in the tree under it and shows a screen of the error — the default fallback, or the caller's `fallback`.

**The kit only shows the error.** How the application recovers is the product's: what its reload does, and whether there is a reset and what it clears — a service worker, caches, storage. The product passes them in `onReload` and `onResetCache`; the kit clears nothing itself. A file of the build that is gone after a release has a recovery of its own, before the boundary: `node_modules/@verstat/ui/docs/updating-an-application.md`.

## Examples

```tsx
import { DefaultErrorFallback, ErrorBoundary } from "@verstat/ui";

// The basic wrapper: the default fallback, with a reload button only
<ErrorBoundary>
  <App />
</ErrorBoundary>

// A custom fallback
<ErrorBoundary fallback={<div>The module failed to load.</div>}>
  <ComplexModule />
</ErrorBoundary>

// A fallback as a function: it gets the error and the reset of the boundary
<ErrorBoundary fallback={(error, reset) => <ModuleError error={error} onRetry={reset} />}>
  <ComplexModule />
</ErrorBoundary>
```

### The product's reset

The reset button is drawn only when the product gives `onResetCache`. What it clears is the application's business. A handler that unregisters the service workers, clears the caches of `CacheStorage` and the storage of the session, and reloads the page:

```tsx
async function resetApplication(): Promise<void> {
  try {
    if ("serviceWorker" in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
    }
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
    sessionStorage.clear();
  } catch (error) {
    console.error("Could not clear the data of the application:", error);
  } finally {
    window.location.reload();
  }
}

<ErrorBoundary onResetCache={() => void resetApplication()}>
  <App />
</ErrorBoundary>
```

Without `onReload`, the reload button calls `window.location.reload()`. A product that needs more — a mark in the address that gets past a cache, a move to the start page — passes its own:

```tsx
<ErrorBoundary
  onReload={() => window.location.assign("/")}
  onResetCache={() => void resetApplication()}
>
  <App />
</ErrorBoundary>
```

## Properties

### `ErrorBoundary`

| Property | Type | Default | Meaning |
|---|---|---|---|
| `children` | `ReactNode` | required | The tree it guards |
| `fallback` | `ReactNode \| ((error, reset) => ReactNode)` | — | The caller's screen of the error. As a function, it gets the error and `reset`, which clears the error of the boundary and draws `children` again |
| `onError` | `(error, errorInfo) => void` | — | Called with the caught error, to log it |
| `title` | `string` | `ui:errorBoundary.title` | The title of the default fallback |
| `description` | `string` | `ui:errorBoundary.description` with `onResetCache`, `ui:errorBoundary.descriptionWithoutReset` without it | Its text |
| `reloadLabel` | `string` | `ui:errorBoundary.reload` | The text of its reload button |
| `resetLabel` | `string` | `ui:errorBoundary.reset` | The text of its reset button |
| `onReload` | `() => void` | `window.location.reload()` | What its reload button does |
| `onResetCache` | `() => void` | — | The product's reset. Without it, the default fallback has no reset button |

`title`, `description`, the labels, `onReload` and `onResetCache` go to the default fallback; a custom `fallback` doesn't get them. `ui:` names a key of the kit's dictionary. The boundary also writes the caught error to `console.error`.

The default text suggests reloading the page, and clearing the cache only when the screen has the reset button.

### `DefaultErrorFallback`

The screen of the error that `ErrorBoundary` shows by default; it can be drawn by itself too. Its properties, `ErrorFallbackProps`, are `error?: Error | null`, whose message it shows, and the same `title`, `description`, `reloadLabel`, `resetLabel`, `onReload` and `onResetCache`, with the same defaults.

If the dictionary didn't come up — and the screen may have appeared precisely because of that — fallback texts in English stand in place of the keys.

## Limits

**The default fallback takes the height of the screen** (`min-h-screen`) and centers its card: it is meant for a boundary at the root of the application. A nested boundary, around a part of the page, needs its own `fallback`, or its fallback stretches over the screen. There is no prop for it.
