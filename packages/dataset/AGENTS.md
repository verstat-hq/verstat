# @verstat/dataset

The rules of `@verstat/dataset` in short; read the full text, at the path after each rule, when you need the details.

## Every reading in `loadData`

- Name in `loadData` everything the projection is joined with, and don't read a lookup by an effect of your own: that one isn't read again after a saving or a change of a filter, and a new record stands without the name of the one it links to.
- To read again after a saving, call `reload()`, and not `getList` of one entity: that one knows neither the filters nor the lookups.

Full text: `node_modules/@verstat/dataset/docs/global-filters.md`

## A projection and its fields, outside of a component

- Don't call `defineProjection` or `defineFields` inside a component: keep what they give as constants of a module. Inside, they give something new at every render, and all the records are joined anew each time.

Full text: `node_modules/@verstat/dataset/docs/projection.md`
