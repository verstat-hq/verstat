---
type: guide
description: How an application is connected to its server by configureApiClient — FetchApiClient for a server that answers by the contract, with what it sends and what the server has to allow and to answer, and for a foreign API a class of the project with the interface ApiClient, with everything it translates — the sign-in, the addresses, a list read by QUERY, an answer without its envelope, a list that comes by pages, identifiers that are numbers, the refusals and the cancelling — with a whole client as an example, a second server, and a request that belongs to no collection. Read when you set the package up, or connect an application to somebody else's API.
related: [node_modules/@verstat/api-client/docs/api-client.md, node_modules/@verstat/api-client/docs/errors.md, node_modules/@verstat/api-client/docs/owner.md, node_modules/@verstat/contract/docs/errors.md, node_modules/@verstat/contract/docs/models.md]
---

# The server behind the data

A server is a client: an object with the interface `ApiClient`. Every collection of an application sends its requests through one, and an application names it once, when it starts, before its first request:

```ts
import { configureApiClient, FetchApiClient } from "@verstat/api-client";

configureApiClient({
	client: new FetchApiClient({
		baseUrl: import.meta.env.VITE_API_URL,
		onUnauthorized: () => session.check(),
	}),
	onError: (report) => showFailure(report),
});
```

The order in which files are loaded doesn't matter: a collection takes the client at the moment of a request, so it may be declared before this call. A request without it throws, and says what to call. `onError` is the channel of errors: `node_modules/@verstat/api-client/docs/errors.md`.

## Your own server

`FetchApiClient` is for a server that answers in the form of `@verstat/contract`.

**What it sends:**

- the address `baseUrl` + the start that the place of the collection gives + the collection. `baseUrl` may be empty when the server is on the address of the application;
- the cookies, always, `credentials: "include"`: the session is a cookie;
- `Content-Type: application/json` with every body, and with every `QUERY`, an empty one too;
- `GET` with its parameters in the address, without those that are `null` or `undefined`. An address knows only strings, and an array gets there joined by commas: read by `query` whatever has parameters.

**What the server has to do:**

- answer every success with `{ data, meta }` in JSON, a deletion too: `{ "data": { "success": true }, "meta": {} }`. A 204 without a body is read as a failure, `BAD_RESPONSE`, though the record is deleted;
- answer a refusal with `{ error: { code, message, details } }`: `node_modules/@verstat/contract/docs/errors.md`. A page of a proxy in its place is understood by its status;
- on another address than the application, allow it by CORS: its exact address in `Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials: true`, the header `Content-Type`, and the methods, `QUERY` among them.

**`onUnauthorized`** is called on a 401, once for an answer. Ask the server there whether the session is still alive, and don't sign the person out at once: the same status may answer a wrong current password, when a person changes it. A screen often sends several requests at a time, and all of them are refused, so write it so that the second call does nothing. With `@verstat/auth` it is ready: `checkSession` of `@verstat/auth/client`.

## A foreign API

An API that you don't control answers in its own way. A class of the project with the interface `ApiClient` — `get`, `query`, `post`, `patch`, `del` — translates everything in which it differs, and nothing above the client changes: the models, the repositories, the hooks and the screens are the same as with a server of your own. Translate none of it there: every place above the client that knows the API is foreign is one more to find when that API changes.

| What is foreign | What the client does |
|---|---|
| the sign-in | adds a header of its own to every request, such as `Authorization` |
| the addresses | gets `/start/collection/id`, and adds a slash at the end, or puts the parts in another order. The start is given by the place of the collection: `node_modules/@verstat/api-client/docs/owner.md` |
| a list read by `QUERY` | `query` gets the parameters as an object, and sends them the way that API takes them, such as in the address of a `GET` |
| an answer without an envelope | returns `{ data, meta: {} }` |
| a list that comes by pages | reads all the pages and returns the whole list: the hooks have no pages |
| identifiers that are numbers | turns them into strings, `id` and the links to other records alike, and back in a body where that API is strict about them |
| other names and other forms of the fields | gives the records in the form of the model, both ways |
| a deletion with no body | returns `{ data: { success: true }, meta: {} }`, and doesn't read the body |
| a refusal of a check | throws `ApiError` with the code `VALIDATION_ERROR` and the `details` by fields, so that a form shows them at its controls |
| any other refusal | throws `normalizeApiError(null, response)`, which finds the code by the status. A function given as the third argument is called on a 401 |
| the cancelling | gives `options.signal` to `fetch` |

The client may throw anything else as it is, a broken network or a cancelled request: the hooks bring it to one form. **Don't lose the signal:** without it a cancelled request still goes on to its end, and holds a connection.

**A limit of time.** When your client joins the signal with a limit, such as `AbortSignal.any([options.signal, AbortSignal.timeout(20_000)])`, call `signal.throwIfAborted()` on that joined signal in the `catch` around `fetch` and the reading of the body, before you throw the error on. Safari throws the same `AbortError` for a limit and for a cancelling, and a cancelled request is shown nowhere: without the call a person there waits for an answer that never comes. `FetchApiClient` does it itself.

