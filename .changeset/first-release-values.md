---
"@verstat/values": patch
---

The first release: dates and time, durations, money, phone numbers, colors, weights and the codes of countries, currencies and time zones, each with its zod schema and the functions that count and format it.

**What changes.** The package is published for the first time. It gives a project the value types of an application: calendar dates, moments and times of day in a time zone, ISO weeks and months, semantic periods such as "this week", durations, money as a decimal string, phone numbers, colors and weights, and the codes of countries, currencies and time zones. The same code runs on a server and in a browser. With it comes a plugin of Biome that makes a date shown in the time zone of the device an error, and a digest with that rule.

**Where to find it.** Nowhere in a project yet: this is the first version on npm. `@verstat/method` doesn't need it, so a project that uses the method alone has nothing to add.

**What to do.** Nothing, unless the user asks to add the package. Then bring the project's other `@verstat` packages to this version first, since all of them stay at one, add this one at the same exact version, and follow `node_modules/@verstat/values/docs/install.md`.

**How to check.** As the last section of that procedure says: the project's type check, its lint and its tests pass, and `verstat check` finds the import of the digest.
