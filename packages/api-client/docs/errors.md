---
type: guide
description: How a failure of a request comes to a screen — one form of an error, ApiError, whatever the client has thrown, and which code each failure gets; where it goes — an error of a field to its control, any other to the state of the hook and to the one channel onError, a cancelled request nowhere; how the last request wins over the last answer; and what a mistake in the code of the application looks like. Read before you show an error of a request, write the handler of onError, or look for why a request failed.
related: [node_modules/@verstat/api-client/docs/api-client.md, node_modules/@verstat/api-client/docs/reading-and-saving.md, node_modules/@verstat/api-client/docs/server.md, node_modules/@verstat/contract/docs/errors.md]
---

# Errors and cancelling

## One form of an error

Whatever has failed, a hook gives an `ApiError`: `code` for a program, `status` when the server has answered, `details` for the fields, `message` for a developer, never for a person, and `cause`, the exception it was made of, with its own stack. A refusal of the server has no `cause`: nothing was thrown.

It is the hooks that bring an error to this form, by `normalizeApiError`, and not the client: a client of your own may throw the bare error of `fetch`, and the rules below hold for it all the same, but for a limit of time in Safari: `node_modules/@verstat/api-client/docs/server.md`.

| What happened | `code` |
|---|---|
| the server refused in the form of the contract | the code it gave, such as `ENTITY_IN_USE`, with its `details` |
| an answer in another form, such as a page of a proxy: 401 | `UNAUTHORIZED` |
| the same, 403 | `FORBIDDEN` |
| the same, 404 | `ROUTE_NOT_FOUND` |
| the same, 504 | `TIMEOUT` |
| the same, any other status from 500 up | `NETWORK_ERROR` |
| no answer, or one that broke off midway: the network is broken, or CORS forbids the request | `NETWORK_ERROR` |
| the request was cancelled | `ABORTED` |
| a limit of time ran out, such as that of `AbortSignal.timeout()` | `TIMEOUT` |
| a success whose body isn't JSON, such as a page of a proxy, or no body at all | `BAD_RESPONSE` |
| anything else: another status, another exception | `INTERNAL_ERROR` |

What to do with an error is said by its three flags:

| | |
|---|---|
| `isSilent` | it was cancelled: show nothing |
| `isValidation` | it belongs to the controls of a form |
| `isRetryable` | the network or the time: offer to try again |

## Where an error goes

| | The state of the hook | The channel `onError` |
|---|---|---|
| an error of validation | yes, by fields: `fieldErrors` of a reading, `mutationFieldErrors` of a saving | no |
| a cancelled request | no | no |
| any other | yes: `error` of a reading, `mutationError` of a saving | yes |

**At a control.** `mutationFieldErrors` is a map from the address of a field to its detail, with a code and its parameters. The words are in the dictionary of the product:

```tsx
const detail = mutationFieldErrors.get("title");
const message = detail && t(`validation.${detail.code}`, detail.params);
```

A nested field is addressed as the contract writes it, `lines[1].amount`. Of two details of one field the first is kept.

**In one place for the rest.** `onError` of `configureApiClient` gets every other failure of every hook, with what was being done and with which collection:

```ts
configureApiClient({
	client,
	onError: ({ error, operation, collection }) => {
		snackbar.error(t([`errors.${error.code}`, "errors.other"]));
		log.warn(`${operation} of ${collection} failed`, error, error.cause);
	},
});
```

`operation` is `list`, `item`, `create`, `update`, `delete`, or `custom` for a method of your own. So a screen writes no handler of its own; it shows `error` where the list would be, with a button to try again. Have a common text for a code that the dictionary doesn't have.

A request made without a hook, by `getApiClient()`, throws to its caller. `reportApiError` sends such an error the same way: bring it to the form by `normalizeApiError` first.

## The last request wins

A person changes a filter twice, and the answers may come in the other order. Every `getList` cancels the one before it, by the `AbortSignal` that goes through the repository to the client, and an answer that comes after all is dropped. `getItem` does the same, apart from the list.

- A cancelled reading returns `null`, and leaves the state to the one that took its place.
- A component that goes away cancels its readings.
- **A writing is never cancelled:** nobody can say whether the server has already carried it out.
- Hand the signal on in every method of your own and in every client of your own. A layer that loses it doesn't break the order on the screen, since a late answer is dropped, but the requests that nobody needs go on to their end.

## A mistake in the code looks like a failure too

An exception in `mapEntity`, in a client of your own or in the address of a collection comes the same way as a refusal: into the state and into the channel, and not into the console as an unhandled one. Three things to know while you look for a reason:

- **`TypeError` means a broken network,** since `fetch` throws it, so "Cannot read properties of undefined" in `mapEntity` is a `NETWORK_ERROR`. `error.cause` tells them apart: it is the exception itself, and its stack leads to the line.
- **`SyntaxError` means an answer that isn't JSON,** in the same way: a `JSON.parse` of your own that fails is a `BAD_RESPONSE`.
- **`INTERNAL_ERROR` without `status`** never came from the server: a nested collection was read without its parent, a read-only one was written into, or the owner of the data wasn't known.

Write the error itself into the log of `onError`, with its `cause`, as above. The `message` alone says that something is undefined, and not where; and the stack of the `ApiError` leads only to the place where it was made.
