# @verstat/values

The rules of `@verstat/values` in short. The full text is in the package, at the path given from the project root; read it when you need the details. All documents of the package: `node_modules/@verstat/values/docs/MAP.md`.

## Dates in the tenant's time zone

- Don't show a person a date or a time in the time zone of the device, as `toLocaleString` does: show it in the time zone it belongs to, such as the tenant's, by the functions of the package, which take the zone as an argument.
- The plugin of Biome of the package reports such a call where the project has turned it on.

Full text: `node_modules/@verstat/values/docs/device-time-zone.md`
