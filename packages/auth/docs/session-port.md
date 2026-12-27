---
type: guide
description: The front end of @verstat/auth on top of a server that somebody else has written, or without a part of what the package's own server can do — the interface SessionPort, a whole port for an API with a token as an example, how the refusals of that server are translated into the codes the screens know, what the screens leave out when the port can't do it, and how a port is tested. Read when the server of sign-in isn't @verstat/auth/server, or to take the registration or the change of a password out of the screens.
related: [node_modules/@verstat/auth/docs/auth.md, node_modules/@verstat/auth/docs/session.md, node_modules/@verstat/auth/docs/session-end.md, node_modules/@verstat/auth/docs/screens.md, node_modules/@verstat/api-client/docs/server.md]
---

# A server of sign-in of your own

The session and the screens know the server only by a port, an object of the type `SessionPort`. For a server on `@verstat/auth/server` it is ready, `httpSession`. For any other a project writes one, and takes neither `@verstat/auth/server` nor the tables.

| Method | What it does |
|---|---|
| `me()` | gives the user who has signed in, or `null`. An exception means "couldn't ask", and doesn't end the session |
| `login(email, password)` | signs in, and gives the user |
| `logout()` | signs out |
| `register(email, password)` | optional: registers, signs in, and gives the user |
| `updateProfile(name)` | optional: saves the name, and gives the user |
| `changePassword(current, new, options)` | optional: changes the password |

A user has an `id`, and whatever else the server gives. `email`, `name` and `createdAt` are what the screens show when they are there, `SessionUser`.

Here is a port to an API that gives a token for an email and a password, and has neither registration nor an account:

```ts
// src/session.ts
import { ApiError, getApiClient } from "@verstat/api-client";
import { AuthErrorCode } from "@verstat/auth";
import type { SessionPort } from "@verstat/auth/client";
import { token } from "./token.js";

export interface AppUser {
	id: string;
	email: string;
	position: string;
}

const isRefusal = (error: unknown): boolean => error instanceof ApiError && error.status === 401;

export const foreignSession: SessionPort<AppUser> = {
	async me() {
		if (!token.read()) return null;
		try {
			return (await getApiClient().get<AppUser>("/users/me")).data;
		} catch (error) {
			if (isRefusal(error)) return null;
			throw error;
		}
	},
	async login(email, password) {
		try {
			const body = { username: email, password };
			const { data } = await getApiClient().post<{ access: string }>("/token", body);
			token.write(data.access);
		} catch (error) {
			if (isRefusal(error)) {
				throw new ApiError(AuthErrorCode.InvalidCredentials, "Wrong email or password", 401);
			}
			throw error;
		}
		return (await getApiClient().get<AppUser>("/users/me")).data;
	},
	async logout() {
		token.clear();
	},
};
```

Where the token lies, and how it gets into every request, is a matter of the project: the client of the API adds the header, `node_modules/@verstat/api-client/docs/server.md`. The same client passes a 401 on: `node_modules/@verstat/auth/docs/session-end.md`.

## The refusals

The screens choose their words by the code of an `ApiError`, and a foreign server has codes of its own. Translate these in the port; the message is shown to nobody:

| Code | When |
|---|---|
| `AuthErrorCode.InvalidCredentials` | the email or the password is wrong, or the current password is, when it is changed |
| `AuthErrorCode.EmailTaken` | there is already an account with this email |
| `ErrorCode.RateLimited` of the contract | too many attempts |

**Don't leave the first one untranslated:** a bare 401 has the code `UNAUTHORIZED`, and a person who has mistyped a password would read that something went wrong. A broken network needs nothing: whatever the port throws is brought to one form, and the screens say that the server doesn't answer. Any other refusal is "Something went wrong".

## What the server can't do

Leave the method out. Without `register` the screen of sign-in has no registration, without `updateProfile` the name in the account is a text and not a field, and without `changePassword` there is no section of the password. Don't write a method that only throws: the button would be there.

So a server of your own on `@verstat/auth/server` with registration closed gives the front end a port without it:

```ts
const { register: _closed, ...session } = httpSession;
```

Declare the result outside of the components. It hides the button and closes nothing: the route is closed on the server, `node_modules/@verstat/auth/docs/server.md`.

## What a port can't do

The provider asks `me` only where somebody has signed in by `login` or `register` before, and otherwise takes the person for a guest. So a sign-in that leaves the page, through another service and back, isn't covered.

## A test of the port

Write one with a replaced `fetch`: a wrong password gives `INVALID_CREDENTIALS`, `me` gives `null` on a 401 and throws on a 500, and a signing out leaves nothing behind. It is the only code of the project that knows how that server says "nobody".
