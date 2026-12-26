---
type: guide
description: The check against the time zone of the device that @verstat/values gives — a plugin of Biome that makes toLocaleString, toLocaleDateString, toLocaleTimeString and getTimezoneOffset an error in the code of applications — why, how the agent turns it on in the project's biome.json, what it doesn't see, and what to write instead. Read when you install @verstat/values in a project that lints with Biome, or when the check reports a call.
related: [node_modules/@verstat/values/docs/values.md, node_modules/@verstat/values/docs/install.md]
---

# The check against the time zone of the device

A moment is kept in UTC and shown in the time zone it belongs to, such as the time zone of a business, which the code passes explicitly. Four methods of JavaScript take the time zone of the device instead: `toLocaleString`, `toLocaleDateString`, `toLocaleTimeString` and `getTimezoneOffset`. With them a person sees the time of their own device, even when the data is right: a client in Berlin sees the hours of a business in Kyiv in the time of Berlin.

The time zone of the device is right only where the application sets no other, as in a tool one person uses for themselves. The four methods are wrong there too, for they would stay with the device after the application sets a zone: `useDateFormatter` of `@verstat/ui` takes the zone that is set, and the device's when none is. The functions of `@verstat/values` choose no zone themselves: the caller passes it.

`@verstat/values` gives a plugin of Biome that makes a call of any of the four an error: `node_modules/@verstat/values/biome/no-device-timezone.grit`. Turn it on as below, and the project's lint runs it. For the gate to hold it, the lint has to be in `gate.commands` of `verstat.config.json`, or in the script `check`.

This is the full text of the rule in the digest of the package, `node_modules/@verstat/values/AGENTS.md`, which every session of a project reads: a date or a time for a person is shown in the time zone it belongs to, and in the device's only where the application sets none.

## Turning it on

In the project's `biome.json`, add an override for the code of applications, the code that shows dates to people:

```json
{
	"overrides": [
		{
			"includes": ["apps/**"],
			"plugins": ["./node_modules/@verstat/values/biome/no-device-timezone.grit"]
		}
	]
}
```

- `includes` names the project's applications, as its layout has them. Leave out a package that implements a formatter: it needs `Intl`, and these methods are its tools.
- The path goes from the directory of `biome.json` through `node_modules`: Biome reads the plugin through the link pnpm makes. Biome has to take `plugins` in an override, as 2.6.11 does.
- Run the project's lint: every call it reports is a place that shows the time of the device. Replace it as below, or keep it with a reason.

A call that is right stays, with a comment above it that says why: `// biome-ignore lint/plugin: a number, not a date`.

## What it sees, and what it doesn't

- It reads the code, not its types: it reports the four methods on any object. `toLocaleString` of a number is reported too: write a number with `Intl.NumberFormat`, and money with `formatMoney`.
- It reports a call with an explicit time zone as well, such as `date.toLocaleString("uk", { timeZone })`: dates are shown in one place, by the formatter.
- It doesn't report `Intl.DateTimeFormat`, with an explicit `timeZone` or without one, nor the methods of a `Date` in local time, such as `getHours`, `getDate` or `setHours`. Without a `timeZone`, they take the time zone of the device too: a review finds them.

## Instead

- A date or a time on the screen: `useDateFormatter` of `@verstat/ui`, which takes the time zone and the language once. Outside React: `formatDateInZone(value, { timeZone, locale, preset })` of `@verstat/values`.
- Today: `todayInZone(timeZone)`, not the date of the device.
- The bounds of a day or of a range of days, for a query: `dayRangeToUtc(from, to, timeZone)`; one day: `startOfDayUtc` and `endOfDayUtc`.
- A time a person enters: `zonedWallTimeToUtc(date, time, timeZone)`; back to a date and a time of day: `utcToZonedParts(moment, timeZone)`.

The functions of `@verstat/values`: `node_modules/@verstat/values/docs/values.md`.
