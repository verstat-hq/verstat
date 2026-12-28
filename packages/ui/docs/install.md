---
type: guide
description: How the agent adds @verstat/ui to a React front end — the kit with @verstat/i18n and @verstat/values at one exact version, the libraries it takes from the project, the import of the digest of its rules, the styles under the product's Tailwind, the kit's dictionary in setupI18n, what the product declares itself — its brand, time zone, currency and countries — and how to check it. Read when the user asks to add the kit of Verstat to a front end.
related: [node_modules/@verstat/ui/docs/ui.md, node_modules/@verstat/i18n/docs/install.md, node_modules/@verstat/values/docs/install.md]
---

# Installing @verstat/ui in a front end

`@verstat/ui` is the React kit of Verstat: components, the shell of an application, themes and tokens on Tailwind CSS 4. It runs in a front end built by a bundler that reads CSS imports of packages, such as Vite with `@tailwindcss/vite`.

## 1. The packages

1. Add `@verstat/ui`, `@verstat/i18n` and `@verstat/values` to the front end as dependencies, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/ui@<version> @verstat/i18n@<version> @verstat/values@<version>`, or the same with the project's package manager. The kit depends on the other two, and the front end calls them directly: it sets up its languages with `@verstat/i18n` and writes its dates and money with the types of `@verstat/values`. All `@verstat` packages of a project stay at one exact version; where `@verstat/method` is installed, `verstat check` fails otherwise. The first version of the three on npm is 0.1.2: a project on an earlier version of Verstat updates first, by `node_modules/@verstat/method/docs/update.md`.
2. The other two are in the project now, and the rest of their installation is in their own procedures. Go through them before the next step: `node_modules/@verstat/values/docs/install.md`, then `node_modules/@verstat/i18n/docs/install.md`.
3. React 19, Tailwind CSS 4.1 or a later 4, i18next 26, react-i18next 17 and zod 4 come from the front end: they are peer dependencies, because a front end must have one copy of each, which the kit shares with it. The procedures of the other two add i18next, react-i18next and zod. Add the rest that the front end doesn't have, each at its major: `pnpm add tailwindcss@4 @tailwindcss/vite@4`. Update Tailwind 4.0 first: it doesn't know the variant `pointer-coarse:`, and leaves those styles of the kit out without an error, such as the larger thumbs of `RangeSlider` on a touch screen.
4. The package is made of ES modules with their types. TypeScript finds them with `"moduleResolution": "bundler"` or `"nodenext"` in the project's `tsconfig.json`. With `exactOptionalPropertyTypes` on, leave an optional property of the kit out where there is no value: an explicit `undefined` is an error of types.
5. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/ui/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads the rules of styling; where `@verstat/method` is installed, `verstat check` fails without the line. The digests of `@verstat/i18n` and `@verstat/values` come with their own procedures.

## 2. The styles

The product's own CSS is the root of the build of its styles, and Tailwind comes from it, before the kit:

```css
@import "tailwindcss";
@import "@verstat/ui/globals.css";

/* The color of the product, from which the kit derives both themes, and the font if it has its own. */
:root {
  --md-brand: #8a5100;
  --font-sans: "Inter Variable", system-ui, sans-serif;
}
```

- The kit's CSS brings its tokens, its light and dark themes, the font Onest, the styles of its chart and its animations, and tells Tailwind where its classes are. Tailwind finds the classes of the product's own sources itself; a source outside the front end, such as a package of the product's monorepo, needs its own `@source` line here.
- The dark theme follows the class `dark` on `<html>`, which `ThemeProvider` sets. A product that sets a role by hand writes its dark value on `html.dark, .dark`, the kit's own selector of the dark theme: on `.dark` alone they lose to the kit's, whatever the order of the imports.
- The derived colors need Safari 16.4, Chrome or Edge 122, or Firefox 128: an older browser paints none of them, and a window can't be read there.
- The color, the roles and the font: `node_modules/@verstat/ui/docs/ui.md`.

The page itself, `index.html`, takes the whole screen of a phone, its safe areas included:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
```

