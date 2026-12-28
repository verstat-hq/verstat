---
type: map
description: Every document of @verstat/method, with what it is about and when to read it. Read it to find the document you need.
---

# Map of @verstat/method

Built by `verstat map` from the headers of the documents. Don't edit it by hand: change a header and run `verstat map`.

- `node_modules/@verstat/method/docs/command.md` — The command verstat — check, map and gate — how to run it, its settings in verstat.config.json with their defaults, its output and its exit codes. Read before you run the command or change its settings, and when you read what it reports.
- `node_modules/@verstat/method/docs/install.md` — How the agent connects a project to Verstat, new or existing — in a new project, first a conversation with the user, then everything in one pass — and checks that it is connected; there is no install command. Read when the user asks to start a project on Verstat or to connect Verstat to a project.
- `node_modules/@verstat/method/docs/rules/decisions-and-consent.md` — Who decides what, what counts as permission, why silence is not consent, that what the user approved is carried out as approved, and the two lists of actions in the project's AGENTS.md. Read when you are not sure whether you may act, or when what was approved can't be done as it was approved.
- `node_modules/@verstat/method/docs/rules/documentation-first.md` — Significant development starts with a decision the user makes in the conversation and the agent records, and only then code; what counts as significant. Read before starting a feature, choosing a library or a tool, or changing the architecture.
- `node_modules/@verstat/method/docs/rules/documentation-with-code.md` — Keep the documentation like the code, in the same task and without being asked — record each decision when it is made, keep the task and its notes as you go, and update the documents that describe the code you change. Read when a decision is made, or when a change of code touches something a document describes.
- `node_modules/@verstat/method/docs/rules/documentation.md` — How the project's documentation is kept — the types of documents, the header, the map, links and numbered items, domain cards, task directories, marks of outdated content — and what the check fails on. Read before you write, move or delete a document.
- `node_modules/@verstat/method/docs/rules/documents-for-the-agent.md` — The project's documentation is written for the agent, and the user is told what matters in the conversation, in the clearest form at hand, instead of being sent to read files. Read before you show the user a plan, a decision or a report, or point them to a document.
- `node_modules/@verstat/method/docs/rules/file-edits.md` — Edit files with the agent's edit tools, not through the shell; a script only for one uniform edit across many files. Read before changing files.
- `node_modules/@verstat/method/docs/rules/gate.md` — Every change passes the gate before it is pushed — what the gate runs, how the project extends it, and why it is not bypassed. Read before a push, and when the gate fails.
- `node_modules/@verstat/method/docs/rules/similar-code-is-not-an-argument.md` — Code nearby shows what is, not what should be; justify a choice by a rule, a decision or a reason. Read when you are about to follow a pattern because the code next to it does so.
- `node_modules/@verstat/method/docs/rules/task-scope.md` — Do exactly what the task asks; name related problems in the report instead of fixing them. Read when you notice a problem outside the task.
- `node_modules/@verstat/method/docs/rules/verified-claims.md` — Don't state a fact about the code that you have not checked; mark what you have not checked as an assumption. Read when a report, a document or a plan of yours states facts about the code.
- `node_modules/@verstat/method/docs/rules/work-report.md` — What a report on finished work names — what was done, what was not and why, what remains unchecked, and the assumptions. Read before reporting on a task.
- `node_modules/@verstat/method/docs/update.md` — How the agent updates the Verstat packages of a project — what to tell the user first, how to step through the breaking versions, and how to follow the upgrade note of every version, find every place it names and check each one. Read when `verstat check` reports a newer version, or when the user asks to update Verstat.
- `node_modules/@verstat/method/docs/upgrades/0.1.0.md` — How a project gets @verstat/method 0.1.0 — the first release, so there is nothing to move from, and it is installed. Read when you install Verstat at 0.1.0.
- `node_modules/@verstat/method/docs/upgrades/0.1.1.md` — How a project moves to @verstat/method 0.1.1 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.1.1 or past it.
- `node_modules/@verstat/method/docs/upgrades/0.1.2.md` — How a project moves to @verstat/method 0.1.2 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.1.2 or past it.
- `node_modules/@verstat/method/docs/upgrades/0.1.3.md` — How a project moves to @verstat/method 0.1.3 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.1.3 or past it.
- `node_modules/@verstat/method/docs/upgrades/0.2.0.md` — How a project moves to @verstat/method 0.2.0 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.2.0 or past it.
- `node_modules/@verstat/method/docs/upgrades/0.3.0.md` — How a project moves to @verstat/method 0.3.0 — nothing changed in this package in this version. Read when you update Verstat to 0.3.0 or past it.
- `node_modules/@verstat/method/docs/upgrades/0.4.0.md` — How a project moves to @verstat/method 0.4.0 — nothing changed in this package in this version. Read when you update Verstat to 0.4.0 or past it.
- `node_modules/@verstat/method/docs/upgrades/0.5.0.md` — How a project moves to @verstat/method 0.5.0 — nothing changed in this package in this version. Read when you update Verstat to 0.5.0 or past it.
- `node_modules/@verstat/method/docs/upgrades/0.5.1.md` — How a project moves to @verstat/method 0.5.1 — nothing changed in this package in this version. Read when you update Verstat to 0.5.1 or past it.
