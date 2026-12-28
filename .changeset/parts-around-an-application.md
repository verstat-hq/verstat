---
"@verstat/ui": patch
---

New in the kit: `Avatar`, `UserMenu`, `StartScreen`, `StandaloneShell`, `SettingsSection` with `SettingsRow`, and the hook `useFocusFirstError` with `focusFirstErrorIn`.

**What changes.** Nothing that a project has. New are:

- `Avatar` — a person or a company in a circle: a photo, the initials of the name or an icon.
- `UserMenu` — whoever has signed in, for the slots of `AppShell`: one button with a menu, and the circle alone in the rail.
- `StartScreen` — an application that is opening: the logo, and a line under it.
- `StandaloneShell` — a page outside the navigation, such as an invitation, a page that isn't found or a server that doesn't answer: the logo, the language and the theme, one thing in the middle, a line at the bottom.
- `SettingsSection` and `SettingsRow` — settings that are changed one at a time, such as an account.
- `useFocusFirstError` — moves the focus to the first field with an error, once the errors are drawn, and opens a collapsed section it is in; `focusFirstErrorIn(element)` does the same at once.

**Where to find it.** Components of the project's own that do the same: a circle with initials, a tile of the user in `sidebarBottom` and `systemMenuContent`, a screen with a logo while the session is being read, a page of signing in or of an error that keeps clear of the safe areas itself, and a `querySelector('[aria-invalid="true"]')` with a focus.

**What to do.** Nothing is required. Take the kit's part in place of your own where it fits; how each of them is used is in its document in `node_modules/@verstat/ui/docs/components/`, and `useFocusFirstError` in `node_modules/@verstat/ui/docs/choosing.md`. For `StartScreen` a dictionary of `ui` of your own, for another language or in place of the kit's, needs `startScreen.loading`, "Loading…".

**How to check.** Nothing to check, unless you have replaced a component of your own: look at it on a phone and on a wide screen, in both themes.
