---
type: guide
description: What happens when a session ends while a person works — why a 401 makes the front end ask the server and not sign the person out, how checkSession is given to the client of the data and sessionFetch to every other client, what the person sees and what they lose, and a server that doesn't answer, which doesn't end the session. Read when you send a request past the common client, write a client for a foreign API, or handle a 401.
related: [node_modules/@verstat/auth/docs/auth.md, node_modules/@verstat/auth/docs/session.md, node_modules/@verstat/auth/docs/session-port.md, node_modules/@verstat/api-client/docs/server.md]
---

# The end of a session

A session ends while the application is open: thirty days have passed without a visit, the password was changed on another device, the person signed out in another tab. The front end learns of it from the first request that gets a 401.

**A 401 is a reason to ask, and not to sign out.** The same status comes to a wrong current password, when a person changes it, and a slip of the finger mustn't throw them out of the application. So on a 401 the front end asks the server who has signed in, and only when the answer is "nobody" does the session end.

## Who asks

Every client of a server has to pass its 401 on. One that doesn't leaves a person with "couldn't load" on a screen where it is time to sign in again.

**The client of the data,** `FetchApiClient`, takes `checkSession`:

```ts
new FetchApiClient({ baseUrl: import.meta.env.VITE_API_URL, onUnauthorized: checkSession });
```

**Any request past it** goes by `sessionFetch`, a `fetch` that does the same: a file sent by hand, a report downloaded, the client of Hono:

```ts
const client = hc<AppType>(import.meta.env.VITE_API_URL, {
	fetch: sessionFetch,
	init: { credentials: "include" },
});
```

**A client that the project has written for a foreign API** calls `checkSession` where it meets a 401, such as by the third argument of `normalizeApiError`: `throw await normalizeApiError(null, response, checkSession)`.

Give it to the client, and not to the places that handle a failure: there are many of those, and a new one will forget. `checkSession` may be called as often as you like: several refusals at a time are one question, and with nobody signed in it does nothing.

## What the person sees

`RequireSession` puts the screen of sign-in in place of the content, at the same address, and `LoginScreen` says that the session has ended, with the email filled in. After signing in the person is on the same page. **What they had typed and not saved is lost:** the page was taken away. An application with long forms keeps a draft itself.

`isExpired` of `useSession` tells such an end from a signing out, for a screen of sign-in of your own, and `expiredEmail` is the email to fill in. It is `null` after a signing out, since the next person may be another one, and after a reload of the page, since nothing about the person is kept in the browser.

## A server that doesn't answer

A broken network, a 500 or a failure of a proxy isn't an answer about the session, and doesn't end it:

- when the application starts, `status` is `unavailable`, and the server is asked again after 2, 5 and 15 seconds, and then every 30;
- while a person works, nothing changes: the requests fail by themselves, each in its own place.
