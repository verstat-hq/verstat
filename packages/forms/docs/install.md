---
type: guide
description: How the agent adds @verstat/forms to a React application — what the project needs before it, the kit, the contract and the data of a front end, the package at the exact version of the project's other Verstat packages, the import of the digest of its rules, the line of its styles, its dictionary, the providers of the kit and FormsProvider with the selects of linked records, the first form, forms that the project already has, and how to check that it works. Read when the user asks to add the forms of Verstat to an application.
related: [node_modules/@verstat/forms/docs/forms.md, node_modules/@verstat/forms/docs/form.md, node_modules/@verstat/forms/docs/selects.md, node_modules/@verstat/ui/docs/install.md, node_modules/@verstat/api-client/docs/install.md, node_modules/@verstat/contract/docs/install.md]
---

# Installing @verstat/forms in an application

`@verstat/forms` creates and changes the records of a React application in forms, and shows their fields, by the models of `@verstat/contract`, on the components of `@verstat/ui`.

## 1. The package

1. It stands on four other packages. Go through the procedures of those that the application doesn't have: `node_modules/@verstat/ui/docs/install.md`, the kit with `@verstat/i18n` and Tailwind CSS; `node_modules/@verstat/api-client/docs/install.md`, the data of a front end with `@verstat/contract`.
2. Add it to the application as a dependency, not a development dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/forms@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version, so that the framework changes only through a deliberate update; where `@verstat/method` is installed, `verstat check` fails otherwise. When the project's version of Verstat is older than the first release of this package, update the project first, by `node_modules/@verstat/method/docs/update.md`.
3. `react` 19 and zod 4, at least 4.4.3, come from the application: they are peer dependencies, because an application must have one copy of each. The models and the package have to have the same zod: from a second copy a form can't read a model.
4. The package is ES modules with their types. TypeScript finds them with `"moduleResolution": "bundler"` or `"nodenext"` in the project's `tsconfig.json`, and `"strict": true` is needed for the types of the models.
5. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/forms/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads which window a form takes, where a rule of a field goes, and how a refusal of a server is told to the form; where `@verstat/method` is installed, `verstat check` fails without the line.

## 2. The application

1. **The styles.** One line in the product's own CSS, after Tailwind and the kit:

   ```css
   @import "tailwindcss";
   @import "@verstat/ui/globals.css";
   @import "@verstat/forms/styles.css";
   ```

   Without it the forms and the lists of values lose the classes that nothing else in the product uses, such as the two columns of `ValueList`, and no error says so.
2. **The words.** Register the dictionary in `setupI18n`, beside that of the kit: `{ ns: FORMS_NAMESPACE, resources: formsLocales }`, both from `@verstat/forms`. It comes in Ukrainian, English and Russian; for another language of the product, bring a dictionary translated from `formsLocales.en`.
3. **The providers.** The window of a form needs `EnvironmentProvider` and `ConfirmProvider` of the kit, and throws without them. `FormsProvider` stands inside them, with the select of every collection that a field links to; an application whose records link to nothing leaves it out:

   ```tsx
   import { type EntitySelectRegistry, FormsProvider } from "@verstat/forms";
   import { ConfirmProvider, EnvironmentProvider } from "@verstat/ui";
   import { CustomerSelect } from "./entities/customer/CustomerSelect";

   const selects: EntitySelectRegistry = { customers: CustomerSelect };

   export const Root = () => (
   	<EnvironmentProvider>
   		<ConfirmProvider>
   			<FormsProvider selects={selects}>
   				<App />
   			</FormsProvider>
   		</ConfirmProvider>
   	</EnvironmentProvider>
   );
   ```

   How a select is written: `node_modules/@verstat/forms/docs/selects.md`.
4. **What the controls of the kit ask for,** if the project hasn't declared it yet: the countries for a phone, `configurePhoneInput`; the currency to show money, `MoneyFormatterProvider`; the time zone of the dates, `DateFormatterProvider`. `node_modules/@verstat/ui/docs/install.md` has each.

## 3. The first form

1. Take an entity that has a model and a hook, and write its attributes and its form: `node_modules/@verstat/forms/docs/forms.md` has one whole.
2. Open it from the screen with the list: `node_modules/@verstat/forms/docs/form.md`.

In an application that has forms already, don't rewrite them in the installation: that is work of its own, and its order is the user's decision. Both kinds live side by side.

## 4. Check

1. Open the form of a new record and press "Create" with nothing filled in: the required fields say "Fill in this field", in the language of the interface, and the focus stands in the first of them.
2. Fill it in and save: look at the request in the browser, and at the list that was read again.
3. Open the record, change one field and save: the body has that field alone. Save once more with nothing changed: there is no request.
4. Enter something and press "Cancel", then Esc: each time the form asks before it closes. With nothing entered it closes at once.
5. Let the server refuse a field, such as a name that is taken: the words stand under that field.
6. Look at the form in the light and the dark theme, and at the width of a phone, where it is a sheet.
7. Run the project's type check, its lint and its tests. A test of a form needs a DOM, such as `happy-dom`, the providers of step 2.3 and the dictionaries `ui` and `forms`.
