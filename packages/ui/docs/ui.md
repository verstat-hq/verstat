---
type: module
description: What @verstat/ui gives and how a front end uses it — the components and the shell of an application, with what the frame of its navigation draws itself, a typical assembly of the four slots a product fills and the rule of five modules in a workspace; the themes and semantic tokens on Tailwind CSS 4, with the rules of styling a product by the roles, the one color a product gives and the reference of every role, size, shadow and motion, and the focus and the cursor, which come by themselves; the kit's dictionary, the formatters of dates and money, the providers the components need, and what the product declares for the kit, such as its brand, time zone, currency, countries and labels of languages. Read before you build a screen or the navigation of an application on the kit, or style one.
related: [node_modules/@verstat/ui/docs/install.md, node_modules/@verstat/ui/docs/choosing.md, node_modules/@verstat/ui/docs/pickers.md, node_modules/@verstat/ui/docs/icons.md, node_modules/@verstat/ui/docs/environment.md]
---

# @verstat/ui

The React kit of Verstat: the components of an interface and the shell of an application, with a look of its own on the roles of Material Design 3, on Tailwind CSS 4, Radix UI and class-variance-authority, with the font Onest. It knows no product: the time zone, the currency, the countries, the brand and the palette come from the product.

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
| its brand | `configureBrand({ name, suffix?, logo?, mark?, storagePrefix })`, once at the start: `logo` is its own logo, shown as it is, `mark` a one-color mark beside the name, `node_modules/@verstat/ui/docs/components/logo.md` | `Logo`, the sidebar, the prompt of an update; the keys of `localStorage` |
| its time zone | `<DateFormatterProvider timeZone="Europe/Kyiv">` around the application | the pickers of dates and times, `CalendarGrid`, `useDateFormatter`; without it they work in the time zone of the device: "Dates", below |
| its currency | `<MoneyFormatterProvider currency="UAH">` | `useMoneyFormatter`; it throws without it |
| its countries of a phone number | `configurePhoneInput({ countries: ["UA", "PL"] })`, once at the start | `PhoneInput`: these countries come first, and the first is the default; without a country it throws |
| its short labels of languages | `configureLanguageToggle({ shortLabels: { uk: "UA" } })`, optional | `LanguageToggle`: without them, the code in capitals, such as `UK` |
| how it answers a press | `configurePress({ effect, strength })`, optional, once at the start: `"wave"`, `"fill"` or `"squeeze"`, and `"soft"`, `"medium"` or `"strong"` | everything that is pressed: without it, a wave of medium strength, `node_modules/@verstat/ui/docs/press.md` |
| how a skeleton moves | `configureSkeleton({ motion })`, optional, once at the start: `"breathe"`, `"gleam"` or `"still"` | every skeleton, those of `Table`, `VirtualList` and `PreviewShell` too: without it, they breathe, `node_modules/@verstat/ui/docs/components/skeleton.md` |
| its color and font | `--md-brand`, one color, and `--font-sans` in its own CSS, after the kit's | every component |

The kit has no value of a market by default: it would be wrong for every other market. Without a currency or a country, an error names what to declare. Without a time zone, there is no error: the kit takes the zone of the device. The language comes from i18n: the providers of dates and money take the language of the interface when they are given no `locale`. With no language from i18n either, they write in the language of the runtime, as `Intl` does when it is given none, rather than throw.

Other providers, for the components that need them:

- `EnvironmentProvider`, at the root of the application: `AppShell` and every component that takes another form on a phone go by its layout mode, and throw without it — `Select`, `ColorPicker`, `PhoneInput`, the pickers that open a panel and `PickerWrapper`, `DateTimeRangePicker`, `DialogShell` and `FormShell`, `PreviewShell`, `ConfirmProvider` — and so do the hooks of the environment: `node_modules/@verstat/ui/docs/environment.md`;
- `ThemeProvider` for the themes and `ThemeToggle`;
- `ConfirmProvider` for `useConfirm`, inside `EnvironmentProvider`;
- `ToastProvider` for `useToast`, inside `EnvironmentProvider` and above the shell: `node_modules/@verstat/ui/docs/components/toast.md`.

