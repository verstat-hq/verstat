# @verstat/method

The method of the [Verstat](https://github.com/verstat-hq/verstat) framework: the rules by which an agent works on a project, the rules by which it keeps the project's documentation, the gate every change passes before a push, and the procedures by which the agent installs and updates Verstat in a project.

## How a project gets it

Give your agent a link to the Verstat repository and ask it to start a project on Verstat, or to connect Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. It will ask you some questions on the way, such as which actions it may take without asking you. The command `verstat` needs Node.js 24 or newer.

## Contents

- `AGENTS.md` — the rules in short. The project's `AGENTS.md` imports it, so the agent has the rules in every session.
- `docs/rules/` — the full text of each rule, with its reasons: eight rules of how the agent works, the rules of documentation, and the gate.
- `docs/install.md` and `docs/update.md` — how the agent installs and updates Verstat; `docs/upgrades/` — the upgrade note of every version: what changes in a project, what to do and how to check it.
- `docs/MAP.md` — the map of the package's documents.
- `templates/` — the project's `AGENTS.md` with its two lists of actions, `verstat.config.json`, the registry of item numbers, a template for each type of document, and a task directory.
- The command `verstat`: `verstat check` checks the documentation and how Verstat is connected to the project, `verstat map` builds the maps of the documents from their headers, and `verstat gate` is the gate that git runs before every push. `docs/command.md` is its reference: how to run it, its settings, its output and its exit codes.

## License

[MIT](LICENSE)
