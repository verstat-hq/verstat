---
type: module
description: What Verstat is, how a project starts using it, and how to work on the framework itself. Read it first in this repository.
---

# Verstat

A framework for agentic development: code and a method. A project on Verstat gets not only packages for building applications, but also what an agent needs to work on it: the rules of its work, the rules of keeping the documentation, checks, and a gate before every push.

## Packages

- [`@verstat/method`](packages/method) — the method: the agent's rules, the rules of documentation, the gate, templates, the procedures to install and update Verstat in a project, and the command `verstat` that checks the documentation, builds its maps and runs the gate.

In this repository, not published yet: `@verstat/values` (value types) and `@verstat/i18n` (internationalization), which go out with `@verstat/ui` (the React design system), planned next. Later, `@verstat/contract` (the contract of data) and `@verstat/tenancy` (tenants and access), with the packages of the server and of the screens. Why the code comes in these layers: [docs/decisions/0031-code-in-layers.md](docs/decisions/0031-code-in-layers.md).

## Using Verstat

Give your agent a link to this repository, and ask it to start a project on Verstat or to connect Verstat to your project. The agent follows [AGENTS.md](AGENTS.md).

## Developing Verstat

Requires Node.js 24 or newer and pnpm; the pnpm version is pinned in `package.json`.

```sh
pnpm install
pnpm verify
```

`pnpm install` also sets up the gate that git runs before every push, `.githooks/pre-push`; CI runs the same file. A change to a published package needs a changeset, `pnpm changeset`, with the upgrade note that a project follows to move to the version: [docs/releasing.md](docs/releasing.md). Releases are published from GitHub Actions. How this repository uses git — the branch, the commits, the tags: [docs/git.md](docs/git.md). Why the framework is built as it is: [docs/decisions/](docs/decisions/README.md).

## License

[MIT](LICENSE)
