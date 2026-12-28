---
type: guide
description: How to write a rule of the Verstat method and its short form in the digest, what the digest of any package holds — only what the agent of a project does or doesn't do in its product — and in the digest of which package a rule goes. Read before adding or changing a rule in packages/method/docs/rules/, or the digest of a package.
related: [docs/packaging.md, docs/releasing.md, docs/package-boundaries.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/decisions/0014-languages.md, docs/decisions/0016-decisions-and-consent.md, docs/decisions/0029-documentation-for-the-agent.md, docs/decisions/0044-rules-a-package-brings.md]
---

# Writing a rule of the method

How the rules of the method are written in this repository. Projects don't get this document: it is about writing the method, not about following it.

## What a rule is

Everything the agent of a project has to follow is a rule: a file in `packages/method/docs/rules/` with the header `type: rule`, and its short form in `packages/method/AGENTS.md`. The rules of documentation and the gate are rules too, each one document. Procedures — installing, updating, migrating — are not rules, and the digest doesn't point to them: the template of a project's `AGENTS.md` leads to installing, the map of the method, which the root map of a project links, lists the procedure of updating, and `verstat check` names it when a newer version is out.

## Prohibitions that name the action

- Write a rule as prohibitions that name the action: "Don't push before the gate passes", not "Be careful with pushing". An action can be compared with what the agent did; a quality can't.
- Write "never" only where the prohibition is absolute. Where the user may allow the action, write "don't … unless the user tells you to", or "ask before …". Absolute words that are not meant as absolute make the agent ask for approvals nobody needs, and the caution piles up over the sessions.
- Give the reason, and an example where there is one. A rule without a reason is followed to the letter and broken in the first case it didn't foresee.

## The user, and no role

- The human in a rule is "the user", as Anthropic's documentation calls them. The method doesn't set how the agent addresses the user — by name, formally or not, in which language: that is each person's own setting, in their agent's personal memory.
- Don't give the agent a role or a persona: no "you are a senior developer", no "you own this codebase". The guides of the agent tools for instruction files don't use roles, and where it was measured, a phrase that made the agent the owner of a codebase made it change things nobody had asked for.
- Write neutral examples: no names of people, of products, or paths of one particular project.
- Don't name a form of showing things to the user — a kind of artifact, a tool, a file format: they change faster than the method. A rule says what the user has to see, and leaves the form to the agent: `packages/method/docs/rules/documents-for-the-agent.md`.

## What a project gets

A project gets only what it follows or uses. Don't put into a rule:

- the language of conversation or of documentation — each project decides that;
- how packages are built and released;
- why the framework decided something — the decisions stay in this repository.

## The short form

- In `packages/method/AGENTS.md`, a rule takes one to three lines, followed by a line `Full text: ` with the path to its file.
- The digest is loaded into every session of every project. Every line costs in all of them and counts toward the limit on what the agent reads at the start of a session, so keep it short and leave the details to the full text.
- A digest — the method's, or that of any package with rules — holds only what the agent of a project does or doesn't do in the code and the documents of its product: the rules of working with the package. A product never edits the package, so nothing about the package itself goes into it: how it is built and developed, its decisions and their reasons, its build, its release and its own checks, its history, links to the internal documents of the framework. The reasons stay in the decisions, connecting the package in its `install.md`, and the details in its documents. Read every line of a digest against this before you change it.
- A rule is in one digest, that of the package by whose names the mistake is made: a project that has the mistake within reach then has the rule, and one without the package doesn't pay for it. Where the mistake can be made by the names of two packages, it goes to the lower one by the [levels](package-boundaries.md#the-levels), which a project has wherever it has the upper one. It goes to the upper one only where it isn't true without it: `restricted` is declared in a model of `@verstat/contract`, and hides nothing without the mask of `@verstat/server`, whose digest has the rule. Don't repeat a rule in a second digest: it costs every session twice, and the two texts part. A trap of another package inside of the mistake is named in the same rule, as the `null` of a hook of `@verstat/api-client` in the rule of `@verstat/forms` about a port.
- Write paths from the project root: `node_modules/@verstat/method/docs/rules/<file>.md`. Never a relative link: in a file read through a symlinked directory it resolves to the wrong place, and the agent's search skips `node_modules`, so a path that names the file is the only reliable way to it.

## Changing a rule

- A change after which the documentation of existing projects stops passing the checks, or which requires a project to change something, is breaking. Like every change of the method, it comes with a changeset, whose upgrade note says what to do in a project, step by step, and how to check it: `docs/releasing.md`.
- When you add, rename or remove a rule, or change its description, update the digest, and run `verstat map`: it rebuilds the package map, `packages/method/docs/MAP.md`, from the headers.
