---
type: rule
description: Update the documents that describe the code you change, and document what you add, in the same task and without being asked. Read when a change of code touches something a document describes.
related: [node_modules/@verstat/method/docs/rules/documentation.md, node_modules/@verstat/method/docs/rules/task-scope.md]
---

# Documentation in the same task as code

Don't finish a task while a document describes the code differently from how it is now. When you change code, update in the same task every document that describes what you changed: a reference, a README, a domain card, a guide, the status of a decision. When you add something new, document it in the same task. Don't wait for the user to ask.

Documentation that no longer matches the code counts as a broken build.

## How to find what to update

- A document lists the code it describes in the `code` field of its header, and `verstat check` warns when that code changed after the document.
- Search the documentation for the names your change touches: files, symbols, settings, commands.
- Look through the map, `docs/MAP.md`, for the documents of the area you changed.

Name in the report which documents you updated, or why none needed it.

## Why

Documentation written later is written from memory, and memory has already lost the reasons. In the same change, the code and its description are reviewed together, and a reviewer sees at once whether they agree.