## The navigation of an application

`AppShell` is the navigation of an application: `node_modules/@verstat/ui/docs/components/app-shell.md`. The kit keeps its frame, which a product doesn't build again:

- the logo of the brand, from `configureBrand`, at the top of the side panel, and its compact form in the rail;
- the tree of workspaces, modules and tabs, from the items the product gives: in the side panel, and in the tabs and the bottom navigation of a phone;
- the collapse of the side panel into a rail of icons, with its state kept;
- the header of a phone, with ☰ and the label of the section, and its system menu, which ☰, the handle and the swipe up open, with the buttons of the workspaces at its bottom when there are two or more.

Everything else is the product's, in four slots, named by their places: `sidebarTop`, under the logo; `sidebarBottom`, above the button that collapses the side panel; `systemMenuContent`, the content of the system menu, above the buttons of the workspaces; and `mobileHeaderTrailing`, the right part of the header of a phone. The frame draws no switch of the theme or of the language, no search, no button of whoever has signed in and no version. The kit has the parts for the most common of them: `UserMenu`, `LanguageToggle` and `ThemeToggle`.

### A typical assembly

A switcher of the branches of a company at the top of the side panel and in the menu; whoever has signed in, with the account and the signing out, and the switches of the language and the theme at the bottom of the side panel and in the menu, in their compact forms when the panel is collapsed; the button of a search in the right part of the header of a phone:

```tsx
import { AppShell, cn, LanguageToggle, ThemeToggle, UserMenu } from "@verstat/ui";
// The product's own: a switcher of a branch, a search, and what stands in the menu of a person.
import { BranchSwitcher, SearchButton, userItems } from "./navigation";

function InterfaceSwitches({ column = false }: { column?: boolean }) {
  return (
    <div className={cn("flex gap-1.5", column && "flex-col items-center")}>
      <LanguageToggle
        variant={column ? "icon" : "full"}
        className={column ? undefined : "flex-1 justify-start"}
      />
      <ThemeToggle variant="icon" />
    </div>
  );
}

<AppShell
  workspaces={workspaces}
  activeWorkspaceId={workspaceId}
  activeModuleId={moduleId}
  activeTabId={tabId}
  onSelectWorkspace={openWorkspace}
  onSelectModule={openModule}
  sidebarTop={({ collapsed }) => <BranchSwitcher compact={collapsed} />}
  sidebarBottom={({ collapsed }) => (
    <div className="flex flex-col gap-2">
      <UserMenu name={user.name} caption={user.email} items={userItems()} collapsed={collapsed} />
      <InterfaceSwitches column={collapsed} />
    </div>
  )}
  systemMenuContent={({ close }) => (
    <div className="flex flex-col gap-3">
      {/* An item that opens the account closes the system menu first */}
      <UserMenu name={user.name} caption={user.email} items={userItems(close)} />
      <BranchSwitcher />
      <InterfaceSwitches />
    </div>
  )}
  mobileHeaderTrailing={<SearchButton />}
>
  <Outlet />
</AppShell>
```

- **A slot of the side panel that is a function** gets `{ collapsed }`: in the rail, about 72 px wide, it draws a compact form, an icon in place of a name, or `null`. A node is drawn as it is in both states, the rail too.
- **The content of the menu that is a function** gets `{ close }`: an item that leads elsewhere, such as the one that opens the account, closes the menu by it. The menu doesn't close by itself when its content is pressed.
- **The language by its name, the theme by its icon.** In a row, `LanguageToggle` shows the name of the current language and takes the free width, and `ThemeToggle` stands after it as an icon: a globe alone doesn't say which language is on, while a sun or a moon says which theme is. In the rail, both are icons, one under the other.
- **Only what the product has.** A product with one theme puts no `ThemeToggle`, and `LanguageToggle` draws nothing with one language; a product that searches nothing puts no button of a search.
- **The frame isn't built twice:** no logo, no list of modules, no button of a collapse and no switcher of workspaces in a slot — the frame draws them.

