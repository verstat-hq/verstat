---
type: guide
description: The finished screens of @verstat/auth/screens — RequireSession, the guard that shows the content, the start, the sign-in or a server that doesn't answer; LoginScreen with the logo, the language, the theme, a word about a forgotten password and the other places of the application, each of which can be left out; AccountScreen with the person, the windows of the name and of the password, the signing out, a question of another part of the project and sections of its own; UserTile, the name with a menu for a side panel and for the system menu of a phone — with the styles, the words and the providers each needs. Read before you put a screen of sign-in or of the account into an application, add a section to the account, or write one yourself.
related: [node_modules/@verstat/auth/docs/auth.md, node_modules/@verstat/auth/docs/install.md, node_modules/@verstat/auth/docs/session.md, node_modules/@verstat/auth/docs/server.md, node_modules/@verstat/ui/docs/ui.md]
---

# The screens

The screens are drawn by the kit, `@verstat/ui`, in the colors and the themes of the product, with the logo that it gave to `configureBrand`. They need these things of a project, by `node_modules/@verstat/auth/docs/install.md`: the line of the styles, `@verstat/auth/screens.css`; the dictionary, `authLocales`, in the namespace `AUTH_NAMESPACE`; `SessionProvider` above them; and of the kit `EnvironmentProvider` and `ThemeProvider`, and for `AccountScreen` `ToastProvider` too.

## The guard, `RequireSession`

```tsx
<RequireSession login={<LoginScreen subtitle="Repairs of appliances" />}>
	<App />
</RequireSession>
```

It shows its content to whoever has signed in, `login` to a guest, the start screen while the server is being asked, and, when the server doesn't answer, that it doesn't, with a button to try now.

- Put it once, around the part of the application that is closed. A public page stays outside of it, and inside of `SessionProvider` if it wants to know the user.
- **Don't make an address for the sign-in, and don't send a guest to one.** The screen stands in place of the closed one, so after signing in a person is where they were going, by a link from a message too.
- It closes a screen, and not the data: those are closed by the server.

`logo` and `actions` are those of `LoginScreen`, below, for the start and for a server that doesn't answer. Give both the same:

```tsx
// One theme, so no switch of it: the language alone.
const page = { actions: <LanguageToggle /> };

<RequireSession {...page} login={<LoginScreen {...page} />}>
```

## Signing in, `LoginScreen`

Signing in and registering, on one page. On a computer it is a card with the logo over it; on a phone it takes the whole screen. With a port that can't register, there is no way to the registration.

**Every part is the product's to give, and what isn't given leaves no empty place:**

| Property | What it is | Without it |
|---|---|---|
| `subtitle` | the line under the title: what this application is | nothing |
| `forgotten` | what to do about a forgotten password: whom to write to | nothing is said |
| `extra` | under the form: another way in, or a quick one for a developer | nothing |
| `footer` | at the bottom of the page: the name and the version | nothing |
| `logo` | whose application it is | the logo of the brand; `null` leaves it out |
| `actions` | the corner at the top right | the switches of the language and of the theme; `null` leaves it out |
| `autoFocus` | whether the first empty field takes the focus on a wide screen | `true`; give `false` where the screen stands inside a page of something else |

**The package doesn't restore a password,** so somebody has to be asked. Say who, in the words of the product and in every language of it, and leave `forgotten` out when there is nobody:

```tsx
<LoginScreen subtitle={t("about")} forgotten={t("forgotten")} footer={t("version", { version })} />
```

The switch of the language isn't drawn where the product has one.

The logic is inside:

- empty fields are marked when the button is pressed, a wrong email when the person has left the field, a taken one after the answer of the server;
- after a wrong password the password is selected, so that the next one is typed over it;
- when a session has ended by itself, it is said so until the first try, and the email is filled in. After a signing out, or a reload of the page, it isn't;
- the reason of a refusal scrolls itself into sight, over the keyboard of a phone too;
- on a phone no field takes the focus by itself: the keyboard would cover the page at once.

## The account, `AccountScreen`

Who the person is, the change of the password, and the signing out. The name and the password are changed in windows. The address and the frame around it are the application's: it is a page like any other, inside `AppShell` of the kit, which gives it its padding. In a frame of your own give the padding yourself.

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
	<SettingsSection title={t("keys")}>
		<SettingsRow title={key.name} description={key.since} action={<RevokeKey id={key.id} />} />
	</SettingsSection>
</AccountScreen>
```

- **`children`** are the sections of the other parts of the project, under those of the package. Put them together from `SettingsSection` and `SettingsRow` of the kit, as the package does with its own, so that all of them look alike: `node_modules/@verstat/ui/docs/components/settings-section.md`.
- **`passwordQuestion`** is a question of another part at the change of the password. `field` is drawn in the window under the passwords, and its state is yours; `options` go to the server, to `onPasswordChanged` of `createAuth`: `node_modules/@verstat/auth/docs/server.md`.
- **`onPasswordChanged`** is called when the password has been changed: read again what the change could have closed.

With a port that has no `updateProfile` there is no button at the name, and with none for `changePassword` no row of the password. The email can't be changed: a person signs in by it.

## Who has signed in, `UserTile`

The name with a menu, for the side panel of the shell and for the system menu of a phone: the account, and the signing out.

```tsx
<AppShell
	sidebarBottom={({ collapsed }) => (
		<UserTile collapsed={collapsed} onOpenAccount={() => navigate("/account")} />
	)}
	systemMenuContent={({ close }) => (
		<UserTile
			onOpenAccount={() => {
				close();
				navigate("/account");
			}}
		/>
	)}
	// …
/>
```

`onOpenAccount` leads to the account by the router of the project; on a phone it closes the system menu first. Without it the menu has the signing out alone. In the rail, `collapsed`, the circle with the initials is left, with the same menu.

For a menu with something more in it take `UserMenu` of the kit, `node_modules/@verstat/ui/docs/components/user-menu.md`, and `user` and `logout` of `useSession`: this tile is no more than that.

## The words

The dictionary is Ukrainian, English and Russian. To change a phrase, register a copy of it with your own words in the namespace, and keep every key:

```ts
{ ns: AUTH_NAMESPACE, resources: { ...authLocales, en: { ...authLocales.en, login: { ...authLocales.en.login, title: "Welcome" } } } }
```

## A screen of your own

When the look has to be another, take the session and write the screen: `node_modules/@verstat/auth/docs/session.md`. `StandaloneShell` of the kit is the page it stands on, `node_modules/@verstat/ui/docs/components/standalone-shell.md`. Keep what these do and a person counts on: no disabled button with an unnamed reason, the error at its field, the words of your own in place of the server's, and the reason when a session has ended.
