---
type: map
description: The root map of this repository — its documents, and the maps of the Verstat packages it uses. Read it to find a document.
---

# Map

`verstat map` will build this file from the headers of the documents; until that command exists, it is written by hand.

## Documents

- `README.md` — What Verstat is, how a project starts using it, and how to work on the framework itself. Read it first in this repository.
- `docs/ids.md` — The registry of item numbers — which prefixes are given out, and to which lists — and the project's word for each relation between items. Read before starting a numbered list, or before writing a relation in a link.
- `docs/packaging.md` — What goes into a published @verstat package and what stays in this repository, and what every package must have. Read before adding a package or changing what a package publishes.
- `docs/releasing.md` — How the @verstat packages are released — changesets, one version for all packages, breaking changes and their migration documents, trusted publishing — and who decides when. Read before writing a changeset or preparing a release.
- `docs/writing-rules.md` — How to write a rule of the Verstat method and its short form in the digest. Read before adding or changing a rule in packages/method/docs/rules/.

## Verstat packages

- `node_modules/@verstat/method/docs/MAP.md` — Every document of @verstat/method, with what it is about and when to read it. Read it to find the document you need.
