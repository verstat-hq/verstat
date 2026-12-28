---
type: decision
description: How the screens of sign-in and of the account look, and whose their parts are — a card with the logo above it on a computer and no card on a phone, the language and the theme before signing in, the password selected after a mistake and the email kept when a session ends, the account as rows with windows for the name and the password, a menu at the name of whoever has signed in; every part that a product may not have can be set or left out; the opening of an application, the page outside the shell, the initials, the look of the menu, the rows of settings and Enter that saves a window belong to the kit, and the session to @verstat/auth. Read before changing LoginScreen, AccountScreen, RequireSession or UserTile, the kit's StartScreen, StandaloneShell, UserMenu, Avatar or SettingsSection, or what an application shows before anybody has signed in.
status: accepted
date: 2026-12-28
related: [docs/decisions/0079-sign-in.md, docs/decisions/0043-package-boundaries.md, docs/decisions/0072-look-of-the-kit.md, docs/package-boundaries.md, work/2026-12-28-screens-of-sign-in/README.md]
---

# 0080. The screens of sign-in: a quiet card, an account of rows, and what of them is the kit's

## Context

The screens of `@verstat/auth` came with the package ([0079](0079-sign-in.md)), and were made before the look of the kit ([0072](0072-look-of-the-kit.md)). They work, and stand apart from it: nothing says whose application it is, the language can't be changed before signing in, on a phone the form is a card in the middle of an empty screen, the page of the account has the paddings of the shell and its own on top of them, and the fields of a password are always open on it.

On 2026-12-28 the maintainer was shown a sketch: each screen as it is beside the proposal, both at work, on a phone and on a computer, with ten numbered changes. They approved all ten, with these words of their own:

- Everything has to be settable: a product doesn't always have somebody to write to about a forgotten password, and its logo may be a full one, or the simple one that products use now.
- On a computer the card, and not two halves. Two halves may come later, with a picture that the product gives: one flat color looks poor.
- The opening of an application isn't a part of sign-in, and goes into the kit.
- The element of whoever has signed in, in the side panel and in the menu of a phone, stays as it was shown.

They also asked for the boundaries of all packages to be looked through, so that none takes on what isn't its own. What was found is in the task, [the screens of sign-in](../../work/2026-12-28-screens-of-sign-in/README.md).

## Options

**Signing in on a computer:** a card in the middle, or two halves, one of them the product's. The halves need something to fill them with, and most products have nothing: the card asks for nothing.

**The name and the password:** as fields on the page, or in a window. They are changed seldom, and open fields make a page of them; a window is also how every other form of the kit is filled in.

**Who has signed in:** a link to the account with an icon of leaving beside it, or one button with a menu. An icon alone has no word, is easily pressed past the link, and has no place in the collapsed panel, where there was no way out at all.

**Where the shared parts live:** in `@verstat/auth`, where they were drawn first, or in the kit. A project without sign-in has a start, a person's initials and settings too, and [the boundaries](../package-boundaries.md) leave no basic component in `@verstat/auth`.

## Decision

### The look

1. **Before signing in there are the logo, the language and the theme.** The logo is the one the product gave to `configureBrand`, a full one or a mark.
2. **On a phone there is no card:** the form begins at the top and takes the whole width, clear of the safe areas.
3. **On a computer it is a card** in the middle, with the logo above it.
4. **No asterisk** on the fields of signing in and registering, since both are needed. On a computer the first empty field takes the focus; on a phone it doesn't, or the keyboard would cover the page at once.
5. **A wrong password is selected,** so that the next one is typed over it. When a session has ended by itself, the email is filled in, and only the password is left. After a signing out it isn't: the next person may be another one. That the session has ended is said until the first try: above the keyboard of a phone there is no room for it and for the answer.
6. **A forgotten password** has a line of the product's own words. Without the words there is no line.
7. **While the application opens** there is the logo, and after a moment a line under it. A server that doesn't answer is told of under the logo too, with the language and the theme.
8. **The account shows the person first:** the initials, the name, the email; under them rows with a button each. It has no padding of its own, as the shell gives it.
9. **The name and the password are changed in a window,** `FormShell`. The question of another part of the project stands in the same window.
10. **The name of whoever has signed in opens a menu,** with the account and the signing out, in the collapsed panel too. The account has the signing out as well.

### What can be set

A part that a product may not have is left out when it isn't given, and leaves no empty place: the line about a forgotten password, the line under the title, the bottom of the page, the registration, by the port, and the change of the name and of the password, by the port too. The language has no switch where there is one language. The switch of the theme can be left out.

### Whose it is

- **The kit's,** since they take values and give events, and know of no session:
  - `StartScreen`, the screen of an application that opens;
  - `Avatar`, the initials of a person or a photo;
  - `UserMenu`, the look of the button with a menu;
  - `StandaloneShell`, the page outside the shell, with the logo, the switches and a line at the bottom: an invitation, a page that isn't found and a server that doesn't answer need the same one;
  - `SettingsSection` and `SettingsRow`, the rows of the account: the other parts of a project put their sections on the same page;
  - `useFocusFirstError`, which was written in `@verstat/auth`, in the demo and as a recipe in a document;
  - Enter in a field of `FormShell`, which presses `primaryAction`: each form had to hide a button of its own for it. A form that is saved by a handler of its own is saved twice now, so the change is breaking; a setting to turn it off was left out, as `preventDefault()` in the field does it where it is needed.
- **Of `@verstat/auth`:** who has signed in, what is asked of the server and what its refusals mean, the checks and the words of sign-in, and which of the screens is shown.

### Put off

Two halves on a computer, with a picture that the product gives.

## Consequences

- The kit gets components that any application needs, whether it takes `@verstat/auth` or not.
- `AccountCardHeader`, a basic component in `@verstat/auth`, has no place in the new account.
- Until 0.5.0 `@verstat/auth` wasn't published, so its properties changed with no upgrade note. The kit is published, and what it gets is described in a changeset as always.
- `SessionProvider` remembers whose session has ended, `expiredEmail`, while the page is open. It isn't written into the browser: on a shared computer the email of one person would be shown to another.
- `UserTile` takes `onOpenAccount` in place of a link: an item of a menu does something, and isn't a link. So the account can't be opened from it in a new tab.
- A window of the password is a `<form>` of its own, and doesn't take Enter from `FormShell`: a manager of passwords looks for a form.
