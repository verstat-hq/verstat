---
type: guide
description: How the agent adds @verstat/values to a project — the package at the exact version of the project's other Verstat packages, zod from the project, the import of the digest of its rules, the check against the time zone of the device in a project that lints with Biome, and how to check that it works. Read when the user asks to add the value types of Verstat to a project.
related: [node_modules/@verstat/values/docs/values.md]
---

# Installing @verstat/values in a project

`@verstat/values` gives the value types of Verstat: calendar dates, moments and times of day in a time zone, ISO weeks and months, semantic periods, durations, money, phone numbers, colors and weights, with their zod schemas, and the codes of countries, currencies and time zones. It runs in Node.js 24 or newer, and in a browser that has `Intl.DurationFormat`.

## 1. The package

1. Add it to every package of the project that uses it, such as a domain package, a server or a front end. Add it as a dependency, not a development dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/values@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version, so that the framework changes only through a deliberate update; where `@verstat/method` is installed, `verstat check` fails otherwise. The first version of this package on npm is 0.1.2: a project on an earlier version of Verstat updates first, by `node_modules/@verstat/method/docs/update.md`.
2. zod comes from the project: it is a peer dependency, so that the project's schemas and the package's are of one copy of zod. If a package that uses `@verstat/values` doesn't have zod 4, add it: `pnpm add zod@4`.
3. The package is an ES module with its types. TypeScript finds them with `"moduleResolution": "bundler"` or `"nodenext"` in the project's `tsconfig.json`.
4. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/values/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads the rule of dates; where `@verstat/method` is installed, `verstat check` fails without the line.

## 2. The check against the time zone of the device

The package gives a plugin of Biome that makes a date shown in the time zone of the device an error. If the project lints with Biome, turn it on for the code of its applications, by `node_modules/@verstat/values/docs/device-time-zone.md`, and replace or keep with a reason every call it reports. If the project doesn't use Biome, the plugin doesn't run: name that in the report of the installation.

## 3. Check

1. Import a type and its schema where the project needs them, such as `import { type PlainDate, zPlainDate } from "@verstat/values"`.
2. Run the project's type check, its lint and its tests.

What the package gives and how to use it: `node_modules/@verstat/values/docs/values.md`.
