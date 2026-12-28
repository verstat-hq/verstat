---
type: component
description: StartScreen — an application that is opening and can't show anything yet, the logo of the product with a line under it that comes only when the opening takes longer than a moment. Read before you show something in place of an application while it learns who has signed in, or loads the first part of its code.
---

# StartScreen

An application that is opening and can't show anything yet: it asks who has signed in, or loads the first part of its code. The logo of the product in the middle, and a line under it.

## Examples

```tsx
import { StartScreen } from "@verstat/ui";

if (session.isLoading) return <StartScreen />;

// While the code of the first screen is on its way
<Suspense fallback={<StartScreen />}>
  <Application />
</Suspense>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `logo` | `ReactNode` | `<Logo size="lg" />` | What stands in the middle. The logo is the one the product gave to `configureBrand`: `node_modules/@verstat/ui/docs/components/logo.md`. `null` leaves the line alone |

The rest, and the `ref`, go to the `<main>`.

## Behavior

- **The line comes after 200 ms,** so an application that opens at once doesn't blink. The logo is there from the start.
- **A screen reader** is told that it is loading, by the kit's dictionary, `ui:startScreen.loading`.
- **It is for the start alone.** Records that are being read inside the application have a shape of their own: `node_modules/@verstat/ui/docs/components/skeleton.md`. When the server doesn't answer, say so by `StandaloneShell` with `variant="message"`, and don't leave a person before a line that runs forever: `node_modules/@verstat/ui/docs/components/standalone-shell.md`.
