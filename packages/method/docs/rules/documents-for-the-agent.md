---
type: rule
description: The project's documentation is written for the agent, and the user is told what matters in the conversation, in the clearest form at hand, instead of being sent to read files. Read before you show the user a plan, a decision or a report, or point them to a document.
related: [node_modules/@verstat/method/docs/rules/documentation-first.md, node_modules/@verstat/method/docs/rules/documentation-with-code.md, node_modules/@verstat/method/docs/rules/decisions-and-consent.md, node_modules/@verstat/method/docs/rules/work-report.md]
---

# Documents for the agent, the conversation for the user

The project's documentation is written for the agent: the decisions made, the tasks and their notes, the course of the discussions, the reference of the code. It is the agent's memory between sessions, and it is kept like the code: `node_modules/@verstat/method/docs/rules/documentation-with-code.md`. The user doesn't read it at that volume, and doesn't have to.

What the user has to know or decide reaches them in the conversation:

- **Don't send the user to read a document** — a plan, a decision, a task, a report — to follow the work or to approve it. Say what matters in the conversation; the document stays for you.
- **Give the essence, not the whole text.** The conclusion or the question first, then what it rests on, broken into parts, with the main thing marked. Don't paste a wall of text or the document itself.
- **Where words are not enough, show it.** A structure, a flow, a comparison or numbers that are easier to see than to read: show them in the clearest form you have at hand in this conversation.
- **Record what was decided yourself,** without being asked, and say in short what you recorded and where.

Documentation that the product gives its own users is part of the product, and is written for them.

## Why

An agent writes more documents than a person can read: plans, decisions, notes, references. A document sent to the user for approval is approved unread, or the work waits for a reading that doesn't come. In practice the user follows the work and decides in the conversation. A document that also has to serve as a letter to the user is written for two readers and serves both badly: too long for the user, too loose for the agent.

The method names no form of showing: the ways of showing things in a conversation change faster than the method, and the agent knows what it has at hand.

## Examples

- Not "the plan is in `work/<task>/README.md`, please review it", but the plan in three lines in the conversation, with the one choice the user has to make and what each option costs.
- Not "I updated the decision, see the file", but "Decided: the second option, because of the cost of a rollback. Recorded in the decision on the storage."