### Five modules in a workspace

Every session of a project that installs the kit reads this rule in its digest, `node_modules/@verstat/ui/AGENTS.md`. Here it is in full.

- **Don't give a workspace of `AppShell` more than five modules.** The bottom navigation of a phone shows the first five, and nothing else on a phone offers the rest: the sixth module is out of reach on a phone, while the side panel of a wide screen shows it, so whoever develops on a wide screen sees the loss last.
- **The shell says it at once:** in development it writes an error to the console for every workspace with more than five modules, naming it, in either layout. It still shows five at the bottom of a phone, and cuts nothing from the tree.
- **How a project keeps within five is its own decision.** The kit says that more than five can't be, and leaves the way to the project.

## Styles

The product's CSS imports Tailwind, then the kit's CSS, then its own palette:

```css
@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "./palette.css";
```

### Semantic tokens

Every component is styled by semantic tokens, never by raw colors or pixel sizes, so that the palette of a product and the dark theme reach it:

- **Colors** are roles, named after Material Design 3: `bg-ground` for the page and `bg-surface` for a panel on it, with `text-on-surface`; `bg-primary` with `text-on-primary`; `border-outline-variant` for a divider; `error`, `success`, `warning` and `info` with their containers; `bg-scrim` under an overlay; `bg-paper` and `text-ink` for what leaves the application as a picture or on paper, the same in both themes.
- **Radii** are roles too: `rounded-control` for what is entered or pressed (`Button`, `Input`, `Select`, `PhoneInput`), `rounded-container` for surfaces and containers (`Card`, `Modal`, `BottomSheet`, `Alert`), `rounded-menu` for a menu around its rows (`Popover`, the list of `Select`), `rounded-compact` for small plates (`Chip`, `Tooltip`, the box of `Checkbox`), `rounded-pill` for circles, dots and pills (`Radio`, `Badge`, `Switch`).
- **Shadows** say how high a thing lies: `shadow-panel` on the page, `shadow-menu` over what is there, `shadow-window` over everything.
- **Sizes** of a control are three, `h-control-sm`, `h-control` and `h-control-lg`, smaller under a mouse than under a finger by themselves.
- **Text** has six sizes by their use, from `text-page-title` to `text-counter`, and **motion** three durations and two curves.

### The rules of styling

Every session of a project that installs the kit reads the short form of these rules, its digest, `node_modules/@verstat/ui/AGENTS.md`. Here they are in full.

- **Colors only by roles.** A component or a screen of a product writes a color by a role of the kit — `bg-primary`, `text-on-surface`, `border-outline-variant`, `fill-chart-1` — never by its value: no hex such as `#1a73e8`, no `rgb()` or `hsl()`, no raw palette of Tailwind such as `bg-blue-500` or `text-gray-700`, no arbitrary value such as `bg-[#1a73e8]`, and no value in a `style`. A color written by its value stays the same in the dark theme, and doesn't follow the product's palette. A role with an opacity, such as `bg-primary/10`, is a role.
- **The values of colors live only in the product's palette:** its own CSS, imported after the kit's, where they set the roles, such as `--md-primary: #8a5100;`, in both themes.
- **Radii only by roles:** `rounded-control`, `rounded-container`, `rounded-menu`, `rounded-compact` and `rounded-pill`, never a size — no `rounded-md` or `rounded-lg` of the scale beneath them, and no `rounded-[6px]`. A role keeps the same things alike everywhere, and a product may set it.
- **No pressed state of an element's own.** An element of a product that is pressed takes the answer of the kit by `{...pressable(kind)}`, and no `active:` class: `node_modules/@verstat/ui/docs/press.md`.

- **No focus and no cursor of an element's own,** where the kit's will do, and no fading but the kit's: "The focus, the cursor and the disabled", below.

