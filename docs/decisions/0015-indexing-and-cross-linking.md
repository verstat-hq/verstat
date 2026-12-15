---
type: decision
description: Indexing and cross-linking of the documentation are part of the method — descriptions in the headers, maps built from them, links held by the check, AGENTS.md as the entry — and work in a project of any language. Read before changing the header, the maps, the links or what the check fails on.
status: accepted
date: 2026-12-14
related: [packages/method/docs/rules/documentation.md, packages/method/docs/command.md, docs/ids.md, docs/decisions/0018-identifiers-and-cross-links.md, docs/developing-the-command.md, docs/research/indexing-and-cross-linking.md, docs/decisions/0025-first-release-behavior.md]
---

# 0015. Indexing and cross-linking of the documentation are part of the method, and work in any language

## Context

The maintainer named two things the method certainly needs: the documentation of a project is checked and validated by scripts all the time, and the agent knows exactly which other file to read to learn more. The list of documents was kept by hand in the instruction file, and the maintainer wanted a script to build it instead. And the documentation of projects may be in any language, not known in advance: the method has to give rules of indexing that work in every project.

The decision rests on [research of 2026-12-14](../research/indexing-and-cross-linking.md) into how documentation is indexed and linked for agents. The agent put the questions to the maintainer, and in each the maintainer chose the option the agent proposed. The numbering of items and the links to them come from an earlier decision, [0018](0018-identifiers-and-cross-links.md); this one makes them independent of the language of the documentation.

## Options

### A list of documents kept by hand

- What the repository the framework came from had, in its instruction file.
- Nothing holds it to the documents that exist.

### Checks that read headings and words

- What the checks of that repository did, which tied them to one language ([0014](0014-languages.md)).

### Keys and paths for the checks, the project's language for people

- The same checks work in every project, whatever its language.
- Every document needs a header.

The record keeps the option chosen in each question, not the others.

## Decision

Indexing and cross-linking of the documentation are part of the method, and work by the same rules in a project of any language.

- **The machine part is the same in every project, the part for people is in the project's language.** The checks read only keys and paths, not headings or the words of the text.
- **The description of a document** — what it is about and when to read it — is in the header of the file. The method sets the names of the fields, in English; their text is in the project's language.
- **The map of documents** is built by a script from the headers, and replaces the list kept by hand in the instruction file. The root map, of the sections, is always in the agent's context; the agent opens the map of a section itself. A map is a ready file in the repository: the check fails when it is behind the headers, and the agent rebuilds it with one command.
- **Every document of the repository is on the map** — `docs/`, task directories, the READMEs of packages and applications — and the exceptions are listed explicitly. Skills are not on the map: the agent gets their descriptions anyway.
- **The documentation of the installed packages of Verstat is a section of the map:** each package ships its own ready map, and the root map of the project links to the maps of the installed packages.
- **Documents are linked** by two fields of the header: what to read before this one, and what is related to it.
- **Freshness goes by the code.** The header lists the files of code the document describes; when they change after the document, the check warns. The model is `maintainer stale` of TanStack Intent.
- **Items are linked by relations:** the method sets the relations and their English keys, and a project writes its own words for them into its registry.
- **Item numbers** start with a letter of any alphabet, declared in the project's registry.
- **The entry for the agent is `AGENTS.md`,** and `CLAUDE.md` is one line, `@AGENTS.md`. Claude Code 2.1.346 read `AGENTS.md` only when a project had no `CLAUDE.md` (checked on 2026-12-14). Only Claude Code understands an import with `@`: other agents see such a line as the path of a file.
- **The check fails** when a document has no header or no description; a link or a relation is broken; a document is not on the map; a rule names a path that doesn't exist; or what the agent reads in every session — the entry, the root map, the digests of the packages — is larger than its limit. The method sets a default for the limit, and a project may change it.
- **Staleness** is only a warning.

The names of the fields and the format of the maps were left to the implementation: [the rule of documentation](../../packages/method/docs/rules/documentation.md) and [the reference of the command](../../packages/method/docs/command.md).

## Consequences

- The agent of a project finds the document it needs through the maps, and the maps never fall behind the headers.
- A project in any language passes the same checks, and its documents speak its language ([0014](0014-languages.md)).
- Every document carries a header, so a repository that moves onto the method gives one to each of its documents.
- An example of a link in backticks is not a link: the old check of documents took one for a real link, which was found during this work.
- The entry moved from `CLAUDE.md` to `AGENTS.md`, and the import lines of the packages with it ([0007](0007-connecting-a-project.md)).
- The words of the relations live in the project's registry of item numbers, such as [the registry of this repository](../ids.md).
