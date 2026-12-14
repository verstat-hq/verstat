# Verstat: instructions for agents

You were given a link to this repository to start a project on Verstat, or to work on a project that uses it. This file tells you what Verstat is and how to install and update it in a project. If instead you are working on the framework itself, in a clone of this repository, its rules are in `CLAUDE.md`.

## What Verstat is

Verstat is a framework for agentic development: it consists of code and a method. The code is a set of packages for building applications. The method is the set of rules and procedures by which an agent works on a project. Both are published to npm under the `@verstat` scope, all packages under one version number.

A project connects Verstat by installing its packages and adding a line per package to its `CLAUDE.md`, which Claude Code reads at the start of every session. Each package ships an `AGENTS.md` with its rules in short; the full texts stay in the package and are read when needed.

## Packages

Published:

- `@verstat/method` — the rules of agent behavior, and the procedures to install and update Verstat in a project.

Planned, not published yet:

- `@verstat/kernel` — the language for describing models, and canonical value types; runs on both backend and frontend.
- `@verstat/i18n` — internationalization: the framework's list of languages and the i18next setup for a product's set of them.
- `@verstat/ui` — the React design system: components, design tokens, and the application shell, on Tailwind CSS.

## Start a new project

Verstat has no project generator: set up the project itself as the developer asks, then connect Verstat.

1. If the project has no `package.json`, create one with the developer's package manager. If you do not know which package manager the developer uses, ask.
2. Install the method as a development dependency, at an exact version: `pnpm add --save-dev --save-exact @verstat/method` (or `npm install --save-dev --save-exact @verstat/method`).
3. Follow `node_modules/@verstat/method/docs/install.md`. It covers the lines to add to `CLAUDE.md` and how to check the result.

The same steps connect Verstat to an existing project.

## Update a project

Follow `node_modules/@verstat/method/docs/update.md` in the project.

## License

MIT, see `LICENSE`. It covers everything in this repository and in its packages: code, documentation, rules, and skills.
