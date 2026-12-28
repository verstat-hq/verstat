---
type: guide
description: How the agent adds @verstat/dataset to a React application — what the project needs before it, the kit and the data of a front end, the package at the exact version of the project's other Verstat packages, the import of the digest of its rules, the line of its styles, its dictionary, DatasetProvider with the previews, the selects and the address of the page, an application without React Router, how to check that it works, and the line of Vitest that tests under React Router need, or they fail with "useLocation() may be used only in the context of a Router component". Read when the user asks to show records with filters, sorting and groups, or before you install @verstat/collection.
related: [node_modules/@verstat/dataset/docs/dataset.md, node_modules/@verstat/dataset/docs/address.md, node_modules/@verstat/dataset/docs/previews.md, node_modules/@verstat/ui/docs/install.md, node_modules/@verstat/api-client/docs/install.md, node_modules/@verstat/contract/docs/install.md]
---

# Installing @verstat/dataset in an application

`@verstat/dataset` prepares records to be shown: joins them, filters, sorts, groups and totals them. For a table and a list that are ready, the application takes `@verstat/collection` too, which stands on this package: first go through this procedure, then through `node_modules/@verstat/collection/docs/install.md`.

## 1. The package

1. It stands on four other packages. Go through the procedures of those that the application doesn't have: `node_modules/@verstat/ui/docs/install.md`, the kit with `@verstat/i18n` and Tailwind CSS; `node_modules/@verstat/api-client/docs/install.md`, the data of a front end with `@verstat/contract`.
2. Add it to the application as a dependency, not a development dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/dataset@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version; where `@verstat/method` is installed, `verstat check` fails otherwise. When the project's version of Verstat is older than the first release of this package, update the project first, by `node_modules/@verstat/method/docs/update.md`.
3. `react` 19 and zod 4, at least 4.4.3, come from the application: they are peer dependencies, because an application must have one copy of each. `react-router` 7 is an optional one: only the entry `@verstat/dataset/react-router` needs it.
4. The package is ES modules with their types. TypeScript finds them with `"moduleResolution": "bundler"` or `"nodenext"`, and `"strict": true` is needed for the types of the models.
5. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/dataset/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads where the readings of a component go, and where a projection is declared; where `@verstat/method` is installed, `verstat check` fails without the line.

## 2. The application

1. **The styles.** One line in the product's own CSS, after Tailwind and the kit:

   ```css
   @import "tailwindcss";
   @import "@verstat/ui/globals.css";
   @import "@verstat/dataset/styles.css";
   ```

   Without it the panels of the filters lose the classes that nothing else in the product uses, and no error says so.
2. **The words.** Register the dictionary in `setupI18n`, beside that of the kit: `{ ns: DATASET_NAMESPACE, resources: datasetLocales }`, both from `@verstat/dataset`. It comes in Ukrainian, English and Russian; for another language of the product, bring a dictionary translated from `datasetLocales.en`.
3. **The providers.** `EnvironmentProvider` and `ConfirmProvider` of the kit, and `DatasetProvider` inside them:

   ```tsx
   import { DatasetProvider, type EntityPreviewRegistry } from "@verstat/dataset";
   import { useReactRouterAddress } from "@verstat/dataset/react-router";
   import { lazy } from "react";

   const previews: EntityPreviewRegistry = {
   	orders: lazy(() => import("./entities/order/OrderPreview")),
   };

   <DatasetProvider previews={previews} selects={selects} useAddress={useReactRouterAddress}>
   	<App />
   </DatasetProvider>;
   ```

   - `previews`: what a record is opened with. An application that opens none leaves it out: `node_modules/@verstat/dataset/docs/previews.md`.
   - `selects`: what a record is chosen with in a global filter. It is the same map that `FormsProvider` of `@verstat/forms` takes.
   - `useAddress`: the address of the page. On another router the project writes one hook; without a router it leaves the option and the import out, and the state lives in memory: `node_modules/@verstat/dataset/docs/address.md`.
4. **The owner of the data.** Where a person goes from one owner to another without leaving the screen, such as from one company to the next, its identifier goes into `DataKeyProvider` of `@verstat/api-client`, above the screens: `<DataKeyProvider value={companyId}>`. The same goes for an owner that becomes known only after the screen is drawn. Without the provider the former records go, and the new ones are never read. `SessionProvider` of `@verstat/auth` does it for the user, and an application whose owner is always the same needs nothing.
5. **The time zone.** Periods turn into moments in the zone of `DateFormatterProvider` of the kit. Without it that is the zone of the device: `node_modules/@verstat/ui/docs/install.md`.

## 3. Check

1. Show a collection of the project, by `@verstat/collection` or as `node_modules/@verstat/dataset/docs/own-view.md` does.
2. Choose an option of a filter: as many records are left as the number beside it said.
3. Change a period and refresh the page: the choice is still there, and the request in the browser has its dates in the right zone. Without a router the choice goes with a refresh, as it should.
4. Open a record and press "Back" of the browser: the record closes, and the screen stays. Open it again, change a period in the panel, and close the record by its cross: the period stays.
5. Turn the network off and read again: the former records stay, and something says that they weren't read.
6. Look at the light and the dark theme, and at the width of a phone.
7. Run the project's type check, its lint and its tests. A test of a component needs a DOM, such as `happy-dom`, the providers of step 2.3 and the dictionaries `ui` and `dataset`.

   **With React Router and Vitest,** the packages of Verstat go through Vite, by a line in the project's configuration of the tests. Add it together with `useReactRouterAddress`:

   ```ts
   import { defineConfig } from "vitest/config";

   export default defineConfig({
   	test: {
   		server: { deps: { inline: [/@verstat\//] } },
   	},
   });
   ```

   Without it every test that draws a collection, or a screen of your own with global filters or previews, fails, although the router is there: `useLocation() may be used only in the context of a <Router> component`. Vitest leaves the packages in `node_modules` to Node, and Node and Vite choose different builds of `react-router`, each with a context of its own. The browser and the build of the application have one. Name the whole scope, and not this package alone: otherwise `@verstat/collection` gets a second copy of it, and finds neither the previews nor the selects of `DatasetProvider`.
