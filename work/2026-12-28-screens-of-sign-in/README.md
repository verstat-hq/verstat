---
type: task
description: The screens of sign-in and of the account, brought to the look of the kit — what the maintainer asked for and approved, where each part of the screens goes by the boundaries of the packages, with what the kit got, the review of the boundaries of all packages of 2026-12-28 and what it found, and the order of the work. Read before changing the screens of @verstat/auth, adding to the kit what they need, or mending a boundary that the review names.
branch: main
snapshot: main@6ded446 2026-12-28
related: [docs/decisions/0080-screens-of-sign-in.md, docs/decisions/0079-sign-in.md, docs/package-boundaries.md, docs/kit/making-a-component.md]
---

# The screens of sign-in

## Statement

The maintainer asked, once `@verstat/auth` had moved into the framework, to bring to the design system all that belongs to it there: signing in, registering, the profile and the change of a password. The logic of sign-in, its server and its publication aren't a part of this work.

What they approved on 2026-12-28, and in which words, is in [0080](../../docs/decisions/0080-screens-of-sign-in.md). They then asked to look through the boundaries of all packages.

## Where it stands

The sketch is approved, and so is the list of what goes into the kit. The parts of the kit are done, with findings 3 and 4 of the review, and so are the screens of `@verstat/auth` on top of them. They were looked at in a browser and in the simulator of an iPhone, by the list below; a real phone hasn't seen them.

## Where each part goes

By the four questions of [the boundaries](../../docs/package-boundaries.md). In the kit they are, in the order of the table: `StartScreen`, `Avatar`, `UserMenu`, `StandaloneShell`, `SettingsSection` with `SettingsRow`, `useFocusFirstError`, and `FormShell`.

| Part | Package | Why |
|---|---|---|
| The screen of an application that opens | `@verstat/ui` | It takes nothing but the brand |
| The initials of a person, or a picture | `@verstat/ui` | The demo draws its own already, and so does the tile of the user |
| The button with the name and a menu | `@verstat/ui` | It takes a name, a line and items; a front end with a session of its own takes it as well |
| The page outside the shell: the logo, the switches, a place in the middle, the bottom | `@verstat/ui` | An invitation, a page that isn't found and a server that doesn't answer need the same one |
| A section of settings and its row: a title, a line, a button | `@verstat/ui` | It replaces `AccountCardHeader`, and the other parts of a project put their sections on the same page |
| The focus on the first field with an error | `@verstat/ui` | Written three times: in `@verstat/auth`, in the demo, and as a recipe in `choosing.md` |
| Enter in a field of `FormShell` saves the form | `@verstat/ui` | Now each form has to hide a button of its own for it |
| The form of signing in, with its checks, words and refusals | `@verstat/auth` | It speaks to the session |
| The account, with the windows of the name and of the password | `@verstat/auth` | The same |
| Which screen is shown: the start, the sign-in, no answer, the application | `@verstat/auth` | It knows the state of the session |

## The review of the boundaries

Looked through on 2026-12-28, at `6ded446`: what each package gives out, what it imports and depends on, the words of another package's area in its code and documents, and names that two packages give out. The test of the levels passes: no package takes one it may not. What a test can't see:

### Not in its place

1. **`@verstat/auth` holds basic components:** `AccountCardHeader`, the frame of the page of a guest, the line of the start, the circle of a person, and `useFocusFirstError`. Its card forbids them. Mended by this task: they are in the kit now, and the files of the package's own are deleted.
2. **`@verstat/auth` says what a person may do, once:** `isPlatformAdmin` and `requirePlatformAdmin`. Its card says "never … anything a person may do", while [0079](../../docs/decisions/0079-sign-in.md) keeps the flag on purpose. The code follows the decision, and the card is silent on the exception. Proposed: name it in the card, and look at it again when tenancy moves.
3. **The kit and the values speak of a tenant as if every project had one:** 33 lines of comments in `packages/ui/src`, 5 in `packages/values/src`, and the documents of the pickers, the shell and the formatters, such as "the currency of the active tenant". The code needs none, and comments reach a project in the `.d.ts`. Proposed: "the zone the dates belong to", with a tenant as one of the examples.
4. **The kit shows a person its own term:** the link of `PreviewShell` to the page of a record says "Passport". For a client or an employee it reads as their document. Proposed: "Open the page" in the dictionary; the property `passportHref` stays.

### In its place, and worth knowing

5. **`AlreadyLinked`, `DependencyMissing` and `MaxPeriodExceeded` of `@verstat/contract`** are given by no package of the framework: its document offers them to a server of a project. They stay until somebody finds them in the way.
6. **`FilterConfig` is the name of two types,** of `@verstat/contract` and of `@verstat/server`. The first names the fields of a model by which a list is filtered, the second the columns of a table for the same.

`@verstat/i18n`, `@verstat/api-client` and `@verstat/method` hold nothing that isn't theirs.

## The order of the work

1. Done. The kit: the parts of the table above, each with its document, tests, a stand on the site and a place in the demo. Not seen on a real phone: [the checklist](../../docs/kit/manual-tests/standalone-shell.md).
2. Done. `@verstat/auth`: the screens on top of them, with their document, words and tests, and its page on the site.
3. Done. A check on a phone and on a computer, in both themes and three languages, and with a full logo as well as with a mark: in a browser at 320, 375, 768 and 1280 px, and in Safari of the simulator of an iPhone, with its keyboard. The keyboard showed two defects, both mended: the reason of a refusal stood under it, on the sign-in page after an ended session and in the window of the password.
4. Done. Findings 3 and 4, in the kit. Findings 2, 5 and 6 belong to the packages of the server side, which are led elsewhere.

<a id="before-deletion"></a>

## Before deleting this directory

- [x] The look, what can be set and whose it is: [0080](../../docs/decisions/0080-screens-of-sign-in.md).
- [x] What went into the kit beyond the first three parts, with the reason: into 0080, and into the card of the kit in `docs/package-boundaries.md`.
- [ ] The exception for the administrator of the platform: into the card of `@verstat/auth`, or a decision that there is none.
- [ ] Findings nobody has mended: to whoever leads those packages.
