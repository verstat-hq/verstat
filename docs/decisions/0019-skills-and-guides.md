---
type: decision
description: A procedure with a checkable result becomes a skill, a guide keeps only the norms that apply beyond one procedure, and a few rules say how skills are composed, bounded and checked. Read before turning a procedure into a skill, or before writing a guide.
status: accepted
date: 2026-08-15
related: [docs/decisions/0012-skills-in-packages.md, docs/decisions/0021-domain-cards.md, packages/method/docs/rules/documentation.md]
---

# 0019. A procedure is a skill, and a guide keeps only norms

## Context

Adding an entity goes through the model, the migration, the permissions, the backend, the frontend, the form, the localization and the preview. In the repository the framework came from, this path existed in three forms at once: in memory, in a guide of 171 lines, and in a second guide of 348 lines that described the same steps in more detail, and in places differently.

What came of it in practice: the work was done as one big piece. Thirty-odd files went into one change, the meaningful edit drowned among the mechanical ones, and a review couldn't verify such a change, only take it on trust. The order of the steps was reconstructed anew every time, and some steps were lost: the permissions of one entity had to be redone after it was built.

Why a guide doesn't cure it. A guide has to be remembered and opened. A skill of Claude Code is picked up by itself: its description is in the list the agent sees, and it is called by name. What isn't called isn't used, and the second guide proved it: the procedure was written down, and its steps were still assembled anew.

How this differs from an orchestrator of agents in another project. There, skills and runbooks exist for autonomy: their steps are approved in advance, so the agent runs them without asking at each one. That cures a distrust of documentation that an agent wrote and nobody proofread. Here the documentation is trusted, so that reason doesn't carry over, and the line has to be drawn by another criterion: how the task is decomposed.

## Options

### Three kinds: guide, runbook, skill

As in that orchestrator: a guide is knowledge, a runbook is a whole task, a skill is an atomic operation.

- Each function has a word of its own.
- The middle layer can't be filled without retelling its neighbors. The guide says "the model, then the backend, then the frontend", the runbook says the same in more detail, and the skill does it. In another project exactly this gave one procedure in three copies, kept in sync by hand.
- A runbook isn't called: Claude Code has no mechanism for it, so it is just a file.
- It requires deciding in advance what counts as atomic, and that can't be decided before the first live task.

### Two kinds: guide and skill, where a skill may be composite

A skill is a procedure with a checkable result, and a composite skill calls other skills. A guide is a norm that is not tied to one procedure.

- One mechanism instead of two: everything that runs is called by name.
- The question of granularity goes away: a skill is atomic until it has to be composed.
- Repeated steps are not duplicated: the migration, the skeleton of a slice and the form are needed by every entity, and live in one copy.
- The word "skill" comes to mean both a step and a whole task; only the description tells them apart.

### Leave procedures in guides

- No work.
- It solves none of the problems above: the procedure still has to be remembered, and its order reconstructed.

## Decision

Two kinds: guide and skill, where a skill may be composite.

### 1. Two kinds

- **A skill** is a procedure with a checkable result. It lives in `.claude/skills/<name>/SKILL.md`.
- **A guide** is a norm that cuts across procedures and is not tied to one. It lives in `docs/guides/`.

Step-by-step procedures are no longer written in `docs/guides/`. Guides keep the conventions of naming, git, documentation, the local environment and permissions: what applies also where there is no skill.

The answer to "why" goes into neither: it lives in the references and the decisions.

### 2. A skill may be composite

A composite skill calls other skills; it doesn't retell their steps. When a composite skill and a skill it calls disagree, the skill it calls is right.

The order of the steps is written in exactly one place, the composite skill. Once a single skill starts describing its place in the chain — "runs after the data layer" — the order spreads, and its copies drift apart.

> [!UNACCEPTED] The released method doesn't describe composite skills: it says only that one procedure lives in one place, and that a skill is right where a guide disagrees with it: [skill or guide](../../packages/method/docs/rules/documentation.md#skill-or-guide).

### 3. A utility is a skill with no place in the order

Skills are of two sorts, and the rule of one place for the order applies only to the first.

- **A step** is called once, at a set place in the order, such as the migration, the data layer or the skeleton of a slice.
- **A utility** is called any number of times, from different places, and has no place in the order at all, such as localization.

Why a utility can't be a phase. The keys of localization are needed by the form, the select, the preview and the list, each at its own moment. A phase "localization" at the end of the chain would make the skill of the form leave hard-coded or empty labels behind, a state that fails its own check; and the skill of localization would then reconstruct from the code which keys are needed at all. Called from the form, it avoids both.

The limit without which utilities multiply: a utility is allowed only if it has a checkable result and prohibitions of its own. Otherwise it is not a skill but a convention, and its place is a guide. The naming of variables applies to everyone, but it has no checkable result.

A prohibition the callers keep: if a utility owns a file, the skills that call it write to that file only through it. A second way to the same file cancels the utility's rules the same day: the skill of localization checks for duplicates, and a form that adds a key past it bypasses that check.

> [!UNACCEPTED] The released method doesn't divide skills into steps and utilities, and has no rule about a file that a skill owns: [skill or guide](../../packages/method/docs/rules/documentation.md#skill-or-guide).

