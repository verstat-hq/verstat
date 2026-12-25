# @verstat/api-client

The rules of `@verstat/api-client` in short; read the full text, at the path after each rule, when you need the details.

## Data through the hook of an entity

- Don't call a repository, an `ApiModule` or the client from a screen: take the data by the hook of the entity, such as `useOrders()`. It is the hook that cancels, keeps the flags, reports the errors, and never shows the data of one owner under another.

Full text: `node_modules/@verstat/api-client/docs/api-client.md`

## The list, read again by whoever shows it

- After a saving, call `getList` again where the list is shown: the hook reads nothing by itself. Don't put the answer into the list by hand: it tells of one record, and nothing of the rest.

Full text: `node_modules/@verstat/api-client/docs/reading-and-saving.md`

## The result of a saving, checked

- Don't go on after `create`, `update` or `remove` without checking what came back: they don't throw, and a failure is `null` or `false`. A form that closes without the check loses what a person typed.

Full text: `node_modules/@verstat/api-client/docs/reading-and-saving.md`

## A foreign API, translated by its client alone

- Don't translate a foreign API in a model, a repository, a hook or a screen: its addresses, its names of fields, its pages and its refusals are brought to the form of the contract by one class, the `ApiClient` of the project.

Full text: `node_modules/@verstat/api-client/docs/server.md`