Without `viewport-fit=cover` the browser gives `env(safe-area-inset-*)` as zero, and no error says so: in an application on the home screen of an iPhone, the bottom navigation of `AppShell` stands on the line of the system gesture, and the swipe up that opens its menu minimizes the application. `AppShell` keeps clear of these areas; so does `StandaloneShell`, for a page outside it, such as a sign-in. A page of the front end's own that takes neither keeps clear itself.

## 3. The words of the kit

Register the kit's dictionary as the namespace `ui` in the front end's call of `setupI18n`: `{ ns: "ui", resources: uiLocales }`, with `uiLocales` from `@verstat/ui`. The kit ships it for Ukrainian, English and Russian; for another language of the product, bring a dictionary of `ui` for it, translated from `uiLocales.en`. The names of languages, countries, months and days come from `Intl` in any language.

## 4. What the product declares

The kit has no values of a product: the product declares them once, where the front end starts.

1. Its brand, by `configureBrand({ name, logo, storagePrefix })`: the name, the logo, and the prefix of the keys the kit keeps in `localStorage`. The logo is the product's own, shown as it is: a full form and a compact one, each with a picture for the light theme and one for the dark, of any format and proportions, `node_modules/@verstat/ui/docs/components/logo.md`. A product that has only a one-color mark gives `mark` instead, and the kit writes the name beside it; without either, the logo is the name alone.
2. Its time zone, by `DateFormatterProvider` around the application, with `timeZone`: every picker of dates and times, and the hook `useDateFormatter`, work in it. Set it when the dates belong to somebody, such as a tenant or a business: without it the kit takes the time zone of each person's device, and no error reminds of it. A product whose dates belong to the person at the device needs neither `timeZone` nor the provider. The language comes from i18n.
3. Its currency, by `MoneyFormatterProvider` with `currency`, if the front end shows money: `useMoneyFormatter` throws without it.
4. Its countries, by `configurePhoneInput({ countries })`, if it has a phone number to enter: the countries come first in the list, and the first of them is the default. `PhoneInput` throws without a country.
5. If the product wants its own short labels of languages instead of their codes, `configureLanguageToggle({ shortLabels })`.
6. If the product wants another answer to a press than a wave of medium strength, `configurePress({ effect, strength })`: `node_modules/@verstat/ui/docs/press.md`.
7. If the product wants its skeletons to move in another way than to breathe, `configureSkeleton({ motion })`: `node_modules/@verstat/ui/docs/components/skeleton.md`.
8. The providers the components it uses ask for: `EnvironmentProvider` at the root, for `AppShell`, for every component that takes another form on a phone — `Select`, `ColorPicker`, `PhoneInput`, the pickers, `DialogShell` and `FormShell`, `PreviewShell`, `ConfirmProvider` — and for the hooks of the environment, which all throw without it. It also puts the layout mode on the root of the document, where the styles of the kit read it, and the project does nothing else for them: without the provider, the styles keep the values of a phone, `node_modules/@verstat/ui/docs/environment.md`. `ThemeProvider` for the themes; `ConfirmProvider` for `useConfirm` and `ToastProvider` for `useToast`, inside `EnvironmentProvider` and above the shell.

How each of them is used: `node_modules/@verstat/ui/docs/ui.md`.

## 5. Check

1. Build the front end and open it: a screen with a component of the kit has its styles, in the light and the dark theme, and its words come in the language of the interface. With `AppShell`, look at it at the width of a phone too: the page scrolls under the header and the bottom navigation, and nothing a screen sticks to its top or bottom goes under them, `node_modules/@verstat/ui/docs/components/app-shell.md`.
2. Run the project's type check, its lint and its tests. A test of a component of the kit needs a DOM, such as `happy-dom` or `jsdom`, and the providers the component asks for: one that takes another form on a phone needs an `EnvironmentProvider` above it, or a state given through `EnvironmentContext`, `node_modules/@verstat/ui/docs/environment.md`.
