---
type: module
description: What Verstat is, how a project starts using it, and how to work on the framework itself. Read it first in this repository.
---

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/verstat-logo-dark.svg">
    <img src="docs/logo/verstat-logo.svg" alt="Verstat" width="300">
  </picture>
</h1>

A framework for agentic development: code and a method. A project on Verstat gets not only packages for building applications, but also what an agent needs to work on it: the rules of its work, the rules of keeping the documentation, checks, and a gate before every push.

## Packages

- [`@verstat/method`](packages/method) — the method: the agent's rules, the rules of documentation, the gate, templates, the procedures to install and update Verstat in a project, and the command `verstat` that checks the documentation, builds its maps and runs the gate.
- [`@verstat/values`](packages/values), from 0.1.2 — the value types: dates and time, durations, money, phone numbers and the codes of markets, with their zod schemas.
- [`@verstat/i18n`](packages/i18n), from 0.1.2 — the internationalization of a React application, on i18next.
- [`@verstat/ui`](packages/ui), from 0.1.2 — the React kit: the components, the shell of an application and its themes, on Tailwind CSS 4.
- [`@verstat/contract`](packages/contract), from 0.3.0 — the contract of data: an entity described once for the server and the front end, and the form of the answers and the errors of an API.
- [`@verstat/api-client`](packages/api-client), from 0.3.0 — the data of a front end: reading and saving records through an API, the project's own or a foreign one.
- [`@verstat/server`](packages/server), from 0.4.0 — the base of a server: storing records in PostgreSQL and giving them through an API.
- [`@verstat/auth`](packages/auth), from 0.5.0 — sign-in by an email and a password, for both sides: the sessions of a server, the session on a front end and the finished screens.
- [`@verstat/forms`](packages/forms), from 0.5.0 — the form of a record, put together from the model that the server checks by.
- [`@verstat/dataset`](packages/dataset), from 0.5.0 — records made ready to be shown: joined with others, filtered, sorted, grouped and totalled.
- [`@verstat/collection`](packages/collection), from 0.5.0 — a table and a list of records, out of the parts of `@verstat/dataset`.

A project takes those it needs, all at one version. Later, tenants, a package of its own: a project without tenants takes the others without it. Why the code comes in these layers: [docs/decisions/0031-code-in-layers.md](docs/decisions/0031-code-in-layers.md).

## Using Verstat

Give your agent a link to this repository, and ask it to start a project on Verstat or to connect Verstat to your project. The agent follows [AGENTS.md](AGENTS.md).

## Developing Verstat

Requires Node.js 24 or newer, pnpm and PostgreSQL 18; the pnpm version is pinned in `package.json`.

```sh
pnpm install
pnpm verify
```

The tests of `@verstat/server` and `@verstat/auth` take the database `postgres` of a local PostgreSQL, or the one that `TEST_DATABASE_URL` names. They make schemas of their own in it, drop them, and touch nothing else. Without a database they fail.

`pnpm install` also sets up the gate that git runs before every push, `.githooks/pre-push`; CI runs the same file. A change to a published package needs a changeset, `pnpm changeset`, with the upgrade note that a project follows to move to the version: [docs/releasing.md](docs/releasing.md). Releases are published from GitHub Actions. How this repository uses git — the branch, the commits, the tags: [docs/git.md](docs/git.md). Why the framework is built as it is: [docs/decisions/](docs/decisions/README.md).

## License

[MIT](LICENSE)
