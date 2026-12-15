---
type: decision
description: The method sets neither the language of a project's documentation nor the personal settings of working with an agent, and its checks read only keys and paths; this repository is in English throughout. Read before writing a rule, a check or a template that depends on a language.
status: accepted
date: 2026-12-12
related: [docs/decisions/0015-indexing-and-cross-linking.md, docs/writing-rules.md]
---

# 0014. The method sets no language, and this repository is in English

## Context

The method goes to projects whose documentation may be in any language, and whose developers each work with their agent in their own way. In the repository the framework came from, the method was tied to one language, as checked on 2026-12-12:

- its instruction file set the language of conversation with the maintainer, a personal setting;
- its check of documents recognized an item number only by a Cyrillic letter, and found the checklist of a task directory by its Russian heading;
- its reading of domain cards found the sections by their Russian headings; only the closed sets of values inside the cards were already English keys.

The text of the framework itself — the comments in its code, the READMEs of its packages, its documents and decisions, the method — was mostly Russian, and the framework was about to be published.

## Options

### Personal settings and the language in the project's files

- What the repository the framework came from did.
- Every file named `CLAUDE.md` is combined into the agent's instructions, and when they contradict each other Claude may follow either, by the documentation of Claude Code: a setting in a project's file competes with each developer's own.
- A check that reads headings in one language fails a project in another.

### English for what the framework gives, another language inside

- As the framework is sorted out, statements move between its internal documents and those it gives to projects, and would have to be translated at every move.

### English or Ukrainian for the whole repository

- Since the repository is published, either suited the maintainer, who chose English.

## Decision

**The method dictates no personal settings of working with an agent, and not the language of a project's documentation** (the maintainer, 2026-12-12).

- The language of conversation is each developer's own setting: `language` in `~/.claude/settings.json`, or the personal `~/.claude/CLAUDE.md` (by the documentation of Claude Code, checked on 2026-12-12). The files of a project say nothing about it.
- How the agent addresses the user — by name, formally or not, in which language — is not set by the method either: it lives in the agent's personal memory ([0016](0016-decisions-and-consent.md)).
- A project declares the language of its documentation itself, in its own part of `AGENTS.md`.
- The checks read only keys and paths, never headings or the words of the text: the machine part is the same in every project, and the part for people is in the project's language. Item numbers start with a letter of any alphabet, declared in the project's registry; the method sets the keys of the relations between items, and each project gives them words of its own ([0015](0015-indexing-and-cross-linking.md)). The sections of domain cards and the checklist of a task directory are found by their anchors ([the rule of documentation](../../packages/method/docs/rules/documentation.md)).
- A project gets no rules about language: the maintainer saw no reason to give a project rules on which language to write in. That the checks read only keys and paths is a decision of the framework about its own tools ([0011](0011-checks-and-the-gate-in-the-method.md)).

**This repository is in English, throughout** (the maintainer, 2026-12-12): both what the framework gives to its users — the documentation of the packages, the rules and the skills of the method, and the comments in the code, which the agent of a project reads through the type files — and its internal documents, the decisions and the requirements. One language for the whole repository, because as the framework is sorted out, statements move between the internal documents and those given to projects.

## Consequences

- A project in any language passes the same checks, and keeps its documentation in the language it chooses.
- The framework's text is translated as it moves here: the method was written in English from its first release, and a package is translated when it moves into this repository.
- The rules of writing in this repository, its language included, are not given to projects ([writing rules](../writing-rules.md)).

## History

- 2026-12-14: accepted for indexing and cross-linking ([0015](0015-indexing-and-cross-linking.md)): the checks read only keys and paths, item numbers start with a letter of any alphabet from the project's registry, and the keys of the relations are the method's while their words are the project's. With the first release of the method, domain cards are checked by keys as well ([0011](0011-checks-and-the-gate-in-the-method.md)). On 2026-12-12 this was only the agent's proposal, and how to make the checks independent of language was left to the work on the method.
