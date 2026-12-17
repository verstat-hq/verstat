---
"@verstat/method": patch
---

`verstat check` warns about a placeholder of the template, such as `<Project name>`, left in the project's `AGENTS.md`.

**What changes.** `verstat check` gives a warning named `placeholders` for each placeholder of the template — text in angle brackets that starts with a capital letter, such as `<Project name>` — left in the project's `AGENTS.md` outside code. A warning doesn't fail the check or the gate.

**Where to find it.** A project whose `AGENTS.md` still holds a placeholder of the template: `verstat check` names the line of each one.

**What to do.**

1. Run `verstat check`.
2. Replace each placeholder it names with what the placeholder asks for: what the project is, the heading and the text of the project's own rules. Where such text is an example, put it into a code span.

**How to check.** `verstat check` shows no warning named `placeholders`.
