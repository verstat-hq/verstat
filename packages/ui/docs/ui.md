---
type: module
description: What @verstat/ui gives and how a front end uses it — the components and the shell of an application, the themes and semantic tokens on Tailwind CSS 4, the kit's dictionary, the formatters of dates and money, and what the product declares for the kit, such as its brand, time zone, currency, countries and labels of languages. Read before you build a screen on the kit, or style one.
related: [node_modules/@verstat/ui/docs/install.md, node_modules/@verstat/ui/docs/pickers.md, node_modules/@verstat/ui/docs/icons.md, node_modules/@verstat/ui/docs/environment.md]
---

# @verstat/ui

The React kit of Verstat: the components of an interface and the shell of an application, in the spirit of Material Design 3, on Tailwind CSS 4, Radix UI and class-variance-authority, with the font Nunito Sans. It knows no product: the time zone, the currency, the countries, the brand and the palette come from the product.

```tsx
import { Button, DatePicker, Input } from "@verstat/ui";
import { Phone } from "@verstat/ui/icons";
```

Installing the kit, with its styles and its dictionary: `node_modules/@verstat/ui/docs/install.md`.

## The boundary of the kit

- It gives the shell of an application and every basic component, the complex ones included, such as the pickers of dates, the table and the chart.
- It never knows models, entities, a backend, a session, a tenant or permissions: it gets its data through props, and gives events out. A component that loads its data or knows a model lives above the kit, in the code that passes the data in.

## What the product declares

| What | How | Who needs it |
|---|---|---|
| its brand | `configureBrand({ name, suffix?, mark?, storagePrefix })`, once at the start | `Logo`, the sidebar, the system menu, the prompt of an update; the keys of `localStorage` |
| its time zone | `<DateFormatterProvider timeZone="Europe/Kyiv">` around the application | the pickers of dates and times, `CalendarGrid`, `useDateFormatter`; they throw without it |
| its currency | `<MoneyFormatterProvider currency="UAH">` | `useMoneyFormatter`; it throws without it |
| its countries of a phone number | `configurePhoneInput({ countries: ["UA", "PL"] })`, once at the start | `PhoneInput`: these countries come first, and the first is the default; without a country it throws |
| its short labels of languages | `configureLanguageToggle({ shortLabels: { uk: "UA" } })`, optional | `LanguageToggle`: without them, the code in capitals, such as `UK` |
| its palette and font | the roles `--md-*` and `--font-sans` in its own CSS, after the kit's | every component |

The kit has no default of any of these values: a value of one market by default would be wrong for every other one, and an error that names what to declare is found at once. The language comes from i18n: the providers of dates and money take the language of the interface when they are given no `locale`. With no language from i18n either, they write in the language of the runtime, as `Intl` does when it is given none, rather than throw.

Other providers, for the components that need them: `ThemeProvider` for the themes and `ThemeToggle`, `EnvironmentProvider` for `AppShell` and the hooks of the environment, `ConfirmProvider` for `useConfirm`.

## Styles

The product's CSS imports Tailwind, then the kit's CSS, then its own palette:

```css
@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "./palette.css";
```

### Semantic tokens

Every component is styled by semantic tokens, never by raw colors or pixel sizes, so that the palette of a product and the dark theme reach it:

- **Colors** are roles of Material Design 3: `bg-primary` with `text-on-primary`, `bg-surface-container` with `text-on-surface`, `border-outline-variant`, and `error`, `success`, `warning` with their containers; `bg-scrim` under an overlay; `bg-paper` and `text-ink` for what leaves the application as a picture or on paper, the same in both themes.
- **Radii** are roles too: `rounded-control` for what is entered or pressed (`Button`, `Input`, `Select`, `Switch`, `PhoneInput`), `rounded-container` for surfaces and containers (`Card`, `Modal`, `BottomSheet`, `Alert`, `Popover`), `rounded-compact` for badges, chips and tooltips (`Badge`, `Chip`, `Tooltip`), `rounded-pill` for circles and dots. The kit sets them for a phone and a desktop in its CSS.
- **Shadows** are `shadow-elevation-1` to `shadow-elevation-5`; **motion** takes the curves `ease-standard` and `ease-emphasized` with their variants.

### The palette and the font of a product

