---
type: module
description: The demo of the kit, verstat-demo — an application of an appliance repair workshop built on every component of @verstat/ui, shown on the framework's site at /<version>/demo/ — how it runs, how it is kept up to date with the kit and what of that no test holds, how it gets onto the site, how the page around it and the application talk, how a screen is added, and what its tests hold. Read before adding or changing a screen of the demo, after changing a component of the kit, or when a test of the demo says that a component isn't used.
related: [docs/decisions/0073-test-project-on-the-kit.md, docs/decisions/0045-design-system.md, docs/kit/stands.md, docs/kit/making-a-component.md, site/README.md]
---

# The demo of the kit

A small application of a workshop that repairs appliances: orders, a calendar of visits, clients, a stock of parts, reports and settings, in English, Ukrainian and Russian. It has no backend, and its data are made up; they come after 0.7 s, as from a server. It is a private package, and isn't published to npm.

The stands of the site show each component alone; the demo shows them at work together. It uses every component of the kit, on the kit of the repository.

## Running

- `pnpm --filter verstat-demo dev` — the page and the application, on port 5190. The links of the site in development lead there.
- `pnpm --filter verstat-demo build` — the build, in `demo/dist/`. Everything is static, with relative addresses and no network: any server of files shows it, from any directory; a sandbox without an origin of its own also needs the server to send `Access-Control-Allow-Origin`. `index.html` is the page around the application, `app.html` the application by itself.
- `pnpm --filter verstat-demo test` and `pnpm --filter verstat-demo check` — the tests and the types.

The kit is taken by its entry, from `packages/ui/dist`: after a change to the kit, run `pnpm --filter @verstat/ui build`.

## Keeping it up to date

The demo changes with the kit, in the same commit. The gate stops a change of the kit that the demo doesn't follow, as far as a test can see it: a component, a hook or a part of a component without a use, a property that is gone or has another type, a screen that doesn't open. The rest is seen by whoever changes the kit:

- **A new property, variant or state** of a component the demo has already: use it where a workshop would. Where it wouldn't, leave it to the stand.
- **A changed look or behavior:** open the screens the component stands on, on a desktop and on a phone, in both themes. `git grep "<Name" demo/src/app` finds them.
- **A new component:** find a place where a workshop needs it, not a shelf to put it on.

Nothing is done by hand to show it. The build of the site takes the build of the demo into itself, `site/scripts/build-version.ts`, so the demo of `main` is on the site at `/next/demo/` after every push to `main`, and the demo of a release at `/<version>/demo/` for good ([the site](../site/README.md)). The page says which build it is, beside the name of the kit: the version of a release, or `next` with the commit. To compare the looks of two releases, open the demo of each.

## The page and the application

`src/frame/` is the page: a line with the name of the build, the size of a phone or the whole window, what the records are like, the color of the product and the theme. The application lies under it in an `iframe`, so that it has a width of its own, by which the kit chooses the layout.

They talk only by messages, `src/app/bridge.ts`, because the page may be shown in a sandbox where one can't look into the other. The page tells the application the theme, the language, the color of the product, the address and what the records are like; the application tells the page what a person has changed in it. A color of the product sets `--md-brand`. The language is that of the browser, or English where the demo doesn't have it, until a person chooses another.

## The application

- `src/app/data/` — the sample data. They are the same at each start, but count from the real today, because the periods of the kit, such as "this week", do too.
- `src/app/data/records.tsx` — reading them, as from a server. "Data" of the page holds the records of every screen at a state: being read, read again, absent or failed. A screen with records takes its state from `useRecords`, and shows each of them.
- `src/app/shell/` — the shell, the navigation and the header of a screen, and `Entry.tsx`, the page before the application, `#/entry`, where a person says who they are: there is no password. `src/app/route.ts` — the address, and windows that open by it.
- `src/app/orders/`, `calendar/`, `clients/`, `stock/`, `reports/`, `settings/` — the screens.
- `src/app/look.ts` — the classes of what the kit has no component for: a panel, a title of a page, the list of a phone. A screen takes them from `LOOK`.
- `src/i18n/` — the dictionaries, a file for each module. `records.json` holds the texts of the sample data, as lists.

A screen is added in the directory of its module, with its place in `src/app/shell/nav.ts` and `Shell.tsx`, its texts in all three languages, and its address in `src/app/screens.test.tsx`; if it reads records of its own, in `WITH_RECORDS` there too.

## What the tests hold

- `src/coverage.test.ts` — the application imports every component and every hook that the kit exports, and uses every part of a compound one, such as `Card.Footer`. A component that another one draws by itself, such as `PreviewActionBar` in `PreviewShell`, counts by the one that draws it: `DRAWN_BY` in the test names them.
- `src/app/screens.test.tsx` — every address opens in each language with no error, and its records come; and in every state of the records, where the screens that have some show it.
- `src/i18n/keys.test.ts` — the languages have the same keys, in camelCase.

How it looks is seen only in a browser: in both themes, on a computer and on a phone.
