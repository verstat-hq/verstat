---
type: decision
description: The package @verstat/local-db is not published and stays private; whether it moves into this repository, stays where it is or is deleted is decided together with the task of a local cache. Read before moving, publishing or deleting @verstat/local-db.
status: accepted
date: 2026-12-11
related: [docs/decisions/0002-repository-of-its-own.md]
---

# 0009. `@verstat/local-db` is not published

## Context

When the framework was to be published, it had seven packages of code: `kernel`, `i18n`, `ui`, `core`, `entity-ui`, `server` and `local-db`. On 2026-12-12 nothing used `local-db`: only its own `package.json` declared it.

## Options

No other option was recorded.

## Decision

`@verstat/local-db` is not published, and stays `private`. Its fate is decided together with the task of a local cache.

The decision was made on 2026-12-11, when the framework was to keep the repository it shared with the products. Since the framework moved into a repository of its own ([0002](0002-repository-of-its-own.md)), whether `local-db` moves here, stays where it is, or is deleted is part of that same question, left to the task of a local cache.

## Consequences

- No project gets `local-db` from the registry until that task decides.
