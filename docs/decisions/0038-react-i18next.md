---
type: decision
description: Interfaces are translated with react-i18next, on i18next and its detector of the browser's language; keys are in camelCase, the keys that every module shares sit in a common namespace, and a key isn't repeated across namespaces. Read before choosing how an interface is translated, or adding a key or a namespace.
status: accepted
date: 2026-07-19
related: [docs/decisions/0039-languages.md, docs/decisions/0034-strings-of-the-kit.md, docs/decisions/0040-moving-values-and-i18n.md, docs/decisions/0044-rules-a-package-brings.md]
---

# 0038. Interfaces are translated with react-i18next

## Context

The applications built on Verstat speak several languages: the first of them had a main language and a fallback one. Every string of an interface was to live in files of translations, and that needed a library with namespaces, fallback languages and a binding to React.

## Options

### FormatJS, with react-intl

- A heavy API.
- The ICU format, forced on every message.

### LinguiJS

- An extra step that compiles the dictionaries.

### A React context of our own

- Plurals, interpolation and lazy loading to write and keep ourselves.

### react-i18next

- A mature ecosystem, namespaces for modules, fallback languages out of the box, and keys checked by their types.
- About 40 KB in a bundle.

## Decision

react-i18next, with i18next and i18next-browser-languagedetector. `@verstat/i18n` sets them up with `setupI18n` ([0039](0039-languages.md)), and gives `useTranslation` and `Trans` of react-i18next.

An application keeps its own dictionaries as JSON, a directory for each language and a file for each namespace in it, and sets i18next up in one module of its own. A package of the framework ships the dictionaries of its own namespace ([0034](0034-strings-of-the-kit.md)).

The keys:

- **In camelCase.**
- **The keys that every module shares,** such as `save` and `cancel`, sit in the common namespace, `common`.
- **A key of a module,** such as `calendar.addEvent`, only where its value belongs to that module.
- **Reused, not repeated:** a key isn't duplicated in another namespace.

In a component:

```tsx
const { t } = useTranslation("common");
return <button>{t("save")}</button>;

// several namespaces
const { t } = useTranslation(["common", "calendar"]);
return <span>{t("calendar:addEvent")}</span>;
```

The languages, the main and the fallback one, and the namespaces of an application are a product's parameters, not the framework's: each product sets its own ([0039](0039-languages.md)).

## Consequences

- A mature library: namespaces for modules, fallback languages out of the box, and keys checked by their types.
- About 40 KB in the bundle of an application, acceptable for a single-page application.
- The files of translations, in JSON, are easy to keep by hand and to process by tools.
- The rules of keys reach a project with the first release of `@verstat/i18n`, in the digest of its rules: in camelCase, the shared keys in `common`, and a key not repeated in another namespace ([0044](0044-rules-a-package-brings.md)).

## History

- 2026-07-19: made in the repository the framework came from, for one product, with Ukrainian as its main language and English as its fallback, and the rules of keys taken from its conventions.
- 2026-08-22: marked there: the pair of languages and the set of namespaces are parameters of that product, not an obligation of the framework, and another product sets its own.
- 2026-09-17: the languages were decided on their own ([0039](0039-languages.md)), and this record kept the library and the rules of keys.
- 2026-12-18: moved to the framework with the code of i18n ([0040](0040-moving-values-and-i18n.md)).
- 2026-12-22: the maintainer put the rules of keys into the digest of `@verstat/i18n`, which comes with its first release ([0044](0044-rules-a-package-brings.md)). Until then this record had them reach a project in the release after the first.
