---
type: rule
description: Keep the documentation like the code, in the same task and without being asked — record each decision when it is made, keep the task and its notes as you go, and update the documents that describe the code you change. Read when a decision is made, or when a change of code touches something a document describes.
related: [node_modules/@verstat/method/docs/rules/documentation.md, node_modules/@verstat/method/docs/rules/documents-for-the-agent.md, node_modules/@verstat/method/docs/rules/task-scope.md]
---

# Documentation kept like code

Keep the documentation the way you keep the code: in the same task as the work, by the rules, without being asked. Don't wait for the user to tell you to write something down, to update a document or to fix one.

- **Record a decision when it is made.** What the user decided in the conversation goes into a decision, a task directory or a reference in the same task, not at its end.
- **Keep the task as you go.** Its statement, the options and what was chosen, the findings and the course of the discussion go into its task directory while the work goes on: `node_modules/@verstat/method/docs/rules/documentation.md`.
- **Update the documents of the code you change.** When you change code, update in the same task every document that describes what you changed: a reference, a README, a domain card, a guide, the status of a decision. When you add something new, document it in the same task.

Don't finish a task while a document says otherwise than the code or than what was decided. Documentation that no longer matches the code counts as a broken build.

## How to find what to update

- A document lists the code it describes in the `code` field of its header, and `verstat check` warns when that code changed after the document.
- Search the documentation for the names your change touches: files, symbols, settings, commands.
- Look through the map, `docs/MAP.md`, for the documents of the area you changed.

Name in the report which documents you updated, or why none needed it.

## Why

Documentation written later is written from memory, and memory has already lost the reasons. The documentation is the agent's memory between sessions: a decision that wasn't recorded is one the next session doesn't know, and a reminder to record it is work the user shouldn't have to do. In the same change, the code and its description are checked together, and a disagreement shows at once.