The roles, and what each is for, are below, in the tokens.

### The color and the font of a product

The kit's values are a neutral default, blue and grey, in which no product is recognized. A product brings one color, `--md-brand`, in its own CSS after the kit's, and its font with `--font-sans`:

```css
:root {
  --md-brand: #8a5100;
  --font-sans: "Inter Variable", system-ui, sans-serif;
}
```

The rest is derived from that color, in both themes:

- **the main color,** `primary`, is the brand itself; one too light to carry a white text, such as a yellow, is darkened as far as contrast asks, 4.5 to 1. In the dark theme it is a light tone of the same hue;
- **the quieter ones,** `primary-container` and the roles of `secondary`, take its hue;
- **the ground, the greys, the borders and the shadows** take a trace of the hue of `primary`, so that they don't look foreign beside it;
- **what doesn't follow it:** the tones of a status, `tertiary`, the colors of charts, the paper and the ink. An error is red in every product.

**Any role may be set by hand as well,** where a derived one isn't what a brand asks for. A role set by hand in the light theme needs its value for the dark one too. The kit keeps its dark roles on `html.dark`, stronger than `:root`, so that a product that sets only its light roles still gets the kit's dark ones; so a product writes its own dark roles on the same `html.dark, .dark`, since on `.dark` alone they lose to the kit's, whatever the order of the imports:

```css
:root {
  --md-tertiary: #705575;
  --md-on-tertiary: #ffffff;
}
html.dark,
.dark {
  --md-tertiary: #ddbce0;
  --md-on-tertiary: #3f2844;
}
```

The ground and the greys go by `primary`: a product that sets `--md-primary` by hand moves them with it, while `primary-container` and the color of the dark theme go by `--md-brand`, so set the brand first.

**The browsers.** A role derived from another is written in relative colors of CSS, `oklch(from …)`, which the kit needs from Safari 16.4, as Tailwind CSS 4 does, Chrome and Edge 122 and Firefox 128. An older browser paints no derived color: panels, windows and the main button have no ground, and an open window can't be read over the page. A script that reads a role by `getComputedStyle` gets a color, not a formula: the kit registers the derived roles with `@property`.

The engine of Safari before 18 can hang while it paints `primary` of the light theme, if a channel of the brand is 0 or 255, as in `#ffd400`. It was seen only in the build of that engine for Linux, and wasn't tried on an iPhone. If a page of the product hangs in such a Safari, set `--md-primary` by hand to a hex value, dark enough for a white text.

**A font of its own is the product's to load,** such as `@import "@fontsource-variable/inter";`. The kit's weights go with it: `font-medium` is 400, `font-semibold` 500 and `font-bold` 600, lighter than those of Tailwind, as Onest looks heavier than most fonts at the same number. A product whose font looks too light with them sets its own, after the kit's CSS:

```css
@theme {
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
}
```

**A second font for titles** goes into `--font-title`, which is `--font-sans` until a product sets it: the titles of the kit's pages and windows take it by the class `font-title`.

### The dark theme

`ThemeProvider` keeps the theme, light or dark, and sets the class `dark` on `<html>`; `ThemeToggle` switches it. An application opens with the theme the person has chosen; until they choose one, with `defaultTheme` of the provider, if the product gives it, or with the theme of the system. The roles take their dark values under that class, and the variant `dark:` of Tailwind follows the same class, not the setting of the system.

### The tokens

Every role of the kit's CSS, and what a product's palette may set. A role of color is a color of Tailwind, so every utility of color takes it — `bg-<role>`, `text-<role>`, `border-<role>`, `fill-<role>`, `stroke-<role>`, `ring-<role>` — and its value comes from the variable `--md-<role>`, which the kit sets in both themes and a product overrides.

**The brand,** `--md-brand`, is the one color a product gives. It is a value the roles are counted from, not a role: no class takes it.

