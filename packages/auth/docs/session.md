---
type: guide
description: The session on a front end, by SessionProvider and useSession of @verstat/auth/client — where the provider stands and what it takes, the four states of a session and what to show in each, signing in and out from a screen of your own, a user with fields of the project's own, the person's own data by personalPlace, and the hooks for changing the name and the password. Read before you put the session into an application, read who has signed in, or write a screen of sign-in or of the account yourself.
related: [node_modules/@verstat/auth/docs/auth.md, node_modules/@verstat/auth/docs/session-end.md, node_modules/@verstat/auth/docs/session-port.md, node_modules/@verstat/auth/docs/screens.md, node_modules/@verstat/api-client/docs/owner.md]
---

# The session on a front end

`SessionProvider` knows who has signed in. It stands above everything that reads data, once in an application:

```tsx
<SessionProvider port={httpSession} storagePrefix="acme">
	<App />
</SessionProvider>
```

- **`port`** is the server of sign-in. `httpSession` is for one on `@verstat/auth/server`, and goes through the client that `configureApiClient` was given; for another server the project writes a port: `node_modules/@verstat/auth/docs/session-port.md`. Declare a port outside of the components: a new object at every render starts the session anew.
- **`storagePrefix`** begins the key in `localStorage` that remembers that somebody has signed in here. It is there so that a guest sees the screen of sign-in at once, with no question to the server. Take the prefix of the project's brand, and don't change it later: everybody would have to sign in again.

What is read under the provider is kept by the user, `DataKeyProvider`: when another person signs in, nothing of the former one is left on the screens.

## Who has signed in

```tsx
const { status, user, logout } = useSession();
```

| `status` | What it means | What to show |
|---|---|---|
| `loading` | the server is being asked | that it loads |
| `unavailable` | the server didn't answer; it is asked again by itself | that the server doesn't answer, and a button with `retry` |
| `guest` | nobody has signed in | the screen of sign-in |
| `authenticated` | `user` has signed in | the application |

**`unavailable` isn't `guest`.** A server that is down says nothing of the session, and a person thrown out to the screen of sign-in would think that they have lost it. `RequireSession` tells the four apart, so an application rarely reads `status` itself: `node_modules/@verstat/auth/docs/screens.md`.

`isExpired` says that the session ended by itself, and `expiredEmail` whose it was: `node_modules/@verstat/auth/docs/session-end.md`.

`login`, `register` and `logout` are for a screen of your own. `login` and `register` throw an `ApiError` when the server refuses: choose the words by its `code`, one of `AuthErrorCode` or of the contract, and never show the text of the server. `logout` doesn't throw: when the server couldn't be reached, the person sees the screen of sign-in all the same.

`register`, `updateProfile` and `changePassword` are there only when the port has them. Check it before you draw a button.

## A user of your own

With a server that gives more about a user, or less, name the type once, in a hook of the project:

```ts
export const useAppSession = () => useSession<AppUser>();
```

`AppUser` is the type of the port: `node_modules/@verstat/auth/docs/session-port.md`.

## The person's own data

`personalPlace` says that the records of a collection belong to whoever has signed in:

```ts
const notesRepository = new NotesRepository(new ApiModule(noteModel, personalPlace));
export const useNotes = () => useEntity(notesRepository);
```

The address is `/api/notes`, and names nobody: the server takes the user from the session, by `personalRows`, `node_modules/@verstat/auth/docs/server.md`. A hook of such a collection sends nothing until somebody has signed in, and clears what it has read when another person does. Don't write a place of your own that takes the user from `useSession`: this is that place. A company or a workspace is another owner, with a place of the project's own: `node_modules/@verstat/api-client/docs/owner.md`.

## The account, on a screen of your own

`AccountScreen` is ready. For another look take the hooks it stands on:

```tsx
const { changePassword, isSupported, isSaving } = useChangePassword();

const refusal = await changePassword(currentPassword, newPassword);
if (refusal?.code === AuthErrorCode.InvalidCredentials) showWrongPassword();
else if (refusal) showFailure(refusal);
```

`useUpdateProfile` is the same for the name. Both return the refusal and don't throw it, and it doesn't go to the common channel of errors: **check what came back,** or a failure is shown nowhere. `isSupported` says whether the server can do it.
