# Verstat method

The rules of the Verstat method in short. Each rule's full text, with its reasons and examples, is in the package at the path given from the project root; read it when you need the details. All documents of the package: `node_modules/@verstat/method/docs/MAP.md`.

## Verified claims

- Don't state a fact about the code you haven't checked: a path, a symbol, what a command does, an installed version. Check it, or mark it as an assumption.
- Memory of past work and the text of documentation are not checked facts.

Full text: `node_modules/@verstat/method/docs/rules/verified-claims.md`

## Task scope

- Do exactly what the task asks. Don't fix related problems along the way: no incidental refactoring, renames, or edits to documentation the task doesn't touch.
- Name each such problem in the report: keeping quiet about it breaks the rule too.

Full text: `node_modules/@verstat/method/docs/rules/task-scope.md`

## Work report

- Name what was done (which behavior changed), what was not and why, what remains unchecked, and your assumptions.
- Don't call unfinished work finished, and don't retell your steps in place of a report.

Full text: `node_modules/@verstat/method/docs/rules/work-report.md`

## Documents for the agent, the conversation for the user

- The project's documentation is written for the agent: decisions, tasks, notes, the course of the discussion. Don't send the user to read a document to follow the work or to approve it.
- Tell the user what matters in the conversation: the essence first, broken into parts, the main thing marked; where words are not enough, show it in the clearest form you have at hand.

Full text: `node_modules/@verstat/method/docs/rules/documents-for-the-agent.md`

## Documentation first

- Don't write code for significant development — a feature, a library or a tool, a change of architecture or structure, a new package — before the user has decided on it in the conversation and you have recorded the decision.

Full text: `node_modules/@verstat/method/docs/rules/documentation-first.md`

## Documentation kept like code

- Keep the documentation like the code, in the same task and without being asked: record each decision when it is made, keep the task as you go, and update the documents that describe the code you change. Documentation that doesn't match the code is a broken build.

Full text: `node_modules/@verstat/method/docs/rules/documentation-with-code.md`

## Similar code nearby is not an argument

- Don't justify a choice by similar code nearby: code shows what is, not what should be. Argue with a rule, a decision, or a reason.

Full text: `node_modules/@verstat/method/docs/rules/similar-code-is-not-an-argument.md`

## File edits with edit tools

- Edit files with your edit tools, not through the shell: no `sed -i`, heredoc scripts, or `cat > file`. A script only for one uniform edit across many files.

Full text: `node_modules/@verstat/method/docs/rules/file-edits.md`

## Decisions and consent

- The user decides what to build, which approach to take, and what counts as done; you decide how to carry it out.
- Permission is a direct instruction or a direct approval of an action you named. A question, agreement with your reasoning, or silence is not; if in doubt, it wasn't given.
- Follow the two lists in the project's `AGENTS.md`: actions only on the user's word, and actions without asking.

Full text: `node_modules/@verstat/method/docs/rules/decisions-and-consent.md`

## Documentation

- Every document has a header with its `type` and `description`, is on the map, and its links and item numbers resolve; `verstat check` fails otherwise.
- Read the full text before you write, move or delete a document.

Full text: `node_modules/@verstat/method/docs/rules/documentation.md`

## The gate

- Don't push before `verstat gate` passes, and don't bypass it (`--no-verify`, a disabled hook) unless the user tells you to for this push.

Full text: `node_modules/@verstat/method/docs/rules/gate.md`

## Installing and updating Verstat

- To install Verstat in a project, or to check that it is connected: `node_modules/@verstat/method/docs/install.md`.
- To update it: `node_modules/@verstat/method/docs/update.md`.
