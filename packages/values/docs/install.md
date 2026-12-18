---
type: guide
description: How the agent adds @verstat/values to a project — the package at the exact version of the project's other Verstat packages, zod from the project, and how to check that it works. Read when the user asks to add the value types of Verstat to a project.
related: [node_modules/@verstat/values/docs/values.md]
---

# Installing @verstat/values in a project

`@verstat/values` gives the value types of Verstat: calendar dates, moments and times of day in a time zone, ISO weeks and months, semantic periods, durations, money, phone numbers, colors and weights, with their zod schemas, and the codes of countries, currencies and time zones. It runs in Node.js 24 or newer, and in a browser that has `Intl.DurationFormat`.

## 1. The package

1. Add it to every package of the project that uses it, such as a domain package, a server or a front end. Add it as a dependency, not a development dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/values@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version, so that the framework changes only through a deliberate update; where `@verstat/method` is installed, `verstat check` fails otherwise.
2. zod comes from the project: it is a peer dependency, so that the project's schemas and the package's are of one copy of zod. If a package that uses `@verstat/values` doesn't have zod 4, add it: `pnpm add zod`.
3. The package is an ES module with its types. TypeScript finds them with `"moduleResolution": "bundler"` or `"nodenext"` in the project's `tsconfig.json`.

The package has no digest of rules, so the project's `AGENTS.md` imports nothing for it.

## 2. Check

1. Import a type and its schema where the project needs them, such as `import { type PlainDate, zPlainDate } from "@verstat/values"`.
2. Run the project's type check and tests.

What the package gives and how to use it: `node_modules/@verstat/values/docs/values.md`.
