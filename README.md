# Verstat

A framework for agentic development: code and a method. A project on Verstat gets not only packages for building applications, but also what an agent needs to work on it: rules, procedures, and, later, skills and checks.

## Packages

- [`@verstat/method`](packages/method) — the rules of agent behavior, and the procedures to install and update Verstat in a project.

Planned: `@verstat/kernel` (models and value types), `@verstat/i18n` (internationalization), and `@verstat/ui` (the React design system).

## Using Verstat

Give your agent (Claude Code) a link to this repository and ask it to start a project on Verstat. The agent follows [AGENTS.md](AGENTS.md).

## Developing Verstat

Requires Node.js 24 or newer and pnpm; the pnpm version is pinned in `package.json`.

```sh
pnpm install
pnpm verify
```

A change to a published package needs a changeset: `pnpm changeset`. Releases are published from GitHub Actions.

## License

[MIT](LICENSE)
