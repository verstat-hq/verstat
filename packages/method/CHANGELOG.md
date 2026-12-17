# @verstat/method

## 0.1.0

### Minor Changes

- The agent's rules — verified claims, task scope, the work report, documents for the agent and the conversation for the user, documentation first, documentation kept like code, similar code nearby is not an argument, file edits with edit tools, decisions and consent — in short in `AGENTS.md`, which the project's `AGENTS.md` imports, and in full in `docs/rules/`.
- The rules of documentation: a header with the type of every document, maps built from the headers, links, anchors and numbered items that resolve, domain cards, task directories that close and are deleted, marks of what is outdated.
- The gate before every push: `verstat check`, then the project's `check`, `test` and `build` scripts and its own commands.
- Templates: the project's `AGENTS.md` with its two lists of actions, `verstat.config.json`, the registry of item numbers, a document of every type, and a task directory.
- The command `verstat`: `check` checks the documentation and how Verstat is connected to the project, `map` builds the maps of the documents, `gate` runs the gate; `docs/command.md` is its reference.
- The procedures by which the agent installs Verstat in a project and updates it, following the upgrade note of every version in `docs/upgrades/`.
