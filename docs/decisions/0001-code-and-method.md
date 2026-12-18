---
type: decision
description: Verstat is code and a method; its documentation falls into three layers by who reads it, and the method is a package of its own, @verstat/method, versioned like an API. Read before deciding where a document, a rule or a skill of the framework belongs.
status: accepted
date: 2026-12-12
related: [docs/decisions/0006-versions-and-releases.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/packaging.md]
---

# 0001. Verstat is code and a method, and the method is a package of its own

## Context

The work to publish Verstat started out treating the framework as its packages of code. On 2026-12-12 the maintainer corrected that: Verstat is not a package like Vue, React or Express, but a framework for agentic development, and it has no less documentation than code. A project that connects Verstat should at once get everything made for agentic development, not only code for a site or a server.

In the repository the framework came from, the rules of the agent, the rules of keeping documentation, the checks and the gate were mixed with the rules of that repository and of its products. To give them to other projects, they had to be told apart.

An earlier decision of the framework already named documentation, not code, as its main artifact. It left the repository and the publishing of the packages outside its scope: [0002](0002-repository-of-its-own.md) and [0005](0005-npm-registry.md) decide them.

## Options

### Packages of code only

- What the work first assumed: each package publishes its code and the documents of its API.
- A project gets code for a site or a server, and none of the rules, checks and templates made for agentic development.

### Code and a method, the method a package of its own

- A project gets the rules of work and of documentation, the checks and the templates, whichever packages of code it uses.
- The rules get the version of the package, so a change of a rule reaches a project only through a release, like a change of an API.
- A rule can't be made stricter freely: a rule that existing projects fail is a breaking change.

## Decision

Verstat is code and a method. Its documentation falls into three layers, by who reads it:

| Layer | What it holds | Where it lives | Who gets it |
|---|---|---|---|
| 1. How the framework is developed | decisions about its design, its requirements, how it is tested, guides to changing it | this repository | the framework only |
| 2. How code is written on Verstat | the API; the rules of building on the code, such as that the framework declares a mechanism and the project's domain gives its values, and the rules of models, forms and the collection; skills that write code | the packages of code, `@verstat/*` | whoever installs a package |
| 3. How a project on Verstat is kept | the layers of documentation, decisions, task directories, domain cards, the rules of the agent's behavior, the checks of the documentation, templates | `@verstat/method` | a project on Verstat |

The division appealed to the maintainer when it was proposed. Skills are divided by the same layers: the skills that write code ship with the packages of code, and the skills that keep a project ship with the method ([0012](0012-skills-in-packages.md)).

The method is a package of its own, `@verstat/method`; the maintainer chose the name. It shares the one version of all packages ([0006](0006-versions-and-releases.md)), so the rules of the method are versioned like an API: a rule after which the documentation of a project stops passing the check is a breaking change.

This repository is kept by the method like any project: it is the method's first consumer.

## Consequences

- A project chooses the packages it needs, and the method is one of them: a project may use the packages of code without it. For one planned project that would use only the front end of Verstat, the maintainer left open whether it takes the method, until the work on it starts.
- Where each document, rule and skill of the repository the framework came from belongs, layer 2 or layer 3, is settled as it moves; this decision left the boundary open.
- What the first release of the method holds: [0011](0011-checks-and-the-gate-in-the-method.md). What a package publishes, and what stays in this repository: [packaging](../packaging.md).

## History

- 2026-12-18: changed by [0031](0031-code-in-layers.md). The example of a rule of the second layer said that the kernel declares a mechanism; the framework has no package of a kernel, and the core of a project is its own domain package, so it is the framework that declares a mechanism.
