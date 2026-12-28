---
"@verstat/api-client": patch
---

The documents say to ask about the session on a 401, and not to end it.

**What changes.** Only the documents: the code of the package is the same. The example of `configureApiClient` ended the session in `onUnauthorized`. A server may answer 401 to a wrong current password too, when a person changes it, so an application written by that example signs a person out for a slip of the finger. The example now asks the server whether the session is still alive. The documents also name `@verstat/auth`, sign-in by an email and a password, a package of its own, published from this version: its `checkSession` does that, and its `personalPlace` is the place of a person's own data.

**Where to find it.** `onUnauthorized` in the call of `configureApiClient`, and in the clients that the project has written for a foreign API.

**What to do.** Look at what it does. When it ends the session at once, and any request of the project may get a 401 while the session is alive, make it ask the server who has signed in, and end the session only when the answer is that nobody is. When the server gives a 401 only to a session that has ended, leave it.

**How to check.** Change the password with a wrong current one: the person stays in the application, and the error is at the field. Delete the session on the server, and make any request: the person sees the screen of sign-in.
