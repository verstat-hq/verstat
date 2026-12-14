---
type: rule
description: Do exactly what the task asks; name related problems in the report instead of fixing them. Read when you notice a problem outside the task.
related: [node_modules/@verstat/method/docs/rules/work-report.md, node_modules/@verstat/method/docs/rules/documentation-with-code.md]
---

# Task scope

Do exactly what the task asks. Don't fix related problems you notice along the way: no incidental refactoring, no renames, no edits to documentation the task doesn't touch. Name each such problem in the report instead.

Keeping quiet about a finding breaks the rule too. The rule forbids the action, not the observation: noticed and fixed, the work can no longer be checked; noticed and kept quiet, the finding is lost. Notice it, name it, leave it alone.

Documentation that describes what the task changes is part of the task, not a related problem: `node_modules/@verstat/method/docs/rules/documentation-with-code.md`.

## Why

The work has to stay checkable. An incidental edit is made without a task and often without being run, and inside the change it drowns together with the part that was asked for. Such a change can't be reviewed, only taken on trust.