**Colors, 51 roles.** The pairs of Material Design 3: a role, and its `on-` role, the color of text and icons on it; a container is a quieter surface of the same hue, with its own `on-` role.

| Roles | For |
|---|---|
| `ground` | The page: what everything else lies on |
| `surface`, `surface-hover`, `surface-selected` | A panel on the page, such as a card, a table or a window, and a row of it under the pointer and chosen |
| `raised`, `raised-hover` | What floats over a panel, such as a menu, and its row under the pointer. In the light theme it is as white as a panel, and in the dark one a step lighter |
| `toast` | The ground of a toast, dark in both themes. What stands on a toast takes colors for it by itself |
| `track`, `track-chosen` | The track of a segmented switch, and the chosen segment on it |
| `on-surface`, `on-surface-variant` | Text and icons on all of the above: the main, and the secondary |
| `outline`, `outline-variant` | The border of a control, such as a field or a checkbox; dividers and the other borders, the default border of the kit |
| `primary`, `on-primary`, `primary-container`, `on-primary-container` | The main color of the product |
| `secondary`, `on-secondary`, `secondary-container`, `on-secondary-container` | A second, quieter color |
| `tertiary`, `on-tertiary`, `tertiary-container`, `on-tertiary-container` | A third color, for an accent apart from the first two |
| `error`, `on-error`, `error-container`, `on-error-container` | An error |
| `success`, `on-success`, `success-container`, `on-success-container` | A success |
| `warning`, `on-warning`, `warning-container`, `on-warning-container` | A warning, such as a deadline that is close, not something broken |
| `info`, `on-info`, `info-container`, `on-info-container` | An information, neither good nor bad |
| `signal`, `on-signal` | The number on an icon that calls for attention: the same red in both themes |
| `surface-container-lowest`, `surface-container-low`, `surface-container`, `surface-container-high`, `surface-container-highest` | The steps of Material Design 3, for a block inside a panel: `surface-container` and the two after it are greyer than the panel. The last one, with `on-surface-variant`, is the neutral tone of a status |
| `surface-dim`, `surface-bright` | A dimmer and a brighter form of the background |
| `scrim` | The dimming under a modal, a sheet or a panel. Its transparency is in the role, so `bg-scrim` takes no fraction |

**Charts, 12 roles.** The series of `TimeSeriesChart`, `chart-1`, `chart-2`, `chart-3`, `chart-4`, `chart-5` and `chart-6`: a categorical palette in this order, whose neighbors stay apart for color-blind eyes too. The bands of its background, `chart-band-critical`, `chart-band-serious`, `chart-band-warning`, `chart-band-good`, `chart-band-info` and `chart-band-muted`: a scale from bad to above the norm, drawn half-transparent under the series. The keys of the legend take the same roles.

**The paper and the ink,** `paper` and `ink`: white and black in both themes, for what leaves the application as a picture or on paper. The palette doesn't set them.

**Radii, 5 roles,** set by `--md-radius-control`, `--md-radius-container`, `--md-radius-menu`, `--md-radius-compact` and `--md-radius-pill`:

| Class | By default | For |
|---|---|---|
| `rounded-control` | 10 px | What is entered or pressed |
| `rounded-container` | 16 px | Surfaces and containers |
| `rounded-menu` | the control's and 4 px more, 14 px | A menu, and what goes around controls 4 px from its edge |
| `rounded-compact` | 7 px | Small plates: chips, tooltips, the box of a checkbox |
| `rounded-pill` | 9999 px | Circles, dots and pills, whose ends are half-circles |

They are the same on a phone and on a desktop. Beneath the roles lies the scale of Tailwind, from `--radius-xs` to `--radius-full`, which the code of a product doesn't use.

**Shadows, 5 roles,** each set by its `--md-` variable, such as `--md-shadow-panel`, in both themes. Each draws the edge of the thing too, so what has a shadow takes no border.