The kit's values are a neutral default, blue and grey, in which no product is recognized. A product overrides the roles in its own CSS, after the kit's, in both themes, and its font with `--font-sans`:

```css
:root {
  --md-primary: #8a5100;
  --md-on-primary: #ffffff;
}
.dark {
  --md-primary: #ffb870;
  --md-on-primary: #4a2800;
}
:root {
  --font-sans: "Inter Variable", system-ui, sans-serif;
}
```

A font of its own is the product's to load, such as `@import "@fontsource-variable/inter";`.

### The dark theme

`ThemeProvider` keeps the theme, light or dark, and sets the class `dark` on `<html>`; `ThemeToggle` switches it. The roles take their dark values under that class, and the variant `dark:` of Tailwind follows the same class, not the setting of the system.

## Dates

`DateFormatterProvider` gives the time zone of whoever the dates belong to, the tenant, and the language of the interface to every component under it; `useDateFormatter` formats with them, so a screen passes neither:

```tsx
import { DateFormatterProvider, useDateFormatter } from "@verstat/ui";

<DateFormatterProvider timeZone={tenant.timeZone}>
  <App />
</DateFormatterProvider>;

function RecordCard({ record }: { record: { startsAt: IsoDateTime; createdAt: IsoDateTime } }) {
  const { formatDate, formatTime, formatRelative } = useDateFormatter();
  return (
    <div>
      <span>{formatDate(record.startsAt)}</span>
      <span>{formatTime(record.startsAt)}</span>
      <span>{formatRelative(record.createdAt)}</span>
    </div>
  );
}
```

The types of dates and the functions behind the formatter: `node_modules/@verstat/values/docs/values.md`. The pickers: `node_modules/@verstat/ui/docs/pickers.md`.

## Money

`MoneyFormatterProvider` gives the currency, which belongs to the tenant, not to an amount; `useMoneyFormatter` formats an amount with it and with the language of the interface:

```tsx
const { formatPrice } = useMoneyFormatter();
<span>{formatPrice(service.price)}</span>; // "800,00 ₴" in Ukrainian, with UAH
```

## Reordering by a handle

`useDragOrder` changes the order of rows by dragging a handle, without buttons of arrows: Pointer Events without a library, the same for a mouse and a finger. The order changes live, the caller learns it once, when the row is dropped; near the edge of a scrolled list the list scrolls itself, and from the keyboard the arrows move the row of a focused handle.

```tsx
const drag = useDragOrder(rows, (ids) => save(ids));

{drag.items.map((row) => (
  <li key={row.id} ref={drag.rowRef(row.id)}>
    <IconButton icon={GripVertical} label={t("drag")} {...drag.handleProps(row.id)} />
    {row.title}
  </li>
))}
```

## Words and languages

- The words of the kit — placeholders, titles, the labels of screen readers, the screen of an error — live in its namespace `ui`, a section for each component, such as `datePicker` for `DatePicker`. The product registers `uiLocales` in `setupI18n`; the kit reads no namespace of the application.
- The kit ships its dictionary in Ukrainian, English and Russian. For another language, the product brings a dictionary of `ui` itself.
- What the platform knows comes from `Intl`, in any language: the names of languages in `LanguageToggle`, each in itself; the names of countries in `PhoneInput`, in the language of the interface; the months and days of the calendar; and the units of a duration in `DurationPicker`, through `@verstat/values`.
- `LanguageToggle` lists the languages that the product declared in `setupI18n`, and isn't drawn for one language. The choice is remembered by the detector of i18next.
- The week starts on Monday in every language, and the time of day has 24 hours: formats of one market, which open when another market needs them.

## The parts of the kit

- Every component has its document: `node_modules/@verstat/ui/docs/components/`, such as `node_modules/@verstat/ui/docs/components/button.md`. The map of the package lists them: `node_modules/@verstat/ui/docs/MAP.md`.
- The pickers of dates, times, durations and ranges, and what they share: `node_modules/@verstat/ui/docs/pickers.md`.
- The icons, from `@verstat/ui/icons` only: `node_modules/@verstat/ui/docs/icons.md`.
- The environment — the kind of device, the orientation, the mode of the layout — and its detectors: `node_modules/@verstat/ui/docs/environment.md`.
