---
type: guide
description: How the agent adds @verstat/collection to a React application — what the project needs before it, @verstat/dataset by its own procedure, the package at the exact version of the project's other Verstat packages, the import of the digest of its rules, the line of its styles, its dictionary, the providers of the kit it stands under with the one for messages, one message for a failed reading in configureApiClient, the first collection, tables that the project already has, and how to check that it works. Read when the user asks to add tables, lists or collections of records to an application.
related: [node_modules/@verstat/collection/docs/collection.md, node_modules/@verstat/collection/docs/manager.md, node_modules/@verstat/collection/docs/screen.md, node_modules/@verstat/dataset/docs/install.md, node_modules/@verstat/ui/docs/install.md, node_modules/@verstat/ui/docs/components/app-shell.md, node_modules/@verstat/api-client/docs/install.md]
---

# Installing @verstat/collection in an application

`@verstat/collection` shows the records of an entity as a table on a wide screen and as a list of cards on a phone. It is one more package on top of `@verstat/dataset`.

## 1. The package

1. Go through `node_modules/@verstat/dataset/docs/install.md` first, when the application doesn't have `@verstat/dataset`: the packages under it, its styles, its words, `DatasetProvider`, the address and the time zone are set up there.
2. Add the package to the application as a dependency, not a development dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/collection@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version; where `@verstat/method` is installed, `verstat check` fails otherwise. When the project's version of Verstat is older than the first release of this package, update the project first, by `node_modules/@verstat/method/docs/update.md`.
3. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/collection/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads what an element around a collection has to pass on; where `@verstat/method` is installed, `verstat check` fails without the line.

## 2. The application

1. **The styles.** One line more in the product's own CSS, after that of `@verstat/dataset`:

   ```css
   @import "tailwindcss";
   @import "@verstat/ui/globals.css";
   @import "@verstat/dataset/styles.css";
   @import "@verstat/collection/styles.css";
   ```

   Without it the screen of a collection loses the classes that nothing else in the product uses, and no error says so.
2. **The words.** Register the dictionary in `setupI18n`, beside those of the kit and of `@verstat/dataset`: `{ ns: COLLECTION_NAMESPACE, resources: collectionLocales }`, both from `@verstat/collection`. It comes in Ukrainian, English and Russian; for another language of the product, bring a dictionary translated from `collectionLocales.en`.
3. **The messages.** A collection says that its records couldn't be read again by a toast, so `ToastProvider` of the kit has to stand above it, inside `EnvironmentProvider`. Without it the screen throws.
4. **One message for one failure.** Where the application shows the failures of the data in `onError`, leave out those that a collection tells of by itself:

   ```ts
   import { isCollectionRead } from "@verstat/collection";

   configureApiClient({
   	client,
   	onError: (report) => {
   		if (isCollectionRead(report)) return;
   		showError(report);
   	},
   });
   ```

5. **The shell of the application.** A collection takes the whole height of `main` of `AppShell`. In an application without `AppShell` the project gives it that height: `node_modules/@verstat/collection/docs/screen.md`, "Where it scrolls".
6. **The owner of the data.** Where a person goes from one company to another without leaving the screen, `DataKeyProvider` of `@verstat/api-client` with the identifier of the company stands above the collections: `node_modules/@verstat/dataset/docs/install.md`. Without it a collection waits for the records of the new one for ever.

An application without tenants does nothing for it, and one on top of a foreign server neither: the collection reads by the hooks of the entities, and the server is behind the client of the data, `node_modules/@verstat/api-client/docs/server.md`.

## 3. The first collection

1. Write the projection of an entity and the description of its fields: `node_modules/@verstat/dataset/docs/projection.md`, `node_modules/@verstat/dataset/docs/fields.md`.
2. Write its component by `node_modules/@verstat/collection/docs/manager.md`, and render it as a page.
3. Give the entity a preview, or its rows can't be pressed: `node_modules/@verstat/dataset/docs/previews.md`.

**The project already has tables.** Don't rewrite them unasked: move one when its screen is being changed anyway, and tell the user which ones are left. A table with editing in its cells, or one over a server that pages by itself, stays as it is: this package has neither.

## 4. Check

1. Open the page at the width of a computer: the table fills the height, its header stays while it scrolls, and a press on a header sorts.
2. Open it at the width of a phone: the records are cards, and the toolbar floats over them.
3. Choose an option of a filter, a sorting and a grouping: the count under the filters and the number beside the option agree.
4. Open a record, close it by "Back", and open its link in a new tab: the row is found and highlighted.
5. Turn the network off and press "Try again" of a failed reading, or change a period: there is one message, and the former records stay.
6. Look at the light and the dark theme, and at a second language if the product has one.
7. Run the project's type check, its lint and its tests. A test of a component needs a DOM, such as `happy-dom`, the providers above, `EnvironmentContext` with a layout, and the dictionaries `ui`, `dataset` and `collection`. The rows of a table are drawn by a window of the scroll, and a DOM without a layout has none: check their number by `aria-rowcount`. With React Router, the tests need one line more in the configuration of Vitest, or they fail with `useLocation() may be used only in the context of a <Router> component`: `node_modules/@verstat/dataset/docs/install.md`, "Check".
