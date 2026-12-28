---
type: map
description: Every document of @verstat/values, with what it is about and when to read it. Read it to find the document you need.
---

# Map of @verstat/values

Built by `verstat map` from the headers of the documents. Don't edit it by hand: change a header and run `verstat map`.

- `node_modules/@verstat/values/docs/device-time-zone.md` — The check against the time zone of the device that @verstat/values gives — a plugin of Biome that makes toLocaleString, toLocaleDateString, toLocaleTimeString and getTimezoneOffset an error in the code of applications — why, how the agent turns it on in the project's biome.json, what it doesn't see, and what to write instead. Read when you install @verstat/values in a project that lints with Biome, or when the check reports a call.
- `node_modules/@verstat/values/docs/install.md` — How the agent adds @verstat/values to a project — the package at the exact version of the project's other Verstat packages, zod from the project, the import of the digest of its rules, the check against the time zone of the device in a project that lints with Biome, and how to check that it works. Read when the user asks to add the value types of Verstat to a project.
- `node_modules/@verstat/values/docs/upgrades/0.1.1.md` — Why @verstat/values has the version 0.1.1 — the version it starts at, not published; its first release is the next version, installed by install.md. Read when you install or update @verstat/values.
- `node_modules/@verstat/values/docs/upgrades/0.1.2.md` — How a project moves to @verstat/values 0.1.2 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.1.2 or past it.
- `node_modules/@verstat/values/docs/upgrades/0.1.3.md` — How a project moves to @verstat/values 0.1.3 — nothing changed in this package in this version. Read when you update Verstat to 0.1.3 or past it.
- `node_modules/@verstat/values/docs/upgrades/0.2.0.md` — How a project moves to @verstat/values 0.2.0 — nothing changed in this package in this version. Read when you update Verstat to 0.2.0 or past it.
- `node_modules/@verstat/values/docs/upgrades/0.3.0.md` — How a project moves to @verstat/values 0.3.0 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.3.0 or past it.
- `node_modules/@verstat/values/docs/upgrades/0.4.0.md` — How a project moves to @verstat/values 0.4.0 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.4.0 or past it.
- `node_modules/@verstat/values/docs/upgrades/0.5.0.md` — How a project moves to @verstat/values 0.5.0 — what changes, where to find it, what to do and how to check it. Read when you update Verstat to 0.5.0 or past it.
- `node_modules/@verstat/values/docs/upgrades/0.5.1.md` — How a project moves to @verstat/values 0.5.1 — nothing changed in this package in this version. Read when you update Verstat to 0.5.1 or past it.
- `node_modules/@verstat/values/docs/values.md` — What @verstat/values gives and how a project uses it — dates, moments and times of day in a time zone, ISO weeks and months, semantic periods, durations, money, phone numbers, colors, weights and the codes of markets, each with its zod schema, and the functions that count and format them. Read before you write code that stores, checks, counts or shows such a value.
