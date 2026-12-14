# Installing Verstat in a project

The procedure an agent follows to connect a project to Verstat, whether the project is new or already exists. The same procedure checks an existing connection, for example in a fresh clone: every step can be repeated safely.

Paths are given from the project root.

## 1. Install the packages

1. The project needs a `package.json`. If it has none, create one with the developer's package manager (`pnpm init`, `npm init -y`). If you do not know which package manager the developer uses, ask.
2. Install `@verstat/method` as a development dependency, at an exact version:

   ```sh
   pnpm add --save-dev --save-exact @verstat/method
   # or: npm install --save-dev --save-exact @verstat/method
   ```

3. All `@verstat/*` packages are released together under one version number. Keep every installed Verstat package at the same version.

Exact versions keep rule changes deliberate: new rules reach the project only through the update procedure (`node_modules/@verstat/method/docs/update.md`), in which the agent reads the changelog and explains the changes to the developer.

## 2. Connect the rules in `CLAUDE.md`

Claude Code reads `CLAUDE.md` at the start of every session. Put these lines at the top of the project's `CLAUDE.md`, creating the file if it does not exist:

```markdown
This project is built on Verstat (https://github.com/verstat-hq/verstat). If `node_modules/@verstat/method/AGENTS.md` does not exist, install the project's dependencies, then follow `node_modules/@verstat/method/docs/install.md`.
Where a rule of this project contradicts a rule of Verstat, the project's rule wins.
@node_modules/@verstat/method/AGENTS.md
```

- **The first line** says that the project is built on Verstat. It can be read before the dependencies are installed, when the import line has nothing to load yet.
- **The second line** sets precedence: the project's own rules win over the framework's.
- **One import line per installed Verstat package** that ships an `AGENTS.md`: `@node_modules/@verstat/<package>/AGENTS.md`. A package that is not installed has no line. Write import lines as plain text, outside code spans and code blocks: Claude Code does not follow imports there.

The rest of `CLAUDE.md` belongs to the project, and Verstat does not change it. Languages are not part of these lines either: the language of conversation is each developer's personal setting, and the project declares the language of its documentation in its own part of `CLAUDE.md`.

## 3. Link the skills

A Verstat package may ship skills in its `skills/` directory; no published Verstat package does yet. For each skill directory `node_modules/@verstat/<package>/skills/<skill>`, create a relative symbolic link `.claude/skills/<skill>` that points to `../../node_modules/@verstat/<package>/skills/<skill>`. The names of Verstat skills start with `verstat-`. Remove every `verstat-*` link in `.claude/skills/` whose target no longer exists.

## 4. Check

- `node_modules/@verstat/method/AGENTS.md` exists.
- The import lines in `CLAUDE.md` match the installed packages: one line for every installed `@verstat/*` package that has an `AGENTS.md`, and no line for any other package.
- All `@verstat/*` packages in `package.json` have the same version.
- The project's own checks pass, if it has any — for example, the `check`, `test`, and `build` scripts of its `package.json`.

## 5. Tell the developer

Report which packages were installed and at which version, and which lines were added to `CLAUDE.md`; summarize the rules in a few lines. The rules take effect in sessions started after the change: the current session keeps the instructions it loaded when it started.