### 4. No skill before the means to check its result

A checkable result is not a wish but what defines the kind: a skill without one can't be told from a guide that pretends to be a procedure. So if there is no means to check the result, it is created in the same change as the first skill that needs it.

The case at hand was localization. Nothing could check it: no command compared the keys used in code with both locales, or caught untranslated strings in the markup. The utility to be called most often had the weakest result of all. So the decision creates a command, after the model of the check of the documentation: every key used exists in both locales, every key that exists is used, and the markup has no hard-coded strings.

> [!UNACCEPTED] The released method defines a skill by its checkable result, and its template asks how the result is checked, but it doesn't require the means of the check to come with the first skill: [the template of a skill](../../packages/method/templates/documents/skill.md).

### 5. Two questions set the bounds of a skill, not the amount of work

- **Where checkability ends.** "The migration applied" can be checked; "the schema is designed" can't.
- **Where a decision begins.** "Which columns" is a decision, and arrives as a parameter; "how to write a foreign key" is a convention, and belongs in the skill.

Hence the rule of splitting: split by checkable results, not by files. A data repository without its service has no result of its own, so the two are one skill, however large.

> [!UNACCEPTED] The released method doesn't say how to bound or split a skill; its template asks only what has to be decided before the skill starts: [the template of a skill](../../packages/method/templates/documents/skill.md).

### 6. The prohibitions are a required section, and a load-bearing one

The list of what a skill doesn't do is not a warning but the interface by which skills fit together. The bounds of all the skills together have to cover the task with no holes and no overlaps, and that is checked by adding up their lists, before the first run.

There are four kinds, and all four have to be considered:

- **A bound**, against running into the next skill: "doesn't create the Drizzle schema, that is the next skill".
- **A decision**, against choosing what is decided above: "doesn't decide whether a table is needed, or which fields it has".
- **Fitting the result**, against green instead of a fix: "doesn't change the conformance threshold to make it green; stops and reports".
- **The irreversible**: production, a remote database, history — "doesn't touch `--remote`".

Without this section a skill degenerates into a retelling of the documentation: its steps can be reconstructed from the code and the guides, its prohibitions can't.

> [!UNACCEPTED] The released template of a skill has a section of what not to do, `Don't`, without the four kinds: [the template of a skill](../../packages/method/templates/documents/skill.md).

### 7. The required sections of a skill

```text
input          what is decided above, and arrives as parameters
steps          what to do
result         how to check that the skill is done
prohibitions   of the four kinds
knowledge      links to the references and the decisions
```

The released template of a skill has the same five sections, as `Input`, `Steps`, `Check`, `Don't` and `Background`: [the template of a skill](../../packages/method/templates/documents/skill.md).

### 8. What a skill gathers is written down

A skill that gathers information about an entity — its attributes, its relations, the policy of its deletion, its permissions — leaves a written card of the model, instead of carrying the answers away in the conversation. The card is the input of every later skill at once; without it, each of them asks the same questions again.

The carrier already existed: at the time of the decision, a page of models in the task directory, and since 2026-08-16 the domain cards ([0021](0021-domain-cards.md)).

> [!UNACCEPTED] The released method has domain cards, kept by the rule of documentation, but doesn't require a skill to write one: [domain cards](../../packages/method/docs/rules/documentation.md#domain-cards).

## Consequences

- A task stops being one piece: each phase has its own checkable result, its own commit and its own report, so a review can verify it. The order of the steps is no longer reconstructed every time. Repeated steps live in one copy. The prohibitions make the fit between skills checkable by adding up their lists.
- The word "skill" is overloaded: it names one step and a whole task. Nothing checks the rule "refer, don't retell" automatically; it has to be watched by eye.
- Skills are committed the usual way, and nothing has to move. Corrected on 2026-08-15, after the first skill: the claim that `.gitignore` needed no change was wrong. It ignored `.claude/*` except `settings.json`, so a new file under `.claude/` was ignored silently, and `git commit` answered "nothing to commit". Exceptions were added for `launch.json` and for the directory `skills/`. The exception has to allow the directory itself: git doesn't look inside an excluded directory, so a rule for the files in it never applies.
- The guides of the time that held procedures were to become skills, one of them a composite skill. The guides of norms — naming, git, documentation, the local setup, deployment, the agent's permissions — stay guides.
- Skills are written for a live task, not in advance: a procedure written for no task comes out wrong, as the guides of the time showed, with one path described in two ways. The first set is taken from the nearest task and refined on it. The decision guessed about ten skills for adding an entity, from the model to the preview, as an assumption for the first implementation to check, not as part of the decision.

## History

- 2026-08-15: made in the repository the framework came from, and corrected there the same day, after the first skill, about `.gitignore`.
- 2026-08-16: the domain cards became the carrier of what a skill gathers ([0021](0021-domain-cards.md)).
- 2026-12-15: moved to the framework with the method. The statements that the released method doesn't follow are marked where they stand. The skills that the framework itself provides ship in its packages and are linked into projects: [0012](0012-skills-in-packages.md).
