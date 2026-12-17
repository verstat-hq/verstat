---
type: decision
description: A project's documentation is written for the agent, and the user is told things in the conversation, in the clearest form at hand; decisions are made in the conversation and the agent records them without being asked; the method names no form of showing. Read before changing how the rules address the user, documentation first, or documentation kept like code.
status: accepted
date: 2026-12-17
related: [packages/method/docs/rules/documents-for-the-agent.md, packages/method/docs/rules/documentation-first.md, packages/method/docs/rules/documentation-with-code.md, docs/writing-rules.md, docs/decisions/0011-checks-and-the-gate-in-the-method.md, docs/decisions/0016-decisions-and-consent.md]
---

# 0029. The documentation is for the agent, and the user gets the conversation

## Context

The method made the documentation also the channel between the agent and the user: the agent wrote a document, the user read it, discussed it and approved it, and only then came the code. That was the rule of documentation first, and the rule of documentation in the same task as code covered only the documents that describe the code.

In practice it doesn't work that way. An agent writes more documents than a person can read: plans, decisions, notes of tasks, references. The user talks to the agent in the conversation and decides there; a document sent for approval is approved unread, or waits. What has to be seen rather than read — a structure, a flow, a comparison — the agent can show in the conversation itself, laid out for reading: broken into parts, the main thing marked, instead of a wall of text.

At the same time the documentation is what the agent needs: the course of the discussions, the decisions made, the tasks, the notes, the reference of the code. For the agent the internal documentation counts as much as the code, and has to be kept the same way: by the rules, without the user saying "write it down" or "update it". When the user says "implement it", they don't say which files to write.

## Options

### Keep the documentation as the channel to the user

- Nothing changes in the rules.
- The user has to read documents to approve them, or approves them unread; the work waits for a reading, or goes on without one.
- A document written to be read by the user is written for two readers, and serves the agent worse.

### Separate documents for the user and for the agent

- Each reader gets a text written for them.
- Twice the documents, which drift apart, and the user still has to read files.

### The documentation for the agent, the conversation for the user

- The documentation has one reader, and is kept like the code.
- The user follows the work and decides in the conversation, where the agent shows the essence.
- Recording a decision is the agent's own job: with nobody to remind it, it has to be done every time, or the decision is lost between sessions.

## Decision

The documentation for the agent, the conversation for the user (the maintainer, 2026-12-17). Five principles:

1. **The project's documentation is for the agent:** the course of the discussions, the decisions made, the tasks, the notes, the reference of the code. A person doesn't read it at that volume, and doesn't have to.
2. **With the user, in the conversation, and so that it is seen:** where something has to be seen, in the clearest form at hand; broken into parts, with the main thing marked, instead of a wall of text.
3. **Decisions are made in the conversation, and a document only records them:** the agent shows the essence, the user decides, and the agent records the decision. Nobody has to read a file to approve it.
4. **The documentation is kept like the code:** by the rules and without reminders; the user doesn't have to say "write it down", "update it" or "fix it there".
5. **Only principles:** the method names no forms, tools or formats of showing things to the user. They change faster than the method, and it can't keep up with them.

In the method:

- a new rule, [documents for the agent, the conversation for the user](../../packages/method/docs/rules/documents-for-the-agent.md), holds principles 1, 2 and 5;
- [documentation first](../../packages/method/docs/rules/documentation-first.md) holds principle 3: first the agreement in the conversation, then the record, then the code; the decision still comes before the code;
- documentation in the same task as code becomes [documentation kept like code](../../packages/method/docs/rules/documentation-with-code.md), principle 4, and covers all of the documentation: decisions, tasks, notes, the course of the discussion;
- the template of a decision starts as `accepted`: a decision is recorded when it has been made;
- a rule of the method names no form of showing: [writing rules](../writing-rules.md).

## Consequences

- The rules of the agent are nine ([0011](0011-checks-and-the-gate-in-the-method.md)). The change goes into 0.1.0, before its first publication, so it needs no changeset ([releasing](../releasing.md)).
- The user no longer reads the records. What the agent recorded, and where, it names in the conversation, in short, and in the report of the task.
- How the agent shows a thing is left to what it has at hand; the method doesn't have to follow the tools of showing.
- A document that a product gives its own users is outside these rules: it is part of the product.
