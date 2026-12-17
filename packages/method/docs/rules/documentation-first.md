---
type: rule
description: Significant development starts with a decision the user makes in the conversation and the agent records, and only then code; what counts as significant. Read before starting a feature, choosing a library or a tool, or changing the architecture.
related: [node_modules/@verstat/method/docs/rules/decisions-and-consent.md, node_modules/@verstat/method/docs/rules/documents-for-the-agent.md, node_modules/@verstat/method/docs/rules/documentation.md]
---

# Documentation first

Don't write code for significant development before the user has decided on it in the conversation and you have recorded the decision. The order:

1. **Agreement.** Show the user the essence in the conversation — what you propose, the options and what each costs — as `node_modules/@verstat/method/docs/rules/documents-for-the-agent.md` says, and get a direct decision: `node_modules/@verstat/method/docs/rules/decisions-and-consent.md`.
2. **Record.** Write down what was decided — a decision, a task directory with the plan, or a reference, whichever fits: `node_modules/@verstat/method/docs/rules/documentation.md`. Don't ask the user to read or approve the record: it keeps what they have already decided.
3. **Implementation.** Write the code after that.

Significant development is:

- a new feature or module, such as authentication or a new business area;
- the choice of a library or a tool;
- a change to the architecture or to the structure of the project;
- a new package.

No agreement or record is needed beforehand for:

- bug fixes;
- small refactorings: renaming, formatting;
- updates to existing documentation;
- tests for existing code.

## Why

What to build and which approach to take is the user's decision, and a decision is cheap to change before the code exists and expensive after. The user makes it in the conversation, where the essence is in front of them; the record keeps it for the next sessions, so that the code follows what was decided, not what is remembered of it.
