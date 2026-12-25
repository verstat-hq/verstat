---
type: component
description: LanguageToggle — the choice of the language of the interface from the set the product declared in setupI18n, each language named in itself by Intl, with the code of the language in capitals on its button or the product's own short label from configureLanguageToggle; the shell draws none, and a product puts it into the slots of AppShell. Read before you put a choice of language on a screen or into the navigation, or set the short labels of languages.
---

# LanguageToggle

The choice of the language of the interface. It knows no particular language: it lists the set that the product declared in `setupI18n`, which it reads from the instance of i18next. The button shows the current language, and its list the whole set; with a set of one language there is nothing to choose, and nothing is drawn.

The shell of an application draws no switch of the language: a product puts `LanguageToggle` into the slots of `AppShell`, at the bottom of the side panel and in the system menu, usually `variant="full"` with `className="flex-1 justify-start"`, so that the name of the language takes the free width before the icon of the theme, and `variant="icon"` in the rail of a collapsed panel: "The navigation of an application" in `node_modules/@verstat/ui/docs/ui.md`.

## Examples

```tsx
import { LanguageToggle } from "@verstat/ui";

<LanguageToggle />
<LanguageToggle variant="full" onChangeLanguage={(code) => saveLanguageOfUser(code)} />
```

A product that wants its own short labels sets them once, at the start of the application:

```ts
import { configureLanguageToggle } from "@verstat/ui";

configureLanguageToggle({ shortLabels: { uk: "UA" } });
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `variant` | `"button" \| "icon" \| "full"` | `"button"` | The look of the button |
| `collapsed` | `boolean` | `false` | The icon alone, for a navigation rail: the same as `variant="icon"` |
| `className` | `string` | — | Classes of the button |
| `onChangeLanguage` | `(lang: LanguageCode) => void` | — | Called with the code of the language the user chose, as the language of the interface starts to change |

### `configureLanguageToggle`

`configureLanguageToggle(config: LanguageToggleConfig): void` sets the short labels of languages for every `LanguageToggle` of the application. It is called once, at the start of the application, as `configureBrand` is; a second call replaces the setting. It is a setting, not a prop: the labels are the product's, one set for every switch of the language it draws, wherever it puts one.

| Field of `LanguageToggleConfig` | Type | Meaning |
|---|---|---|
| `shortLabels` | `Partial<Record<LanguageCode, string>>` | The short labels by the code of the language, such as `{ uk: "UA" }`. A language without one shows its code in capitals |

## Variants

- `button` — the globe and the short label of the current language: its code in capitals, such as `UK`, `EN` or `KK`, or the product's own label.
- `icon` — the globe alone; its label for a screen reader names the current language.
- `full` — the globe and the name of the current language.

## Behavior

- **Each language is named in itself,** whatever the language of the interface: a person who doesn't read the current language still finds theirs. The names come from `Intl.DisplayNames`, with the first letter in capitals by the rules of that language, such as "Українська" or "Қазақ тілі", where the script begins a word with a capital: Georgian has capitals, mtavruli, but writes a whole word in them and never its first letter alone, so its name stays "ქართული", as `Intl` gives it. A code that `Intl` can't name shows in capitals. The kit's dictionary holds no names of languages, so every language has a name.
- **The short label is a code, not a flag:** a flag stands for a country, not for a language.
- **The choice is remembered by the detector of i18next,** in `localStorage`; the component keeps no record of its own.
- **The list is the menu of the kit,** `node_modules/@verstat/ui/docs/components/menu.md`: a panel on a wide screen, and on a phone a sheet, over the system menu where the switch stands in it.
- The hint of the button, `language.toggle`, comes from the kit's dictionary.
