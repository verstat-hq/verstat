# @verstat/values

The rules of `@verstat/values` in short; read the full text, at the path after each rule, when you need the details.

## Dates in the time zone they belong to

- Don't show a person a date or a time in the time zone of the device, as `toLocaleString` does: show it in the time zone it belongs to, such as the tenant's, by the functions of the package, which take the zone as an argument. Where the product sets no zone, `useDateFormatter` of `@verstat/ui` takes the device's itself.

Full text: `node_modules/@verstat/values/docs/device-time-zone.md`
