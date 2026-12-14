---
type: rule
description: Don't state a fact about the code that you have not checked; mark what you have not checked as an assumption. Read when a report, a document or a plan of yours states facts about the code.
related: [node_modules/@verstat/method/docs/rules/work-report.md]
---

# Verified claims

Don't state a fact about the code that you have not checked: that a file exists at the path you name, that a symbol exists, what a command does, which version is installed. Check it before you state it, or mark it explicitly as an assumption.

Memory of past work and the text of documentation are not checked facts. The code changes and a memory does not; a document tells what is only until the code first diverges from it.

## Why

Wrong code fails, and the failure reports it. A wrong claim does not fail: it looks like knowledge and moves on into the report, into a document, and into the ground of the next task. That makes it as costly as an error in the code.

An example. A decision record stated that new files in a directory would be committed without a change to `.gitignore`. The conclusion was drawn from `git ls-files`, which lists the files git already tracks, not the files it will track. Checking would have cost one command.
