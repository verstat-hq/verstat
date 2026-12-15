---
type: decision
description: A project chooses its own tools — whether to have a monorepo, its build system, its linter, its test runner — and the gate runs the project's scripts rather than particular tools; this repository's use of Biome, Vitest and Turborepo is its own choice, not the method's. Read before a rule, a check or a template of the method names a tool.
status: accepted
date: 2026-12-12
related: [packages/method/docs/rules/gate.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md]
---

# 0013. A project chooses its own tools

## Context

The repository the framework came from used Turborepo for its monorepo, Biome for its lint and Vitest for its tests, and its gate called them directly: `biome ci` and `turbo check test build`. Those choices were recorded among the rules of its work, next to the rules of the method. With the method given to other projects ([0001](0001-code-and-method.md)), it had to be decided whether these tools come with it.

## Options

### The method prescribes the tools

- The gate can call them directly, as it did.
- A project that needs no monorepo, or another linter or test runner, can't follow the method.

### The project chooses

- A project uses the tools that suit it.
- The gate can't call a tool by name: it runs the project's scripts.

## Decision

The tools are the project's choice: the build system of a monorepo, the linter, the test runner — Turborepo, Biome, Vitest or anything else — and whether to have a monorepo at all. The maintainer: a purely front-end project may not need a monorepo, and each product can decide for itself how to run its tests and its linter; these are decisions of the product.

So the gate of the method runs the checks of the method itself and the project's own commands from its `package.json` — `check`, `test` and `build` — not particular tools. A project adds commands of its own to the gate ([0011](0011-checks-and-the-gate-in-the-method.md)).

The packages of the framework don't impose a test runner either: no file of theirs but a test imports `vitest` (checked on 2026-12-12), and the testing helpers of `kernel` don't depend on it.

This repository stays on Biome, Vitest and Turborepo: that is its own choice. The earlier decisions to use them are decisions of the repository that made them, not of the method.

## Consequences

- No rule, check or template of the method names a linter, a test runner or a build system.
- What the gate runs, and how a project extends it: [the rule of the gate](../../packages/method/docs/rules/gate.md).

## History

- 2026-12-12: corrected. The first record of the move of `kernel` took `vitest` for a peer dependency of the testing helpers of `kernel`, because of an import in a test file next to them.
