# @verstat/auth

The rules of `@verstat/auth` in short; read the full text, at the path after each rule, when you need the details.

## The person's own records, by the session

- Don't take the user from the body or the address of a request, and don't put their id there: a person writes those themselves. On a server keep the records by `personalRows`, and on a front end read them by `personalPlace`.

Full text: `node_modules/@verstat/auth/docs/server.md`

## A 401 asks, and doesn't sign out

- Don't end the session on a 401: a wrong current password answers it too. Give `checkSession` to the client of the data, and send every request past it by `sessionFetch`, or a person whose session has ended sees a failure and no sign-in.

Full text: `node_modules/@verstat/auth/docs/session-end.md`

## What else a password opened, closed with it

- When you add an access by the account, such as a key of an API, close it in `onPasswordChanged` of `createAuth`: otherwise it outlives a change of the password, and nothing says so.

Full text: `node_modules/@verstat/auth/docs/server.md`

## More about a person, in a table of your own

- Don't add columns to `users`, `user_identities` and `sessions`: they are the package's, and its next version changes them. Refer to `users` from a table of the project.

Full text: `node_modules/@verstat/auth/docs/server.md`
