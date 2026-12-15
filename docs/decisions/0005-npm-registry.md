---
type: decision
description: The @verstat packages are published straight to npmjs.com, as public packages of the npm organization verstat, with no intermediate registry. Read before changing where or how the packages are published.
status: accepted
date: 2026-12-11
related: [docs/releasing.md, docs/packaging.md, docs/decisions/0003-github-organization-open-repository.md]
---

# 0005. The packages are published to npmjs.com, under the scope `@verstat`

## Context

Once the framework leaves the repository of the products ([0002](0002-repository-of-its-own.md)), the products and new projects take its packages from a registry. On 2026-12-11 the scope `@verstat` on npmjs.com was free: there was no organization, no user and no package under that name.

## Options

### The registry of GitLab first, npmjs.com later

- Decided first, on 2026-12-11; the record keeps no reason for the intermediate step.
- With the repository on GitHub ([0003](0003-github-organization-open-repository.md)), a registry of GitLab, apart from the repository, would split the code and the packages between two platforms.

### GitHub Packages

- There the scope of a package is the owner of the repository, and the name `verstat` on GitHub is taken: `@verstat/*` can't be published there.

### npmjs.com from the first release

- The packages are public from the first release, and installing them needs no token.
- The scope `@verstat` was free.

## Decision

The packages go straight to npmjs.com, public, under the organization `verstat` (the maintainer, 2026-12-12). One scope holds several packages: one for each package of code, and `@verstat/method`.

The organization `verstat` on npmjs.com was created on 2026-12-12, on the free plan for unlimited public packages.

## Consequences

- Anyone can see and install the packages from their first release, without a token.
- Only publishing needs access. When this was decided, that meant an npm token; the release now publishes through npm trusted publishing from the release workflow, and the first publication of a new package is made from the maintainer's machine ([releasing](../releasing.md)).
- Without a scope, the name `verstat` on npm belongs to someone else's package, created in 2013 and last changed in 2022. `create-verstat` was free on 2026-12-12, in case a command to create a project is ever needed ([0007](0007-connecting-a-project.md)).

## History

- 2026-12-12: changed. On 2026-12-11 the decision was the registry of GitLab first, then npmjs.com. With the repository on GitHub ([0003](0003-github-organization-open-repository.md)), the intermediate registry fell away.
