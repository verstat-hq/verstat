---
type: decision
description: The method is neutral to TypeScript, the packages of code are written for TypeScript, and the front end of Verstat is React only; the rules of TypeScript and React ship with the packages of code. Read before writing a rule about a language or a library of code.
status: accepted
date: 2026-12-12
related: [docs/decisions/0001-code-and-method.md, docs/decisions/0013-tools-are-the-projects-choice.md]
---

# 0010. The method is neutral to TypeScript; the code is written for TypeScript, and the front end for React

## Context

The instruction file of the repository the framework came from held the rules of TypeScript and React next to the rules of the agent and of documentation. With the method a package of its own ([0001](0001-code-and-method.md)), it had to be decided which of these rules a project gets with the method, and what Verstat asks of a project's language and of its library of the front end.

The maintainer noted that not every project has to be in TypeScript. The built code of the framework is plain JavaScript with type files, and runs in a project in JavaScript. But the guarantees of the framework rest on its types: branded values such as `PlainDate` and `Money`, the fields inferred from `defineModel`, and the types of the endpoints that the front end gets from the backend through Hono RPC, by an earlier decision about the API and its layers. Without TypeScript, only the validation by zod at run time remains.

Of the packages of code, `kernel` and `server` work without React. `ui`, `core`, `entity-ui` and even `i18n`, whose `builder.ts` uses `react-i18next`, are bound to it.

## Options

### Separating the logic of the front end from its React bindings

- A project on another library could use the logic.
- No project needs it now: the front end of a project planned on Verstat is on React too (the maintainer, 2026-12-12).

### The front end on React only

- Nothing has to be separated now.
- A project on another library can't use the packages of the front end.

For the part about TypeScript, no other option was recorded.

## Decision

The method is neutral to TypeScript: its rules, checks and templates ask nothing of the project's language. The documents and the skills of the packages of code, the second layer ([0001](0001-code-and-method.md)), are written for TypeScript.

The front end of Verstat is React only. The logic of the front end is not separated from its React bindings while no project needs it without React.

The rules of TypeScript and React ship with the packages of code, not with the method (the maintainer, 2026-12-12): whoever writes code on Verstat needs them, the method is neutral to TypeScript, and the front end of Verstat is React only.

## Consequences

- A project in JavaScript can use the packages, and does without the guarantees of the types.
- If a project without React comes, the separation starts from the parts of `core`, `entity-ui` and `ui` that don't use React — the logic of collections, the client of the API, the types, the tokens — a notable share of their files.
- The rules of the method say nothing of TypeScript or React; those rules reach only the projects that install the packages of code.

## History

- 2026-12-18: the package `kernel` named in the context is split into `values`, `contract` and `tenancy`, and from 2026-12-25 also `auth`, none of them bound to React ([0031](0031-code-in-layers.md)); the decision itself doesn't change.
