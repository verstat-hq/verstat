# @verstat/method

The method of the [Verstat](https://github.com/verstat-hq/verstat) framework: the rules by which an agent works on a project, and the procedures by which an agent installs and updates Verstat in a project.

## Contents

- `AGENTS.md` — the rules in short. A project imports this file into its `CLAUDE.md`.
- `docs/rules/` — the full text of each rule, with its reasoning.
- `docs/install.md` — how an agent connects a project to Verstat.
- `docs/update.md` — how an agent updates Verstat in a project.

## Usage

Give your agent a link to the Verstat repository and ask it to start a project on Verstat, or install the package yourself and point the agent to `docs/install.md`:

```sh
pnpm add --save-dev --save-exact @verstat/method
```

## License

[MIT](LICENSE)
