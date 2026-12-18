# @verstat/values

The value types of the [Verstat](https://github.com/verstat-hq/verstat) framework: what a value is, the zod schema that checks it, and the functions that count and format it. The same code runs on a server and in a browser.

- Dates and time: calendar dates, moments, times of day, ISO weeks and months as branded strings, with the arithmetic of days, weeks and months, the time zone of whoever the dates belong to, ranges of days, and semantic periods such as "this week".
- Durations in ISO 8601, written for a person in any language by `Intl.DurationFormat`.
- Money as a decimal string, counted in minor units, formatted with the digits of its currency.
- Phone numbers, colors and weights.
- The codes of countries, currencies and time zones, checked against `Intl`; a product declares its own set.

The package knows no market: the time zone, the language and the currency come from the caller.

## How a project gets it

Give your agent a link to the Verstat repository and ask it to add the value types of Verstat to your project. The agent installs this package at an exact version and follows `docs/install.md`. It needs Node.js 24 or newer, and zod 4 in the project.

## Contents

- `dist/` — the code, an ES module with its types.
- `biome/no-device-timezone.grit` — a plugin of Biome that makes a date shown in the time zone of the device an error in the code of applications.
- `docs/values.md` — what the package gives and how to use it; `docs/device-time-zone.md` — the plugin of Biome and how to turn it on; `docs/install.md` — how the agent installs it; `docs/upgrades/` — the upgrade note of every version.
- `docs/MAP.md` — the map of the package's documents.

## License

[MIT](LICENSE)
