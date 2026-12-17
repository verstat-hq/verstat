---
type: decision
description: Whatever is written here may say that the framework grew out of products, and abstractly how something was used or researched where that explains a decision; the details of a product's business, domain and research stay out, and a mention that gives the framework nothing goes. Read before writing where a decision, a piece of research or an example came from.
status: accepted
date: 2026-12-17
related: [docs/decisions/0002-repository-of-its-own.md, docs/decisions/0003-github-organization-open-repository.md]
---

# 0028. Mentions of the products the framework grew out of stay abstract

## Context

Verstat grew in one repository together with the products built on it ([0002](0002-repository-of-its-own.md)). The decisions and the research that came from there ([0017](0017-decisions-of-the-framework.md)) often explain a choice by what happened in a product, and some of them told it with the details of the product's business and research. This repository is open ([0003](0003-github-organization-open-repository.md)): what its documents and its history say is public, and a detail of a product's business tells nothing about the framework.

## Options

### Keep the mentions as they came

- Nothing to change, and nothing to judge case by case.
- The details of a product's business and research stay public, though the framework needs none of them.

### Remove every mention of the products

- Nothing about the products is left to judge.
- The decisions lose their reasons: many explain a choice of the framework by what happened in a product, and without it the choice reads as taste.

### Keep the abstract mentions that explain a decision, and take out the details

- The chain of a decision stays readable: where a problem showed up, and how it was solved.
- Each mention takes a judgment, by common sense rather than by a list of words.

## Decision

Keep the abstract mentions that explain a decision, and take out the details (the maintainer, 2026-12-17).

1. **What may be said:** that the framework grew in one repository with products; and, without details, how something was used somewhere and what a piece of research was, where that explains how a decision was reached.
2. **What stays out:** the concrete details of a product's business, domain and research — what exactly was studied, about whom, and in what numbers. "A product built on Verstat needed the same thing twice" stays; which product, what it studied and how many sources it took go.
3. **A mention that gives the framework nothing** is removed or retold.
4. **Without fanaticism:** the judgment is by common sense, not by a list of forbidden words.

This holds for whatever is written here: documents, comments and tests, and commit messages. The rule is among the rules of this repository, in `AGENTS.md`. The rules of the method tell no story of the framework at all, since they go to every project ([writing rules](../writing-rules.md)).

## Consequences

- The record of snapshots of research sources ([0022](0022-research-source-snapshots.md)) was retold without the details of a product's research, in the commit that brought it, before the first push.
- The other mentions stay on purpose: that the framework grew with the products and that the products move to its releases, a comparison with a tool of another project, the facts of the repository the framework came from that decisions rest on, and the examples of a domain written for tests.
- A new document or commit message is written by the same rule from the start: once pushed, the history is never rewritten ([git](../git.md)).
