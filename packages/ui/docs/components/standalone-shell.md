---
type: component
description: StandaloneShell — a page that stands by itself, outside AppShell, such as signing in, an invitation, a page that isn't found or a server that doesn't answer, with the logo, the switches of the language and the theme, one thing in the middle and a line at the bottom, each of which can be replaced or left out; on a wide screen a form stands in a card, on a phone it takes the whole width clear of the safe areas. Read before you draw a page outside the navigation of the application.
---

# StandaloneShell

A page that stands by itself, outside `AppShell`: signing in, an invitation, a page that isn't found, a server that doesn't answer. Whoever opens it may see the application for the first time, so it says whose it is, and lets them choose the language and the theme.

## Examples

```tsx
import { Button, EmptyState, StandaloneShell } from "@verstat/ui";
import { CloudOff } from "@verstat/ui/icons";

// Something to fill in
<StandaloneShell footer={t("version", { version })}>
  <form onSubmit={accept} className="flex flex-col gap-4">
    <h1 className="font-title text-page-title">{t("invitation")}</h1>
    {/* …the fields */}
    <Button type="submit" size="lg">{t("accept")}</Button>
  </form>
</StandaloneShell>

// Something to read
<StandaloneShell variant="message">
  <EmptyState
    tone="error"
    icon={CloudOff}
    title={t("noAnswer")}
    description={t("noAnswerText")}
    action={{ label: t("tryAgain"), onClick: retry }}
  />
</StandaloneShell>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `children` | `ReactNode` | required | What the page is for. Its title is a part of it |
| `variant` | `"form" \| "message"` | `"form"` | Something to fill in, or something to read |
| `logo` | `ReactNode` | `Logo` of the brand | Whose application it is. `null` leaves it out |
| `actions` | `ReactNode` | `LanguageToggle` and `ThemeToggle` | The corner at the top right. `null` leaves it out |
| `footer` | `ReactNode` | — | The line at the bottom: a version, a link to the terms |

The rest, and the `ref`, go to the `<main>`.

**What isn't given leaves no empty place.** The logo is the one the product gave to `configureBrand`, a full one or a mark with the name: `node_modules/@verstat/ui/docs/components/logo.md`. With one language `LanguageToggle` draws nothing. A product with one theme gives its own corner: `actions={<LanguageToggle />}`.

## Behavior

| | On a wide screen | On a phone |
|---|---|---|
| `"form"` | In a card, in the middle, with the logo over it | With no card, from the top, over the whole width: the keyboard covers less of it |
| `"message"` | In the middle, with no card | In the middle |
| The switches | At the top right | In the row of the logo |

- **It goes by the layout mode,** so it needs an `EnvironmentProvider` above it, and a `ThemeProvider` for the switch of the theme: `node_modules/@verstat/ui/docs/environment.md`.
- **On a phone it keeps clear of the safe areas,** the camera and the line of the system gesture.
- **What is typed stays when a tablet is turned:** the layout changes around the content, and the content isn't mounted anew.
- **What is higher than the screen scrolls,** with the logo.
- **It is a `<main>`,** so it stands in place of `AppShell`, not inside it. A page that isn't found inside the application, with the navigation around it, is an `EmptyState` alone: `node_modules/@verstat/ui/docs/components/empty-state.md`.
