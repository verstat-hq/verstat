---
type: decision
description: The checks of the documentation and the gate before a push are part of the method and ship in @verstat/method; what the first release of the method holds, what a project gets from it, and what stays in this repository. Read before changing what the method checks, what the gate runs, or what the package of the method ships.
status: accepted
date: 2026-12-11
related: [packages/method/docs/rules/gate.md, packages/method/docs/rules/documentation.md, packages/method/docs/command.md, docs/packaging.md, docs/writing-rules.md, docs/developing-the-command.md, docs/decisions/0025-first-release-behavior.md]
---

# 0011. The checks and the gate are part of the method

## Context

In the repository the framework came from, scripts held the documentation — a check of the documents and a check of the domain cards — and git ran a gate before every push. A project on Verstat needs the same, and the rules of the method mean little unchecked. The maintainer wants the documentation of projects checked and validated by scripts all the time; above all, it has to be consistent, always.

## Options

### A service package of the framework

- Decided first, on 2026-12-11: the checks and the gate in a package of their own, without a name yet, which a product installs as a development dependency.
- The checks hold the rules of the method, and would live apart from them.

### The checks in the method, the gate outside it

- Proposed by the agent on 2026-12-12.
- The maintainer rejected it: the gate before a push is certainly a rule of the method — the check of the documentation, the tests and more — while a project may extend what it runs.

### A thin first release

- Planned before 2026-12-14: a small slice of the method first, to take the whole chain through.
- Projects need the method whole from their first day, and the whole chain can be worked out on it.

## Decision

The checks are part of the method and ship in `@verstat/method`, which a project installs as a development dependency. The gate before a push is a rule of the method, and a project may add its own checks to it (the maintainer, 2026-12-14). What the gate runs — the checks of the method and the project's own scripts, not particular tools — is [0013](0013-tools-are-the-projects-choice.md).

The check of translations reads the languages of `@verstat/i18n` and the call of `setupI18n` in an application: it is a tool of the package `i18n`, and goes with that package, not with the method. It comes as parts of a check and their documentation, from which the agent of a project assembles the project's rule ([0033](0033-checks-as-parts.md)).

The first release of the method holds the rules of the agent, the rules of documentation, the gate, and the tools that check (the maintainer, 2026-12-14).

**The rules of the agent** are the whole block of how the agent works, which the maintainer accepted as it was:

- verified claims;
- task scope;
- the work report;
- documents for the agent, the conversation for the user ([0029](0029-documentation-for-the-agent.md));
- documentation first;
- documentation kept like code;
- similar code nearby is not an argument;
- file edits with the edit tools, not through the shell;
- decisions and consent ([0016](0016-decisions-and-consent.md)).

The agent keeps the documentation itself, without being asked: it records each decision when it is made, and writes the documentation of what it changes or adds in the same task, together with the code ([0029](0029-documentation-for-the-agent.md)).

**The rules of documentation:**

- The division into types of documents stays; the maintainer likes it.
- Every type is required for now. Making a core of types required and the rest optional suits the maintainer, but waits: for it, the agent would have to set up the set of types when it installs Verstat in a project.
- The type of a document is a field of its header, and the check requires by the type what it needs: a decision has a status, a task directory has its checklist before deletion, a reference names its files of code, for freshness.
- A task directory is temporary. `work/` may hold anything, from a to-do list to the plan of a large future task. A task closes by its checklist: what matters moves into permanent documents, and the directory is deleted. The maintainer likes that tasks have to be closed and deleted: in projects without that rule, a great deal of garbage piled up.
- The links in code comments are checked. In the repository the framework came from, the item numbers and the names of decisions in comments were checked, while the paths to documents were not, though 266 files of code held such paths (2026-12-14).
- Indexing and cross-linking: [0015](0015-indexing-and-cross-linking.md).

**The form.** Everything the agent must follow is a rule: its short form in the digest, the package's `AGENTS.md`, and its full text in a file of its own in `docs/rules/`. The rules of documentation are one rule in one document, and so is the gate. The procedures to install and to update Verstat are not rules, and the digest doesn't point to them: the template of a project's `AGENTS.md` leads to installing, and the map of the method, which the root map of a project links, to updating.

**The tools that check** hold:

- the header and the type of each document;
- the map: that it is not behind the headers, and that every document is on it;
- the links and anchors in documents, and the paths in code comments; an example of a link in backticks is not a link;
- item numbers and relations, against the project's registry;
- task directories: a closed checklist means the directory must be deleted, and a directory that something refers to can't be deleted;
- the markers of outdated content in every section;
- that the paths in the rules of the agent exist;
- the size of what the agent always reads;
- that the import lines match the installed packages;
- the form of domain cards, by keys, not by headings;
- freshness against changes of the code, as a warning only.

The command `verstat` only checks, builds the maps and runs the gate; there are no commands to install ([0007](0007-connecting-a-project.md)). The settings of a project, in `verstat.config.json`, are the exclusions from the map, the limit of size and the project's own commands of the gate. The words of the relations live in the registry of item numbers.

**What a project gets** is the package `@verstat/method`, laid out as the agent proposed and the maintainer accepted on 2026-12-14:

- the digest of the rules, `AGENTS.md`;
- a README for people on npmjs.com, and a changelog with a line for each change;
- in `docs/`: the map of the package's documents, a file for each rule, the procedures to install and to update, the reference of the command, and the upgrade notes of every version ([0008](0008-upgrade-notes.md));
- templates: the project's `AGENTS.md` with its two lists of actions ([0016](0016-decisions-and-consent.md)), `verstat.config.json`, the registry of item numbers, a document of each type, and a task directory;
- the command `verstat`, and the built tools behind it.

Every package has documents with headers and their map, an `install.md`, and its upgrade notes.

**What stays in this repository**, and is not given to projects: the decisions of the framework; the rules of packaging, what of the documentation and the code goes into a package; the order of releasing; how a rule of the method is written; the sources and the tests of the tools. The maintainer: a developer working in a project doesn't need to know why a package decided something, and the decisions are internals. Nor does a project get rules about language ([0014](0014-languages.md)).

## Consequences

- Every project runs the same checks of the method and the same gate before a push, with its own commands added.
- The rules, the checks and the gate change together, in one package and one version ([0006](0006-versions-and-releases.md)).
- The first release is larger than the thin slice planned before it. The repository the framework came from, moving onto the method, gives every one of its documents a header, and the release of `ui` waits for that work.
- What the command checks and how it runs: [the reference of the command](../../packages/method/docs/command.md). What fails the check: [the rule of documentation](../../packages/method/docs/rules/documentation.md). The gate: [the rule of the gate](../../packages/method/docs/rules/gate.md). What a package publishes: [packaging](../packaging.md).

## History

- 2026-12-12: changed. On 2026-12-11 the checks were to go into a service package of the framework, without a name; that package was also to carry the check of translations.
- 2026-12-12: specified. The check of translations goes with the package `i18n`, not with the method.
- 2026-12-14: confirmed. The gate is a rule of the method, and a project may add checks to it; the composition of the first release was decided.
- 2026-12-14: changed by [0016](0016-decisions-and-consent.md). The rules of the agent are eight: the eighth is decisions and consent.
- 2026-12-15: changed. The upgrade notes of every version replaced the migration documents ([0008](0008-upgrade-notes.md)); the reference of the command joined the package; every package has documents with headers and their map, an `install.md`, and its upgrade notes.
- 2026-12-17: changed by [0029](0029-documentation-for-the-agent.md). The rules of the agent are nine: the ninth is documents for the agent, the conversation for the user. Documentation first takes the decision in the conversation before it is recorded, and documentation in the same task as code became documentation kept like code, for all of the documentation.
- 2026-12-18: specified by [0033](0033-checks-as-parts.md) and [0032](0032-open-markets-and-languages.md). The check of translations read the closed list of languages `AppLanguage` and held one rule for the letters of one language; the languages are open now, and the check comes as parts from which a project assembles its rule.
- 2026-12-22: changed by [0044](0044-rules-a-package-brings.md), on the maintainer's word: the digest of a package holds only what the agent of a project does or doesn't do in its product. The digest of the method lost its line to the map of the package, which the root map of a project links already, and its section on installing and updating Verstat: on 2026-12-14 it had a line pointing to each procedure. The template of a project's `AGENTS.md` leads to installing, the map of the method lists the procedure of updating, and `verstat check` names it when a newer version is out.