| Class | For |
|---|---|
| `shadow-panel` | A card or another panel that lies on the page |
| `shadow-menu` | What opens over the page and closes by a press beside it: a menu, a popover, a tooltip, a floating toolbar |
| `shadow-window` | A window over everything: a modal, a side drawer, a bottom sheet |
| `shadow-control` | Not a height but the edge of a control that stands out: an outlined button, the chosen segment, the thumb of a slider |
| `shadow-control-filled` | The same for a filled button |

What is pressed doesn't rise under the pointer: it changes its color.

**The sizes of a control, 3 roles,** set by `--md-control-sm`, `--md-control` and `--md-control-lg`:

| Class | Under a finger | Under a mouse | For |
|---|---|---|---|
| `h-control-sm` | 36 px | 28 px | A control in a dense place: a row, a toolbar |
| `h-control` | 44 px | 36 px | A control, by default |
| `h-control-lg` | 52 px | 44 px | The main action of a screen |

`min-h-*`, `w-*` and `size-*` take them too. What the application is worked with is known by itself: `node_modules/@verstat/ui/docs/environment.md`. For anything else that is smaller under a mouse, there is the variant `mouse:`, as in `py-3 mouse:py-1`.

**What is pressed is at least 44 × 44 px under a finger.** The components of the kit are. An element of your own that is smaller by its design keeps its size, and gets the area from a pseudo-element: `relative before:absolute before:top-1/2 before:left-1/2 before:size-touch before:min-h-full before:min-w-full before:-translate-1/2 before:content-['']`. The step `touch` is 44 px under a finger, and under a mouse the size of the element itself.

**Text, 6 sizes** with their lines and weights:

| Class | By default | For |
|---|---|---|
| `text-page-title` | 28 px on a phone, 24 px on a desktop, set by `--md-text-page-title` | The title of a page |
| `text-window-title` | 18 px | The title of a window |
| `text-card-title` | 16 px | The title of a card or of a section |
| `text-body` | 14 px | Text, and the words of a control |
| `text-caption` | 13 px | A hint, a caption, the head of a column |
| `text-counter` | 12 px | A number in a counter or a badge: the smallest there is |

A field on a phone writes at 16 px, or iOS zooms into it.

**Motion.** Three durations: `duration-quick`, 100 ms, for a change of a color, which `transition-*` has by itself; `duration-near`, 160 ms, for what appears or moves near the pointer, such as a menu or the knob of a switch; `duration-far`, 240 ms, for what crosses the screen, such as a sheet or a side panel. Two curves: `ease-enter` for what comes and what moves, `ease-exit` for what leaves. They are the kit's, not a part of the palette. Whoever asks the system for less motion gets windows, sheets, menus and side panels that only fade, without a move.

**The font,** `--font-sans`: Onest Variable by default, then the font of the system; `--font-title` for titles, the same until a product sets it.

**The disabled look,** `opacity-disabled`, 45%: a button or a mark that is disabled fades to it.

**The former names** still work, and are going away: `shadow-elevation-1` is `shadow-panel`, `-2` and `-3` are `shadow-menu`, `-4` and `-5` are `shadow-window`; `ease-standard`, `ease-emphasized` and their `-decelerate` are `ease-enter`, and their `-accelerate` is `ease-exit`. Don't write them in new code.

### The focus, the cursor and the disabled

The kit's CSS gives the focus and the cursor to everything on the page, what a product builds itself included, so an element of a product writes none of its own. The fading of the disabled is a class:

- **The focus from the keyboard** is one outline, 2 px of `primary`, with a gap of 2 px around what stands by itself. It goes inside where neighbors are close or a scroll would cut it: a cell, an item, a row, a tab, an option. Around a field it lies on its border, and it is red where the field has `aria-invalid`. A slider shows it around its thumb.
- **The cursor** is a hand over everything with `{...pressable(kind)}`, a `select`, a `summary`, a checkbox and a radio, a grabbing hand over the thumb of a slider, and `not-allowed` over anything `disabled` or `aria-disabled`.
- **A disabled field** keeps its value readable: it turns grey, and doesn't fade. A button, and the mark of a checkbox, a radio or a switch, fade by `opacity-disabled`. The components of the kit do it themselves; a button of your own takes `disabled:opacity-disabled`, or it looks enabled.

