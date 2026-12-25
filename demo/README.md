---
type: module
description: The demo of the kit, verstat-demo — an application of an appliance repair workshop built on every component of @verstat/ui, and a page that shows it on the kit of 0.2.0 and on the kit of the repository, with a switch and a curtain between them — how it runs, how one source is built on two kits, how the page and the applications talk, how a screen is added, and what its tests hold. Read before adding or changing a screen of the demo, when its test says that a component of the kit isn't used, or to compare the old look of the kit with the new one.
related: [docs/decisions/0068-test-project-on-the-kit.md, docs/decisions/0045-design-system.md, docs/kit/stands.md, site/README.md]
---

# The demo of the kit

A small application of a workshop that repairs appliances: orders, a calendar of visits, clients, a stock of parts, reports and settings, in Russian, Ukrainian and English. It has no backend, and its data are made up. It is a private package, and isn't published.

The stands of the site show each component alone; the demo shows them at work together. It uses every component of the kit, and the same source is built twice: on `@verstat/ui` 0.2.0, a release with the old look, and on the kit of the repository. A page around the two builds switches between them.

## Running

- `pnpm --filter verstat-demo build` — both builds and the page around them, in `demo/dist/`. Everything is static, with relative addresses and no network: any server of files shows it, from any directory; a sandbox without an origin of its own also needs the server to send `Access-Control-Allow-Origin`. `index.html` is the page with the switch; `new.html` and `old.html` are the applications by themselves.
- `pnpm --filter verstat-demo dev` — the page and the application on the kit of the repository, on port 5190. `pnpm --filter verstat-demo dev:old` beside it serves the application on the old kit, on port 5191; without it the page shows only the new one.
- `pnpm --filter verstat-demo test` and `pnpm --filter verstat-demo check` — the tests and the types.

The kit is taken by its entry, from `packages/ui/dist`: after a change to the kit, run `pnpm --filter @verstat/ui build`.

## One source on two kits

- The old kit is installed beside the new one under another name: `"verstat-ui-old": "npm:@verstat/ui@0.2.0"`. In the mode `old`, `vite.config.ts` gives it to everything that imports `@verstat/ui`.
- The styles differ too, so each build has its own entry: `src/main.new.ts` with `src/styles.css`, and `src/main.old.ts` with `src/styles.old.css`.
- What the two kits do in different ways lives in one module, `#kit-look`: `src/kit-look.ts` for the new kit and `src/kit-look.old.ts` for the old one — the classes of text and of panels, the tones of a badge and an alert, the role that a color of the product sets. A screen takes these from `LOOK`, `badgeTone`, `alertVariant` and `applyBrand`, and never asks which kit it is on.
- The types are checked against the new kit. A new property that the old kit doesn't know is ignored by it, or goes through `#kit-look`.

## The page and the applications

`src/frame/` is the page: the two applications lie one over the other in two `iframe`s, both alive, so a switch is instant and loses no place. Under the curtain the old kit is on the left and the new one on the right.

They talk only by messages, `src/app/bridge.ts`, because the page may be shown in a sandbox where one can't look into the other. The page tells both the theme, the language, the color of the product and the address; an application tells the page what a person has changed in it, and the page repeats it to the other one. The address holds the open window and the filters too, such as `#/orders?open=1021` or `#/orders?filters=1`, so both show the same. A color of the product sets `--md-brand` on the new kit and `--md-primary` on the old one, which derived nothing from it. The changes of the data aren't shared: an order deleted in one application stays in the other.

## The application

- `src/app/data/` — the sample data. They are the same at each start, but count from the real today, because the periods of the kit, such as "this week", do too.
- `src/app/shell/` — the shell, the navigation and the header of a screen. `src/app/route.ts` — the address, and windows that open by it.
- `src/app/orders/`, `calendar/`, `clients/`, `stock/`, `reports/`, `settings/` — the screens.
- `src/i18n/` — the dictionaries, a file for each module. `records.json` holds the texts of the sample data, as lists.

A screen is added in the directory of its module, with its place in `src/app/shell/nav.ts` and `Shell.tsx`, its texts in all three languages, and its address in `src/app/screens.test.tsx`.

## What the tests hold

- `src/coverage.test.ts` — the application imports every component and every hook that the kit exports, and uses every part of a compound one, such as `Card.Footer`. A component added to the kit fails here until the demo has a use for it: find a place where a workshop needs it, not a shelf to put it on.
- `src/app/screens.test.tsx` — every address opens in each language with no error, on the new kit.
- `src/i18n/keys.test.ts` — the languages have the same keys, in camelCase.

How it looks is seen only in a browser: on both kits, in both themes, on a computer and on a phone.
