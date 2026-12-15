---
type: decision
description: The repository of the framework is on GitHub, at github.com/verstat-hq/verstat, owned by an organization of Verstat's own, and open. Read before changing where the framework is hosted, who owns it, or what of it is public.
status: accepted
date: 2026-12-12
related: [docs/decisions/0002-repository-of-its-own.md, docs/decisions/0004-mit-license.md, docs/decisions/0005-npm-registry.md]
---

# 0003. The repository is open, on GitHub, under the organization `verstat-hq`

## Context

The framework gets a repository of its own ([0002](0002-repository-of-its-own.md)). The repository it came from is on GitLab, in a group that also holds the products. The packages are public from their first release ([0005](0005-npm-registry.md)). Where the new repository lives, who owns it, and whether it is open had to be decided.

## Options

### GitLab, next to the products

- The repository the framework came from is there.
- Cloud sessions and Auto-fix of Claude Code work only with GitHub (as of 2026-12-12).

### GitHub

- Cloud sessions and Auto-fix of Claude Code work with it, and changesets has an official GitHub Action for releases.
- The name `verstat` on GitHub belongs to another organization, so the owner of the repository can't be called `verstat`.
- GitHub Packages can't serve as a registry: there the scope of a package is the owner of the repository, so `@verstat/*` can't be published there ([0005](0005-npm-registry.md)).

### The group of the products as the owner

- The framework would look like a part of the products, and would share their access and secrets.

### An organization of Verstat's own

- The framework is public, and looks like a project of its own, with its own address.
- Its access and secrets are its own: a helper, if one ever comes, gets access to Verstat and not to the products.
- It can be handed over whole.

### The name of the organization

- `verstat` is taken on GitHub.
- Names with "dev" or "js" were left out; `verstat-ai` and `verstat-io` were among the rest.

## Decision

The new repository is on GitHub (the maintainer, 2026-12-12). Its owner is an organization of Verstat's own, not the group that holds the products: the framework is public and should look like a project of its own. The organization gives it its own address, its own access and secrets, and can be handed over whole. When this was decided, the token to publish to npm was to live in the organization; the release now publishes through npm trusted publishing, without a token ([releasing](../releasing.md)).

The organization is `verstat-hq`: `verstat` is taken on GitHub, and of the names without "dev" or "js" the maintainer chose the neutral one, the home of the project, over `verstat-ai` and `verstat-io`. It was created on 2026-12-12, on the free plan. The repository of the framework is `github.com/verstat-hq/verstat`.

The repository is open (the maintainer, 2026-12-12). The code of the packages is public from their first release anyway; an open repository adds its history, its issues and its internal documentation.

The agent also proposed how to lay out the repositories of the organization: by purpose, not one per package. One repository for the framework, with its packages, the method and its site; one for deployment; later, perhaps, a template of a new project. Against a repository per package it gave the history: of the 151 commits of 90 days that touched the packages of the framework or the method, 29 touched several at once, up to six. In separate repositories each of them would have become several pull requests and a chain of releases, and the one version of all packages ([0006](0006-versions-and-releases.md)) would have had to be kept in step by hand. A repository of its own makes sense for a package with a life of its own: one that others maintain, or that is released apart.

> [!UNACCEPTED] The layout of the repositories in the organization, in the paragraph above, is the agent's proposal: the maintainer has not decided on it, and no decision about it exists yet.

## Consequences

- The framework lives apart from the products, under its own name, address and access.
- Being open, the repository needed a license ([0004](0004-mit-license.md)) and a choice about its git history ([0002](0002-repository-of-its-own.md)).
- Releases run from GitHub Actions ([releasing](../releasing.md)).
- The repository the framework came from stays on GitLab.
