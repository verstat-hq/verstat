---
type: guide
description: How a form reads and saves when there is no hook of an entity for it — FormDataPort, two functions over a foreign server, an operation of several records or the memory of a page, what returning and throwing mean, why the hook of an entity isn't called in a port, how a refusal reaches a field through an ApiError with details, an error of a foreign server brought to that form, cancelled requests and a second try — and when to take entity instead. Read before you write a port for a form.
related: [node_modules/@verstat/forms/docs/forms.md, node_modules/@verstat/forms/docs/form.md, node_modules/@verstat/forms/docs/errors.md, node_modules/@verstat/api-client/docs/server.md, node_modules/@verstat/api-client/docs/errors.md, node_modules/@verstat/contract/docs/errors.md]
---

# A server of your own

A form has one way to its data, and there are two kinds of it.

| | When |
|---|---|
| `entity: useOrders()` | The record belongs to a collection that the project reads by a hook of `@verstat/api-client`. This is the usual one, a foreign server included: its client is brought to the form of the contract once, `node_modules/@verstat/api-client/docs/server.md` |
| `port: { load, submit }` | There is no such hook: one form over a foreign server, an operation that makes several records by one request, the memory of a page |

## The port

```tsx
import { type FormDataPort, useEntityForm } from "@verstat/forms";

const form = useEntityForm({
	model: bookingModel,
	attributes: useBookingAttributes(),
	port: {
		load: (id) => bookingsApi.read(id),
		submit: (body, { entityId }) =>
			entityId ? bookingsApi.change(entityId, body) : bookingsApi.create(body),
	},
	entityId: bookingId,
	onSaved,
	onClose,
});
```

- **`load(entityId)`** reads the record to change. A form that only creates needs none. An exception, `null` and `undefined` all mean "it couldn't be read": the form says so and offers to try again.
- **`submit(body, context)`** saves. `body` is what `node_modules/@verstat/forms/docs/form.md` calls "what is sent"; `context` has `mode` and `entityId`, which is `null` at a creation.
- The port may be a new object at every render.
- What `submit` returns comes to `onSaved`, with its type. With `editAfterCreate` it has to have an `id`.

The waiting, the second press, the errors under the fields and the second try are the form's, and a port writes none of them.

## Returned means saved, thrown means not

**Throw, and don't return an error.** Whatever `submit` returns, nothing included, is a success: `return { error: "…" }` closes the form, and what was entered is gone.

**Don't call the hook of an entity in a port: give it to the form by `entity`.** `create` and `update` of the hook throw nothing, and a refusal is `null`. In a port that `null` is a success too, and it compiles:

```tsx
// Wrong: the server has refused, and the form closes as if it had saved.
port: { submit: (body) => orders.create(body as NewOrder) },

// Right: the form knows what the hook says, and shows the refusal at the fields.
entity: orders,
```

Where one operation can't do without the hook, look at what came back, and throw when it is `null`.

A refusal of a field is an `ApiError` with `details`, where `field` is the name of the field in the model:

```ts
import { ApiError } from "@verstat/api-client";
import { ErrorCode, ValidationErrorCode } from "@verstat/contract";

throw new ApiError(ErrorCode.ValidationError, "number is taken", 409, [
	{ field: "number", code: ValidationErrorCode.InUse },
]);
```

- The text under the field comes from the code: `node_modules/@verstat/forms/docs/errors.md`. The second argument is a note for a developer.
- Name all the fields at once: a person mends a form in one go.
- **Anything else that is thrown** is a refusal as a whole. It stands above the buttons, in common words, and what was entered stays. In development the exception is in the console too: it may be a mistake in the port itself.
- A request that was cancelled, `TransportErrorCode.Aborted`, is no refusal, and the form says nothing.

## An error of a foreign server

A port translates it only for a single form over a server that the project reads nowhere else. Where the project reads that server by collections, its `ApiClient` translates everything, the errors too, and the form takes `entity`: `node_modules/@verstat/api-client/docs/server.md`.

Such an error has its own form, and one function beside the port brings it to that of the contract:

```ts
interface BookingRefusal {
	errors?: { property: string; type: string }[];
}

/** The names of a foreign server, and those of the model. */
const FIELDS: Record<string, string> = { booking_no: "number", starts: "startsAt" };
const CODES: Record<string, string> = {
	taken: ValidationErrorCode.InUse,
	blank: ValidationErrorCode.Required,
};

async function change(id: string, body: FormValues): Promise<Booking> {
	const response = await fetch(`${BOOKINGS_URL}/${id}`, {
		method: "PATCH",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(toForeign(body)),
	});
	if (response.ok) return fromForeign(await response.json());

	const refusal = (await response.json().catch(() => ({}))) as BookingRefusal;
	throw new ApiError(
		ErrorCode.ValidationError,
		`the server of bookings answered ${response.status}`,
		response.status,
		(refusal.errors ?? []).map(({ property, type }) => ({
			field: FIELDS[property] ?? property,
			code: CODES[type] ?? type,
		})),
	);
}
```

- `fetch` doesn't throw by itself on a 400 or a 500: check `response.ok`, or a refusal passes for a saving.
- A code that the form doesn't know is told to a person in a common phrase, and to the developer in the console: give it words in `errorMessages` of the field.
- An error of a field that this form doesn't have isn't lost: it stands above the buttons as a refusal.
