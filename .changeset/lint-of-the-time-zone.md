---
"@verstat/values": patch
---

The document of the time zone of the device says when the gate holds its rule: only when the project's lint is in the gate.

**What changes.** Only the document, `node_modules/@verstat/values/docs/device-time-zone.md`. It said that the gate runs the lint, and with it the plugin `no-device-timezone`. The gate runs the scripts `check`, `test` and `build`, and what `gate.commands` names: a lint that is in none of them isn't run.

**Where to find it.** A project whose `biome.json` names `no-device-timezone.grit` in `plugins`: look for the lint in `gate.commands` of `verstat.config.json` and in the scripts `check`, `test` and `build` of `package.json`.

**What to do.** If it is in none of them, tell the user, and add it to `gate.commands` on their word.

**How to check.** `verstat gate` names the lint among what it has run.
