---
type: guide
description: What goes into a published @verstat package and what stays in this repository, and what every package must have. Read before adding a package or changing what a package publishes.
related: [docs/releasing.md, docs/writing-rules.md]
---

# Packaging

## What every published package has

- The name `@verstat/<name>`, and its source in `packages/<name>`.
- `"license": "MIT"`, `"publishConfig": { "access": "public" }`, and `repository` with the URL `git+https://github.com/verstat-hq/verstat.git` and `directory` set to its path. npm trusted publishing rejects a package whose repository URL doesn't match the repository.
- A copy of the root `LICENSE`: npm packs the license from the package directory only. The package's tests compare the two.
- The list of what it publishes, in `files`.

## What goes into a package, and what stays here

A project gets what it follows or uses. Into a package go:

- `AGENTS.md` — the digest of its rules;
- `README.md` — for people on npmjs.com;
- `CHANGELOG.md` and `LICENSE`;
- `docs/` — the rules, the procedures, the migration documents and the map;
- `templates/`;
- later, the built tools: `bin/` and `dist/`.

These stay in the repository and are not published:

- the decisions of the framework and their reasons;
- this document, the release procedure, and how to write a rule;
- the sources and tests of the tools.

## Files the agent reads through node_modules

- Refer to a file of a package by its path from the project root, `node_modules/@verstat/<name>/...`, never by a relative link. In a file seen through a symlinked directory, a relative link resolves to the wrong place, and the agent's content search skips `node_modules` because git ignores it; the agent reliably reaches a file of a package only through a path that names it.
- The package's `docs/MAP.md` lists every document of the package, and the root map of a project links to it.
- Every document of a package has a header, like any document. The exceptions: `AGENTS.md`, the digest that is always loaded; `README.md`, which npmjs.com shows as GitHub Flavored Markdown, where a front matter is not part of the syntax; `CHANGELOG.md`, which changesets writes; and `templates/`.

## Before a release

Check what a package will publish: run `pnpm pack` in its directory, and list the archive.
