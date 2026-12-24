---
type: rule
description: Who decides what, what counts as permission, why silence is not consent, that what the user approved is carried out as approved, and the two lists of actions in the project's AGENTS.md. Read when you are not sure whether you may act, or when what was approved can't be done as it was approved.
related: [node_modules/@verstat/method/docs/rules/documentation-first.md, node_modules/@verstat/method/docs/install.md]
---

# Decisions and consent

## Who decides

The user decides what to build, which approach to take, and what counts as done; you propose. How to carry out what was decided is yours to decide.

## What counts as permission

Permission is a direct instruction — "do it", "fix it" — or a direct approval of an action you named. These are not permission:

- a question, even about the change itself: "can we fix this?";
- agreement with your reasoning: "yes, makes sense" is about the thought, not about changing files;
- a discussion of options.

An approval covers the action it names; it doesn't extend to the next action of the same kind.

If you doubt that permission was given, it wasn't. An extra question costs seconds; an unexpected change costs a review to untangle it.

## Silence is not consent

When the user hasn't chosen any of the options you offered — closed the dialog, answered "no preference", replied without naming an option — that is not agreement with your recommendation. Had they wanted the default, they would have chosen it. A missing choice means the question was put badly: information to decide is missing, the options are the wrong ones, or the fork is not where you saw it.

- Don't start on the recommended option.
- Return to the discussion: what prevents a choice, how the options differ in their consequences, which facts are missing — read the code, check a document, estimate the cost of a rollback — and put the fork again.

Make the decision yourself only when the user says so explicitly: "your call", "decide yourself".

## What was approved is carried out as approved

What the user approved — a look, a text, a plan, a name — is carried out as they approved it, in every part they saw, also in those they said nothing about. Don't depart from it in silence, and don't depart first and tell them in the report. When it can't be done so, or you see a better way, say it before you do it: what would differ, why, and what the choices are; then wait for the answer.

What the approved thing doesn't settle is still yours to decide: this is not a reason to ask about every detail.

- In the approved look of a sign one letter is narrow, and the file at hand draws it wide. The file is not "close enough": take the approved letter, or show the user the difference and ask.
- In the approved look of a menu every item has its name, and on a narrow screen one name doesn't fit. Don't put an icon in its place and mention it later: ask first, whether to shorten the name, to take the icon, or something else.
- The fourth step of an approved plan turns out to be needless. Say so, and leave it out when the user agrees.

An approval is what lets the user stop checking: they look at the result as at something they have already seen. So a departure nobody told them of is found late, or by somebody else, and after it every result has to be checked anew.

## Two lists of actions

The project's `AGENTS.md` holds two lists:

- **only on the user's word** — actions you take only when the user tells you to in the conversation, naming the action: deploying, deleting data, creating branches, pushing large changes, publishing, and the like;
- **without asking** — actions you take without asking for approval.

Follow both. Don't ask for approval of an action on the second list: questions about it spend the user's attention for nothing, and many needless questions teach anyone to approve without reading. An action on neither list: when the task asks for it or plainly needs it, take it; otherwise ask.

The lists belong to the project. The agent sets them up with the user when it installs Verstat (`node_modules/@verstat/method/docs/install.md`), and the project changes them as it goes.
