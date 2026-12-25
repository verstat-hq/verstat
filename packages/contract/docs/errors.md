---
type: guide
description: How an API answers and refuses — the form of an answer and of an error, with codes instead of phrases, the common codes with their usual HTTP statuses, the codes of the details of a field and their parameters, how the issues of zod become codes with formatZodIssues, how a check of a schema names its own code, the addresses of nested fields, the codes of a front end for what happened before an answer, and how a product adds codes. Read before you write an answer or a refusal of an API, a check in a schema, or the texts of errors in an interface.
related: [node_modules/@verstat/contract/docs/contract.md, node_modules/@verstat/contract/docs/models.md]
---

# The answers and the errors of an API

An API sends codes and parameters, and the interface has the words. **Don't write a phrase for a person into an answer, a schema or an exception of the server:** the server doesn't know the language of whoever reads it, and an interface can't translate a phrase.

## The form of an answer

Every answer with data has one form, `ApiResponse<T>`: `{ data, meta }`.

Every refusal, from 400 up, has one form too, `ApiErrorResponse`:

```json
{
	"error": {
		"code": "VALIDATION_ERROR",
		"details": [
			{ "field": "title", "code": "REQUIRED" },
			{ "field": "price", "code": "INVALID_MONEY" }
		]
	}
}
```

- `code` — what happened, for the program that reads it;
- `details` — which fields are at fault, when some are: the address of the field, a code and its `params`, the numbers and the names a phrase needs;
- `message` — a note for a developer, never shown to a person.

## The codes of a refusal

`ErrorCode` lists what any server may answer. The package only names the codes; the status is set by the server, and the usual ones are these:

| Code | What happened | Status |
|---|---|---|
| `UNAUTHORIZED` | there is no session, or it isn't valid | 401 |
| `FORBIDDEN` | the permission is missing | 403 |
| `VALIDATION_ERROR` | the request doesn't pass a check | 400; 409 when a value is taken or the state of the record doesn't allow it |
| `ROUTE_NOT_FOUND` | there is no such path, or no such method on it: a mistake of a developer | 404 |
| `ENTITY_NOT_FOUND` | the path is right, and there is no such record | 404 |
| `ENTITY_IN_USE` | the record can't be deleted: others refer to it | 409 |
| `RELATED_ENTITY_NOT_FOUND` | the record refers to one that doesn't exist | 400 |
| `RATE_LIMITED` | too many requests; `Retry-After` says how long to wait | 429 |
| `INTERNAL_ERROR` | the server failed | 500 |

`ROUTE_NOT_FOUND` and `ENTITY_NOT_FOUND` are apart on purpose: the first is a mistake in the code, the second happens to a person whose colleague has just deleted the record.

**Name the entity in the details,** when it is known, in the same form for both cases of an `id`:

```json
{
	"error": {
		"code": "ENTITY_IN_USE",
		"details": [
			{ "field": "id", "code": "IN_USE", "params": { "entity": "services", "id": "019f94de-4744-71ca-8416-4a500d771bf8" } }
		]
	}
}
```

`RELATED_ENTITY_NOT_FOUND` usually has no details: the database names a constraint and not a field, and a guess would lie.

## The codes of a field

`ValidationErrorCode` of this package:

| Code | What is wrong | `params` |
|---|---|---|
| `REQUIRED` | the field is empty: no value, `null`, or an empty string where the schema asks for `.min(1)` | |
| `INVALID_TYPE` | there is a value of the wrong type: a text for a number, a fraction for an integer | `expected`, `received` |
| `TOO_SHORT`, `TOO_LONG` | the length of a string | `min` or `max` |
| `TOO_SMALL`, `TOO_BIG` | the size of a number, or the length of a list | `min` or `max` |
| `INVALID_FORMAT` | the string doesn't match its pattern | |
| `INVALID_EMAIL`, `INVALID_UUID`, `INVALID_DATETIME`, `INVALID_DATE` | the formats with a code of their own; a date that doesn't exist, such as 31 February, is `INVALID_DATE` | |
| `INVALID_OPTION` | the value isn't in the list | `options` |
| `NOT_MULTIPLE_OF` | the number isn't a multiple of the step | |
| `UNRECOGNIZED_KEYS` | the object has a field the schema doesn't know | |
| `INVALID_UNION` | the value fits none of the variants | |
| `CUSTOM_VALIDATION_ERROR` | a check of one's own gave no code | |

