# Changesets

The changes waiting for a release of the `@verstat` packages. Each changeset names the packages it changes and the size of the change; its first line goes into the changelog, and the upgrade note under it goes into the upgrade note of the version, `docs/upgrades/<version>.md` of each package it names. How to write one, and what the release does with it: `docs/releasing.md`.

Write one with `pnpm changeset`; the gate fails on a changeset without its note.
