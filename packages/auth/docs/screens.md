---
type: guide
description: The finished screens of @verstat/auth/screens — RequireSession, the guard that shows the content, the sign-in or a server that doesn't answer; LoginScreen with its places for the application; AccountScreen with the personal data, the change of the password, a question of another part of the project and sections of its own; UserTile for a side panel — with the styles, the words and the providers each needs. Read before you put a screen of sign-in or of the account into an application, add a section to the account, or write one yourself.
related: [node_modules/@verstat/auth/docs/auth.md, node_modules/@verstat/auth/docs/install.md, node_modules/@verstat/auth/docs/session.md, node_modules/@verstat/auth/docs/server.md, node_modules/@verstat/ui/docs/ui.md]
---

# The screens

The screens are drawn by the kit, `@verstat/ui`, in the colors and the themes of the product. They need three things of it, by `node_modules/@verstat/auth/docs/install.md`: the line of the styles, `@verstat/auth/screens.css`; the dictionary, `authLocales`, in the namespace `AUTH_NAMESPACE`; and `SessionProvider` above them. `AccountScreen` also needs `ToastProvider` of the kit.

## The guard, `RequireSession`

```tsx
<RequireSession login={<LoginScreen subtitle="Acme" />}>
	<App />
</RequireSession>
```

It shows its content to whoever has signed in, `login` to a guest, a line while the server is being asked, and, when the server doesn't answer, that it doesn't, with a button to try now.

- Put it once, around the part of the application that is closed. A public page stays outside of it, and inside of `SessionProvider` if it wants to know the user.
- **Don't make an address for the sign-in, and don't send a guest to one.** The screen stands in place of the closed one, so after signing in a person is where they were going, by a link from a message too.
- It closes a screen, and not the data: those are closed by the server.

## Signing in, `LoginScreen`

Signing in and registering, on one page. With a port that can't register, there is no way to the registration.

| Property | What it is |
|---|---|
| `subtitle` | the line under the title: what this application is |
| `extra` | under the form, inside the card: another way in, or a quick one for a developer |
| `footer` | at the bottom of the page: the name and the version |

It fills the screen, and has the logic inside: empty fields are marked when the button is pressed, a wrong email when the person has left the field, a taken one after the answer of the server, and the reason is said when a session has ended.

## The account, `AccountScreen`

The personal data and the change of the password. The address and the frame around it are the application's: it is a page like any other, inside the shell.

```tsx
<AccountScreen
	passwordQuestion={{
		field: (
			<Checkbox
				label={t("keepKeys")}
				checked={keepKeys}
				onChange={(event) => setKeepKeys(event.target.checked)}
			/>
		),
		options: { keepKeys },
	}}
	onPasswordChanged={readKeys}
>
	<ApiKeysCard />
</AccountScreen>
```

- **`children`** are the sections of the other parts of the project, under those of the package. Begin each with `AccountCardHeader`, with an `icon`, a `title` and a `description`, inside a `Card` of the kit, so that all of them look alike.
- **`passwordQuestion`** is a question of another part at the change of the password. `field` is drawn under the passwords, and its state is yours; `options` go to the server, to `onPasswordChanged` of `createAuth`: `node_modules/@verstat/auth/docs/server.md`.
- **`onPasswordChanged`** is called when the password has been changed: read again what the change could have closed.

The email is a text and not a disabled field, since it can't be changed.

## Who has signed in, `UserTile`

A tile for the side panel of the shell and for the system menu of a phone: the name, the way to the account, and the signing out.

```tsx
<UserTile collapsed={isRail} profileLink={<Link to="/account" onClick={closeMenu} />} />
```

`profileLink` is a link of the router of the project, with no content: the tile gives it its look and its words, by `className`, `aria-label` and `children`, `UserTileLinkProps`. In the rail, `collapsed`, only the icon is left, and there is no signing out: beside another icon it would be pressed by mistake.

## The words

The dictionary is Ukrainian, English and Russian. To change a phrase, register a copy of it with your own words in the namespace, and keep every key:

```ts
{ ns: AUTH_NAMESPACE, resources: { ...authLocales, en: { ...authLocales.en, login: { ...authLocales.en.login, title: "Welcome" } } } }
```

## A screen of your own

When the look has to be another, take the session and write the screen: `node_modules/@verstat/auth/docs/session.md`. Keep what these do and a person counts on: no disabled button with an unnamed reason, the error at its field, the words of your own in place of the server's, and the reason when a session has ended.
