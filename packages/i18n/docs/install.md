---
type: guide
description: How the agent adds @verstat/i18n to a React application — the package at the exact version of the project's other Verstat packages, i18next and react-i18next from the project, the import of the digest of its rules, the call of setupI18n with the product's languages, and how to check it. Read when the user asks to add the internationalization of Verstat to an application.
related: [node_modules/@verstat/i18n/docs/i18n.md]
---

# Installing @verstat/i18n in an application

`@verstat/i18n` sets up i18next in a React application with the languages that the product declares, the dictionaries of its namespaces and the dictionaries of the Verstat packages it uses, and gives the hooks of react-i18next.

## 1. The package

1. Add it to the application as a dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/i18n@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version; where `@verstat/method` is installed, `verstat check` fails otherwise. The first version of this package on npm is 0.1.2: a project on an earlier version of Verstat updates first, by `node_modules/@verstat/method/docs/update.md`.
2. `i18next` 26, `react-i18next` 17 and `react` 19 come from the application: they are peer dependencies, because an application must have one instance of i18next and one context of react-i18next, which the components of every package share. Add those the application doesn't have, each at its major: `pnpm add i18next@26 react-i18next@17`. Without the major, a package manager installs the newest one, i18next 27 and react-i18next 18, which this package doesn't take yet; it only warns of it, and may leave a second copy in the project. If the application has a later major already, tell the user before you change it. The package brings the detector of the language itself.
3. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/i18n/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads the rules of text; where `@verstat/method` is installed, `verstat check` fails without the line.

## 2. The setup

1. Ask the user which languages the product has, and which of them is the default and which the fallback, unless the project already says so. Any language will do; the Verstat packages ship dictionaries for Ukrainian, English and Russian (`uk`, `en`, `ru`), and for another language the product brings the dictionaries of their namespaces itself.
2. Write the application's configuration of i18n in one module, such as `src/i18n/config.ts`, that calls `setupI18n` once: the set of languages, the default and the fallback language, the namespaces with their dictionaries — the application's own and those of the Verstat packages it uses — and the namespace of `t("key")` without a namespace. The options: `node_modules/@verstat/i18n/docs/i18n.md`.
3. Import that module once at the entry of the application, before the first render.
4. In an application in TypeScript, give i18next the type of the dictionaries, so that a misspelled key doesn't compile: "Keys checked by their types" in `node_modules/@verstat/i18n/docs/i18n.md`.

## 3. Check

1. Start the application: `setupI18n` throws when a namespace has no dictionary for a language of the set, or when the default or the fallback language is not in the set.
2. Look at a screen in each language of the set: its text comes from the dictionaries, and `<html lang>` follows the language.
3. With the type of the dictionaries given, misspell a key of each namespace and run the type check of the project: it fails on each. Then put the keys back.