All of it is in the layer `base` of Tailwind, so a utility on an element wins, such as `outline-none` on a window that has the focus while it is open.

## Dates

`DateFormatterProvider` gives the time zone of whoever the dates belong to, and the language of the interface to every component under it; `useDateFormatter` formats with them, so a screen passes neither:

```tsx
import { DateFormatterProvider, useDateFormatter } from "@verstat/ui";

<DateFormatterProvider timeZone={company.timeZone}>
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

**The time zone that is set holds everywhere under it:** the texts, the today of a calendar and the month it opens on, whatever zone the device is in. The nearest one counts:

1. the `timeZone` of the picker, for its field and everything in its panel;
2. the `timeZone` of the nearest `DateFormatterProvider` that has one: a provider inside another, put there for its `locale` alone, keeps the zone of the outer one;
3. the time zone of the device, where nothing sets another, with a provider or without one.

- **A product whose dates belong to somebody — a company, a tenant, a place — sets their zone.** Nothing reminds it to: without `timeZone` everything works, and each person sees the hours of their own device.
- **A zone that loads with the data** is `undefined` until it comes, and the screen shows the hours of the device in the meantime. Don't draw dates before the zone is there.
- **On a server that draws the pages**, the device is the server: without `timeZone`, the server writes the hours of its own zone, and the browser those of another.

`useDateFormatter().timeZone` is the zone in force, for the functions that take one, such as `todayInZone(timeZone)`.

The types of dates and the functions behind the formatter: `node_modules/@verstat/values/docs/values.md`. The pickers: `node_modules/@verstat/ui/docs/pickers.md`.

## Money

`MoneyFormatterProvider` gives the currency, which belongs to whoever the amounts do, such as a company, and not to an amount; `useMoneyFormatter` formats an amount with it and with the language of the interface:

```tsx
const { formatPrice } = useMoneyFormatter();
<span>{formatPrice(service.price)}</span>; // "800,00 ₴" in Ukrainian, with UAH
```

## Phones

`formatPhone` shows a number kept in E.164, in the same groups as `PhoneInput`: `+380501234567` as `+380 50 123 4567`. The document: `node_modules/@verstat/ui/docs/components/phone-input.md`.

## Reordering by a handle

`useDragOrder` changes the order of rows by dragging a handle, without buttons of arrows: Pointer Events without a library, the same for a mouse and a finger. The order changes live, the caller learns it once, when the row is dropped; near the edge of a scrolled list the list scrolls itself, and from the keyboard the arrows move the row of a focused handle. The props of the handle carry `data-vaul-no-drag`, the mark that vaul, the library of `BottomSheet`, leaves alone: in a sheet, a drag by the handle moves the row and doesn't pull the sheet down, and the caller marks nothing itself.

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
- The week starts on Monday in every language, and the time of day has 24 hours.

## The parts of the kit

- Which component to take by the question you have, and how a screen is put together of them: `node_modules/@verstat/ui/docs/choosing.md`. Read it before you build a screen, a form or a window.
- Every component has its document: `node_modules/@verstat/ui/docs/components/`, such as `node_modules/@verstat/ui/docs/components/button.md`. The map of the package lists them: `node_modules/@verstat/ui/docs/MAP.md`.
- The pickers of dates, times, durations and ranges, and what they share: `node_modules/@verstat/ui/docs/pickers.md`.
- The icons, from `@verstat/ui/icons` only: `node_modules/@verstat/ui/docs/icons.md`.
- The answer to a press, its settings, and how an element of your own gets it: `node_modules/@verstat/ui/docs/press.md`.
- The environment — the kind of device, the orientation, the mode of the layout — and its detectors: `node_modules/@verstat/ui/docs/environment.md`.