These aren't given by a schema. A server gives them by its own rules:

| Code | What is wrong | `params` |
|---|---|---|
| `NOT_FOUND` | there is no record with this `id` | `entity`, `id` |
| `IN_USE` | others refer to the record; or the value has to be the only one, and is taken | `entity`, and `id` for a record |
| `ALREADY_LINKED` | the link is there already, and has to be taken off first | |
| `DEPENDENCY_MISSING` | the value makes no sense without another one, which isn't there | `missing`, a list of what is missing |
| `MAX_PERIOD_EXCEEDED` | the period is longer than allowed | `maxDays` |

The schemas of `@verstat/values` add three codes of their own: `INVALID_MONEY`, `INVALID_DURATION` and `INVALID_WEEK`. They are declared there, in an enum that is also named `ValidationErrorCode`: where a file needs both, rename one on import.

```ts
import { ValidationErrorCode } from "@verstat/contract";
import { ValidationErrorCode as ValueErrorCode } from "@verstat/values";
```

## From the issues of zod to codes

`formatZodIssues(issues, input)` turns what zod found into `details`:

```ts
const result = model.createSchema.safeParse(body);
if (!result.success) {
	const answer: ApiErrorResponse = {
		error: {
			code: ErrorCode.ValidationError,
			details: formatZodIssues(result.error.issues, body),
		},
	};
	return respond(400, answer);
}
```

- **Pass what was checked as the second argument, whole.** zod gives one issue for an empty field and for one filled in wrongly, and has no value in it: without the input, a fraction in place of an integer would be called a required field.
- A field with no value or with `null` is `REQUIRED`, whatever check caught it: a choice that wasn't made too. An empty string is a value: a date, an amount or a choice left empty in a form is sent as `null` or not at all, or its code would be `INVALID_DATE`, `INVALID_MONEY` or `INVALID_OPTION`.
- An issue without a path, such as a rule over the whole object, has the field `query`.
- The function gives no code outside `ValidationErrorCode`, but for the codes that a schema names itself.

**In a check of your own, the message is a code:** capital letters, digits and `_`. Its `params` go into the detail.

```ts
z.object({ from: zPlainDate, to: zPlainDate }).refine((it) => it.from <= it.to, {
	path: ["to"],
	message: "END_BEFORE_START",
});
```

A phrase in its place never reaches the screen: `formatZodIssues` puts `CUSTOM_VALIDATION_ERROR` instead of it, and a person sees "the value is wrong" and not the reason. Nothing fails, so neither the compiler nor a test of the schema shows it. The words for the code go into the dictionaries of the product.

## The address of a field

A field of the body is addressed by its name, `title`; a nested one by a dot, `size.width`; an element of a list by its index in brackets, `lines[1].amount`. `formatFieldPath` writes the path of an issue so.

A request that makes several entities checks each by rules that know only its own fields. Whoever puts the answer together adds the address of the owner, `prefixIssues(indexedPrefix("lines", 1), details)`: `amount` becomes `lines[1].amount`.

Report everything that is wrong at once, not the first of it: a person mends a form in one go.

## On a front end

- `TransportErrorCode` names what happened before a proper answer came: `NETWORK_ERROR`, `TIMEOUT`, `ABORTED`, `BAD_RESPONSE` — an answer that isn't in the form above, such as a page of a proxy — and `UNKNOWN`. A server never gives them. They differ from every `ErrorCode`, so both can live in one field and in one namespace of a dictionary.
- Show a person the text by the code, from the dictionaries of the product, with `params` as its values, such as `t("validation.TOO_LONG", { max: 100 })`. Have a common text for a code that isn't in the dictionary: a server may be newer than the front end.
- A cancelled request, `ABORTED`, isn't an error to show.

## Codes of a product

The code of an answer is a string and not a member of an enum, so a product declares its own codes, in its domain package, where both sides see them. Add one when an interface has to do or to say something different; when `VALIDATION_ERROR` with a detail of a field says it, there is no need. Write it in the same form, `SLOT_TAKEN`, and keep it apart from the codes here: a string with two meanings gets the wrong text.
