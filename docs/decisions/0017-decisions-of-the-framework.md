---
type: decision
description: The decisions about the framework and the method live in this repository, in docs/decisions/, in one sequence, and are not given to projects; the internal documentation of the framework is complete. Read before recording a decision of the framework, or adding a part of it without a guide to developing it.
status: accepted
date: 2026-12-12
related: [docs/decisions/0023-decision-branches.md, packages/method/docs/rules/documentation.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md]
---

# 0017. The decisions and the internal documentation of the framework live in this repository

## Context

In the repository the framework came from, decisions were kept in branches, each with letters of its own. The decisions about the method lay in one branch together with the decisions about that repository itself, its rules of work binding on all its projects, and apart from the decisions about the code of the framework. Once a project chooses its own tools ([0013](0013-tools-are-the-projects-choice.md)), that branch keeps only what each repository decides for itself, and the decisions about the method need a place of their own.

The decisions about publishing the framework were made in a task directory of that repository. A task directory is temporary, and is deleted when its task closes ([the rule of documentation](../../packages/method/docs/rules/documentation.md)), so its decisions need a permanent home.

## Options

No other option was recorded.

## Decision

The decisions about the framework and about the method live in this repository, in `docs/decisions/`, and are not given to projects. They are named `NNNN-<slug>.md`, in one sequence, as the method as released names the decisions of any project ([the rule of documentation](../../packages/method/docs/rules/documentation.md), "Usual places").

The decisions about the method leave the repository they were made in together with the package `@verstat/method` (the maintainer, 2026-12-12). They are the decisions on item numbers and cross-links, on skills and guides, on the task directory, on domain cards, on snapshots of research sources, and on branches of decisions. The record of 2026-12-12 gave them a branch of their own, with letters of their own, numbered anew by the rules of branches of decisions ([0023](0023-decision-branches.md)), apart from the decisions about the code of the framework.

> [!UNACCEPTED] The branch of their own, with letters of their own and apart from the decisions about the code: the method as released names decisions `docs/decisions/NNNN-<slug>.md`, in one sequence ([the rule of documentation](../../packages/method/docs/rules/documentation.md), "Usual places"). In this repository those six decisions are [0018](0018-identifiers-and-cross-links.md) to [0023](0023-decision-branches.md), in the same sequence as the decisions about the framework.

The internal documentation of the framework is complete (the maintainer, 2026-12-15). This repository documents how it is developed, and the decisions taken for all the packages: a package is a product that the framework delivers. So:

- The decisions about the framework made in the task directory move into this repository as decisions, in English: the task directory is temporary and is deleted when the task closes.
- How each part of the framework is developed — the command, the packages, the release — is described by guides in its `docs/`.
- The rules of working with git in this repository — branches, commits, the tags of versions, history — are its internal rules too; the maintainer asked to close this question so as not to come back to it. Commits follow Conventional Commits, unless research shows a weighty reason for another format.

The decisions stay out of the packages ([0011](0011-checks-and-the-gate-in-the-method.md)): a developer working in a project doesn't need to know why a package decided something.

## Consequences

- The reasons of the framework outlive the task directories in which they were found.
- The guides to developing the framework: [developing the command](../developing-the-command.md), [packaging](../packaging.md), [releasing](../releasing.md), [writing rules](../writing-rules.md), and the rules of working with git, [git](../git.md), decided in [0024](0024-git.md).
- A new part of the framework comes with a guide to developing it.
