---
type: guide
description: How a server refuses and fails — AppError with a code of the contract, throwIfIssues for several fields at once, what the handler of errors makes of a refusal, of an exception of Hono and of an unexpected failure, which refusals the base gives by itself and with what status, how a broken uniqueness gets the name of its field by uniqueConstraintFields, and how the errors of the database are told apart in a query of your own. Read before you refuse a request, write a check of the domain, or handle an error of the database.
related: [node_modules/@verstat/server/docs/server.md, node_modules/@verstat/server/docs/api.md, node_modules/@verstat/server/docs/repository-and-service.md, node_modules/@verstat/contract/docs/errors.md]
---

# Errors

A refusal is thrown, from any depth, and one handler makes the answer. Its form and the common codes are those of the contract: `node_modules/@verstat/contract/docs/errors.md`.

```ts
throw new AppError(ErrorCode.Forbidden, 403);

throw new AppError(OrderError.AlreadyPaid, 409, "The order is paid", [
	{ field: "status", code: OrderError.AlreadyPaid },
]);
```

`AppError` takes the code, the status, a `message` for a developer, and the `details` of the fields. The code is a string: a product adds its own beside `ErrorCode`. The message is never shown to a person, and goes out with the answer, so it holds nothing secret.

**Several fields at once.** A check of the domain gathers what is wrong and returns a list; `throwIfIssues` refuses with 400 `VALIDATION_ERROR` when the list isn't empty. A person then hears of all the mistakes, and not of the first one:

```ts
throwIfIssues([...checkPeriod(data), ...checkPrice(data)]);
```

## What the handler answers

| Thrown | Answer |
|---|---|
| `AppError` | its code, status, message and details |
| `HTTPException` of Hono, such as a broken JSON or a body over a limit | its status, with the common code for it: 401 `UNAUTHORIZED`, 403 `FORBIDDEN`, 404 `ROUTE_NOT_FOUND`, 429 `RATE_LIMITED`, any other 4xx `VALIDATION_ERROR`, 5xx `INTERNAL_ERROR` |
| anything else | 500 `INTERNAL_ERROR`, with nothing of the error in the answer; the error is written by `console.error` |

An `HTTPException` may bring an answer of its own, in `res`. Its headers go out, such as the `WWW-Authenticate` by which `basicAuth` of Hono makes a browser ask for a password, and its body gives way to the form of the contract. What the headers say of that body, such as `Content-Type` and `Content-Length`, is left out with it.

## The refusals of the base

| When | Status and code | `details` |
|---|---|---|
| a part of a request doesn't pass its schema | 400 `VALIDATION_ERROR` | a code for each field |
| no such record, or it is somebody else's | 404 `ENTITY_NOT_FOUND` | `id`, `NOT_FOUND`, the entity and the id |
| the data refer to a record that isn't there | 400 `RELATED_ENTITY_NOT_FOUND` | none: the database names a constraint, and not a field |
| a deletion of a record that others refer to | 409 `ENTITY_IN_USE` | `id`, `IN_USE`, the entity and the id |
| a value that has to be unique is taken | 409 `VALIDATION_ERROR` | the field with `IN_USE`, when it is declared |
| no permission; a change of a restricted field by somebody who can't read it; a request from a foreign site | 403 `FORBIDDEN` | |
| no such address | 404 `ROUTE_NOT_FOUND` | |
| too many requests | 429 `RATE_LIMITED`, with `Retry-After` | |

A record of somebody else is a 404 and not a 403: the answer doesn't tell that it exists.

## A value that is taken

The database holds the uniqueness, by a constraint, and a service names the field that each constraint guards:

```ts
export class ServicesService extends BaseService<Service, ServiceRow, NewService, ServicePatch> {
	protected override readonly uniqueConstraintFields = { uq_services_title: "title" };
	// …
}
```

A form then shows the error at its field. The name is that of the constraint in the database: give it one in the migration, or take the one that PostgreSQL makes, `<table>_<columns>_key`. A constraint that isn't declared gives the same 409 without a field.

A check before the writing isn't needed for it: two requests at once both pass such a check, and only the constraint refuses the second.

## In a query of your own

The operations of `BaseService` turn the errors of the database into refusals by themselves. A statement of your own, a unit of work of `runAtomic` included, does it by hand:

```ts
try {
	await runAtomic(this.db, (d) => [/* … */]);
} catch (error) {
	if (isUniqueViolation(error)) this.throwUniqueViolation(violatedConstraint(error));
	if (isForeignKeyViolation(error)) this.throwRelatedEntityNotFound();
	throw error;
}
```

- `isUniqueViolation` and `isForeignKeyViolation` tell an error by the code of PostgreSQL alone, and look into the `cause` that Drizzle wraps it in. The words of the error and the language of the server don't matter.
- `violatedConstraint` gives the name of the constraint.
- A broken foreign key means two things. In a creation and a change the record refers to nothing; in a deletion others refer to it, `throwEntityInUse(id)`.
