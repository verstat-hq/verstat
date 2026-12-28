# @verstat/method

## 0.5.1

No changes in this release.

## 0.5.0

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.0

### Patch Changes

- c8427a1: What the user approved — a look, a text, a plan — the agent carries out as approved, and speaks of a departure before it makes one.
- a545ca2: A project may have packages of its own with a name under `@verstat/`: `verstat check` no longer takes them for packages of Verstat.
- b1e20a0: `verstat check` warns of a path that leads out of the project to a file that is there only on this machine.

## 0.1.3

### Patch Changes

- 9f19ba1: The installation reads the template of `AGENTS.md` at the tag `v<version>`, which a release now has instead of a tag for each package.

## 0.1.2

### Patch Changes

- a81738d: The digest of the method no longer points to the map of the package and to the procedures to install and to update Verstat: the root map, the template and the check lead there.
- d20aff6: The installation makes git ignore `node_modules/` before anything is installed: it creates `.gitignore` in a project without one, and checks the one a project has.
- d20aff6: The installation asks for the name of the project, and whether to commit the installation as one commit.
- d20aff6: The rule of documentation says that the text of the maps stays in English, while their descriptions come from the headers in the language of the documentation.

## 0.1.1

### Patch Changes

- 20f187b: The project's own rules in `AGENTS.md` ask only for what the agent can't learn from Verstat or from the project's files: the language of the documentation, the package manager, the project's own commands and rules.
- c408bd0: In a new project, the installation first asks the user, in one message, everything that needs their decision, and changes nothing before the answers.
- cd2f1d9: The installation creates a git repository when there is none, asks the user for the author of commits, the license and the confirmation of each list of actions, and writes the project's part of `AGENTS.md` in the language of its documentation.
- 9bf49ac: `verstat check` warns about a placeholder of the template, such as `<Project name>`, left in the project's `AGENTS.md`.

## 0.1.0

### Minor Changes

- The agent's rules — verified claims, task scope, the work report, documents for the agent and the conversation for the user, documentation first, documentation kept like code, similar code nearby is not an argument, file edits with edit tools, decisions and consent — in short in `AGENTS.md`, which the project's `AGENTS.md` imports, and in full in `docs/rules/`.
- The rules of documentation: a header with the type of every document, maps built from the headers, links, anchors and numbered items that resolve, domain cards, task directories that close and are deleted, marks of what is outdated.
- The gate before every push: `verstat check`, then the project's `check`, `test` and `build` scripts and its own commands.
- Templates: the project's `AGENTS.md` with its two lists of actions, `verstat.config.json`, the registry of item numbers, a document of every type, and a task directory.
- The command `verstat`: `check` checks the documentation and how Verstat is connected to the project, `map` builds the maps of the documents, `gate` runs the gate; `docs/command.md` is its reference.
- The procedures by which the agent installs Verstat in a project and updates it, following the upgrade note of every version in `docs/upgrades/`.
