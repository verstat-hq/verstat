---
type: rule
description: Significant development starts with a document that the user approves, and only then code; what counts as significant. Read before starting a feature, choosing a library or a tool, or changing the architecture.
related: [node_modules/@verstat/method/docs/rules/decisions-and-consent.md, node_modules/@verstat/method/docs/rules/documentation.md]
---

# Documentation first

Don't write code for significant development before its document exists and the user has approved it. The order:

1. **Document.** Write a decision, a task directory with the plan, or a reference — whichever fits: `node_modules/@verstat/method/docs/rules/documentation.md`.
2. **Approval.** Show it to the user, discuss it, and get a direct approval: `node_modules/@verstat/method/docs/rules/decisions-and-consent.md`.
3. **Implementation.** Write the code after that.

Significant development is:

- a new feature or module, such as authentication or a new business area;
- the choice of a library or a tool;
- a change to the architecture or to the structure of the project;
- a new package.

No document is needed beforehand for:

- bug fixes;
- small refactorings: renaming, formatting;
- updates to existing documentation;
- tests for existing code.

## Why

What to build and which approach to take is the user's decision. A document is where the user makes it: it is cheap to change before the code exists, and expensive after.
