---
type: decision
description: A check that the framework gives a project — first of them the check of translations against text written straight into the code — comes as parts and documentation, from which the agent of a project assembles the project's own rule; there is no one rule fixed for a language. Read before adding a check to a package of code, or changing the check of translations.
status: accepted
date: 2026-12-18
related: [docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/decisions/0013-tools-are-the-projects-choice.md, docs/decisions/0032-open-markets-and-languages.md, docs/decisions/0036-dates-and-times.md, docs/decisions/0039-languages.md, docs/decisions/0040-moving-values-and-i18n.md]
---

# 0033. A check of the framework is parts and documentation, and the agent of a project assembles its rule

## Context

The check of translations of the repository the framework came from had one rule, fixed in its script: text with Ukrainian or Russian letters between tags, or in the properties `label`, `title`, `placeholder`, `aria-label` and `alt`, was an error, with one directory of an application as the exception. With open languages ([0032](0032-open-markets-and-languages.md)), a rule bound to one script fits one kind of project: another project may forbid Cyrillic and allow only Latin, or allow only Arabic.

## Options

### One rule, fixed in the package

- Nothing to set up in a project.
- The rule fits the projects whose language it was written for, and is wrong for the others.

### Parts of a check and documentation, from which a project's rule is assembled

- Each project gets the rule its language needs.
- The agent of a project has to assemble the rule, by the documentation of the package.

## Decision

The maintainer decided on 2026-12-18, in their own words retold: a check depends on the language a project is written in; the framework can still hand over ready parts, from which a project assembles what it needs — where one forbids Cyrillic, another allows only Latin, a third only Arabic text; the task of the framework is to give the tools and the documentation of their use, so that the agent sets up each project as it needs.

This is said of the framework as a whole. A package gives the parts of a check and the documentation by which the agent of a project assembles the project's rule; no rule is fixed for a language. Its first use is the check of translations against text written straight into the code, which moves with the package of languages ([0011](0011-checks-and-the-gate-in-the-method.md)).

The agent proposed how to lay that check out in parts; this was not discussed, and is settled when the package is prepared:

- where to look: text between tags, properties that hold labels, strings in code;
- what counts as text: a script of Unicode, such as `\p{Script=Cyrillic}`, `\p{Script=Latin}` or `\p{Script=Arabic}`, or any letter — checked in Node 24, where the Cyrillic script catches Kazakh text too;
- what to do with what is found: forbid it outside the dictionary, or forbid it at all, as in a project written only in Latin;
- exceptions: directories, and a mark at the place.

Where the settings of such a rule live is decided then too: `verstat.config.json` of the method rejects keys it doesn't know.

## Consequences

- A package that gives a check gives its parts and the documentation of their use, and the installation of the package tells the agent to assemble the project's rule.
- The check of translations stops assuming the letters of one language: a project's rule says what its text is.
- The check is held by the gate of the project, through its own scripts or `gate.commands` ([0013](0013-tools-are-the-projects-choice.md)).
- `@verstat/values` gives a check that goes out with the kit (the maintainer, 2026-12-18): a plugin of Biome against the time zone of the device, which the agent of a project turns on for the code of its applications, in the project's `biome.json` ([0036](0036-dates-and-times.md)).