A client whole, for an API with a token, a slash at the end of every address, bare records, pages with the whole address of the next one, and numbers for identifiers:

```ts
import {
	type ApiClient,
	ApiError,
	normalizeApiError,
	type RequestOptions,
} from "@verstat/api-client";
import { type ApiResponse, ErrorCode } from "@verstat/contract";

type Row = { id: number } & Record<string, unknown>;
type Page = { next: string | null; results: Row[] };

const withStringId = (row: Row) => ({ ...row, id: String(row.id) });

/** An API with a token, a slash at the end, bare records, pages, and numbers for identifiers. */
export class ForeignClient implements ApiClient {
	private readonly token: string;

	constructor(token: string) {
		this.token = token;
	}

	async get<T>(url: string, params?: Record<string, unknown>, options?: RequestOptions) {
		const body = await this.request("GET", addressOf(url, params), undefined, options);
		if (!("results" in body)) return envelope<T>(withStringId(body as Row));

		// the hooks take a list as a whole, so the client reads all its pages
		const rows = [...(body as Page).results];
		for (let next = (body as Page).next; next !== null; ) {
			const page = (await this.request("GET", next, undefined, options)) as Page;
			rows.push(...page.results);
			next = page.next;
		}
		return envelope<T>(rows.map(withStringId));
	}

	// this API knows no QUERY: the parameters of a list go in its address
	query<T, D = Record<string, unknown>>(url: string, params?: D, options?: RequestOptions) {
		return this.get<T>(url, params as Record<string, unknown> | undefined, options);
	}

	async post<T, D = unknown>(url: string, data: D, options?: RequestOptions) {
		const row = (await this.request("POST", addressOf(url), data, options)) as Row;
		return envelope<T>(withStringId(row));
	}

	async patch<T, D = unknown>(url: string, data: D, options?: RequestOptions) {
		const row = (await this.request("PATCH", addressOf(url), data, options)) as Row;
		return envelope<T>(withStringId(row));
	}

	async del<T = { success: true }>(url: string, options?: RequestOptions) {
		await this.request("DELETE", addressOf(url), undefined, options);
		return envelope<T>({ success: true });
	}

	private async request(
		method: string,
		address: string,
		data?: unknown,
		options?: RequestOptions,
	): Promise<object> {
		const response = await fetch(address, {
			method,
			signal: options?.signal ?? null,
			headers: { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" },
			body: data === undefined ? null : JSON.stringify(data),
		});
		if (response.status === 204) return {};
		if (response.ok) return (await response.json()) as object;
		if (response.status !== 400) throw await normalizeApiError(null, response);

		// a refusal of a check comes as { field: [text] }
		const fields = (await response.json()) as Record<string, string[]>;
		throw new ApiError(
			ErrorCode.ValidationError,
			"Invalid fields",
			400,
			Object.entries(fields).map(([field, [text = ""]]) => ({ field, code: text })),
		);
	}
}

function envelope<T>(data: unknown): ApiResponse<T> {
	return { data: data as T, meta: {} };
}

function addressOf(url: string, params: Record<string, unknown> = {}): string {
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		for (const one of Array.isArray(value) ? value : [value]) {
			if (one !== undefined && one !== null) search.append(key, String(one));
		}
	}
	return `https://api.example.com${url}/${search.size > 0 ? `?${search}` : ""}`;
}
```

An API with codes of its own for the errors of fields is better translated to the codes of the contract, `REQUIRED` and the rest, so that a dictionary has one text for each. One that gives only phrases, as here, leaves the client with the phrase in place of a code: show it as it is when the dictionary has no text for it.

**Write a test of the client** with a replaced `fetch`: the address and the headers that go out, a list of two pages, a refusal of a check, a refusal of access. It is the only code of the project between the screens and an API that may change without notice.

A model describes what the front end works with, and not all that a foreign API gives. Declare in it the fields the screens need. An answer isn't checked by the schema on the way: nothing stops a field of a wrong type but the client.

## A second server

A collection may have a client of its own, the third argument of `ApiModule`. It comes before the common one:

```ts
const articlesClient = new ForeignClient(token);
const articleApi = new ApiModule(articleModel, companyPlace, articlesClient);
```

By the same argument a test gives a module its stub.

## A request that belongs to no collection

A report or an action has no model, and its address is written by hand. Take the client at the moment of the request, and not when the file is loaded:

```ts
export async function readTurnover(companyId: string, month: string, signal: AbortSignal) {
	const { data } = await getApiClient().query<Turnover>(
		`/api/companies/${companyId}/reports/turnover`,
		{ month },
		{ signal },
	);
	return data;
}
```

`useReadRunner` gives it the flags, the cancelling and the channel of errors, and `useResetOnKeyChange` clears it for another company: `node_modules/@verstat/api-client/docs/methods.md`.
