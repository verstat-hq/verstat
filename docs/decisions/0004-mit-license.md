---
type: decision
description: Verstat is under the MIT license, and the license covers everything in the repository and the packages — code, documentation, and the rules and skills of the method — with no separate license for texts. Read before adding a package, a license, or content under other terms.
status: accepted
date: 2026-12-12
related: [docs/decisions/0003-github-organization-open-repository.md, docs/packaging.md]
---

# 0004. Verstat is under the MIT license, its code and its texts alike

## Context

The repository is open ([0003](0003-github-organization-open-repository.md)), and the packages are public from their first release ([0005](0005-npm-registry.md)). On 2026-12-12 the code had no license anywhere: no `LICENSE` file, and no `license` field in any `package.json`. Much of what Verstat gives is text — documentation, the rules of the method, skills — and it had to be decided whether the texts take a license of their own.

## Options

### MIT for everything

- The most common license of JavaScript frameworks. It allows everything, and asks only that the copyright notice be kept.
- Methods and sets of skills that live next to code use it: GitHub Spec Kit, Agent OS, BMAD-METHOD, TanStack Intent, `npx skills`, skills-npm, and Next.js, which ships its documentation in its package (checked by the licenses of their repositories on GitHub, 2026-12-12).

### A separate license for the texts

- Sites of documentation do so: `react.dev` and the documentation of Azure are under CC BY 4.0.
- Anthropic's set of skills is under Apache-2.0, with a license of its own for each skill.

## Decision

Verstat is under MIT (the maintainer, 2026-12-12). MIT covers everything in the repository and in the packages: the code, the documentation, the rules and the skills of the method. There is no separate license for texts; the maintainer approved writing that down.

The `LICENSE` file is at the root of the repository, and every published package has a copy of it and `"license": "MIT"` in its `package.json`, from before the first release. The copyright holder is the maintainer, as named in [LICENSE](../../LICENSE).

## Consequences

- Anyone may use, change and redistribute Verstat, its rules and skills included, as long as they keep the notice.
- Skills are linked into a project from `node_modules`, not copied ([0012](0012-skills-in-packages.md)), so the license file always stays next to them.
- What every package carries, and how its tests compare its copy with the root file: [packaging](../packaging.md).

## History

- 2026-12-14: specified. The copyright holder is the maintainer, in the root `LICENSE` and in the copy of each package; the maintainer confirmed keeping it so. On 2026-12-12 the holder was left to settle when the repository was created.
