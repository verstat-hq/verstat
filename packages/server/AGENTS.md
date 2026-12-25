# @verstat/server

The rules of `@verstat/server` in short; read the full text, at the path after each rule, when you need the details.

## A server put together by `createApi`

- Don't put an application together by hand, out of `new Hono()` and guards of your own: make it by `createApi`, and add the routes after it. It sets the protection before the routes. A guard set after a route leaves the route open, with no error of the build and no failed test.

Full text: `node_modules/@verstat/server/docs/api.md`

## The owner in every query of your own

- Don't write a query to a table without the owner of its records: put `this.rows.visible(owner)` into its conditions. The base puts it only into the queries it builds itself, and a query that forgot it gives away the records of others.

Full text: `node_modules/@verstat/server/docs/repository-and-service.md`

## The data of a request, checked by the model

- Don't save what came in a request unchecked: check it by `validate` with `createSchema` or `patchSchema` of the model, and take it by `c.req.valid("json")`, not by `c.req.json()`. Unchecked, a field that a person mustn't change gets into the record.

Full text: `node_modules/@verstat/server/docs/api.md`

## Several records at once, by `runAtomic`

- Save several records of one action by `runAtomic`, and build every statement from the connection it hands over, not from `this.db`. A statement built from `this.db` goes past the transaction: it compiles, and after a failure half of the action stays saved.

Full text: `node_modules/@verstat/server/docs/repository-and-service.md`

## A field that not everybody may see, in `restricted`

- Don't close such a field by hiding it on a screen: it still comes to the browser. Declare it in `restricted` of the model, with the permission to read it, and the server masks its value. Only a string has a mask: leave a number or a list out in `toEntity` for whoever has no permission, or the request ends in a 500.

Full text: `node_modules/@verstat/server/docs/access.md`
