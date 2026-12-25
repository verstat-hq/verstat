---
type: guide
description: How the agent adds @verstat/contract to a project — the package at the exact version of the project's other Verstat packages, with @verstat/values and zod, the import of the digest of its rules, where the models of the project live, and how to check that it works. Read when the user asks to add the contract of data of Verstat to a project.
related: [node_modules/@verstat/contract/docs/contract.md, node_modules/@verstat/values/docs/install.md]
---

# Installing @verstat/contract in a project

`@verstat/contract` gives the language in which an entity is described once for the server and the front end, the form of the answers and the errors of an API, and the common codes of errors. It runs in Node.js 24 or newer, and in a browser that has `Intl.DurationFormat`.

## 1. The package

1. Add it to every package of the project that uses it: the domain package that declares the entities, the server, and a front end that reads answers by its types. Add it as a dependency, not a development dependency, at the exact version of the project's other `@verstat` packages, without `^` or `~`: `pnpm add --save-exact @verstat/contract@<version>`, or the same with the project's package manager. All `@verstat` packages of a project stay at one exact version, so that the framework changes only through a deliberate update; where `@verstat/method` is installed, `verstat check` fails otherwise. When the project's version of Verstat is older than the first release of this package, update the project first, by `node_modules/@verstat/method/docs/update.md`.
2. Add `@verstat/values` too, by `node_modules/@verstat/values/docs/install.md`, where the project doesn't have it: the fields of a model are written with its schemas, such as `zPrice` and `zPlainDate`.
3. zod comes from the project: it is a peer dependency, so that the project's schemas and the package's are of one copy of zod. If a package that uses `@verstat/contract` doesn't have zod 4, add it: `pnpm add zod@4`.
4. The package is ES modules with their types. TypeScript finds them with `"moduleResolution": "bundler"` or `"nodenext"` in the project's `tsconfig.json`. The project needs `"strict": true` there, as zod asks: without it the types of a model come out wrong, with required fields among the optional ones.
5. Import the digest of its rules into the project's `AGENTS.md`: the line `@node_modules/@verstat/contract/AGENTS.md`, on a line of its own, outside code spans and code blocks, next to the import of the digest of `@verstat/method`. Every session of the project then reads how an entity and an error are described; where `@verstat/method` is installed, `verstat check` fails without the line.

## 2. The place of the models

Models live in the domain package of the project, which the server and the front end import, together with the enum of the names of its collections. When the project has no such package, ask the user where the code shared by both sides goes, and recommend one.

In a project that already has entities, don't rewrite them in the installation: that is work of its own, and its order is the user's decision.

## 3. Check

1. Declare the first entity of the project by a model, if the user has named one: `node_modules/@verstat/contract/docs/models.md`.
2. Run the project's type check and its tests.

What the package gives and how to use it: `node_modules/@verstat/contract/docs/contract.md`.
