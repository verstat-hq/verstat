---
"@verstat/ui": minor
---

A toast that tells what is done and undoes it, and a menu for a button, a right click and a row of a table.

**What changes.**

- **`ToastProvider` and `useToast`** are new. A handler shows a short message, with one action such as an undo: `toast({ text, action })`. It is dark, at the bottom left of the working area, across the screen on a phone, up to three at once; it stays 5 seconds, 10 with an action, and stands under the pointer. `timer`, for the application or for one toast, shows how much of its time is left by a line that shrinks. The toast of a work that goes on turns into its result by `update`.
- **`Menu` and `ContextMenu`** are new: what can be done with a record as one list of items, at a button and by a right click, with the keyboard of a menu; on a phone it is a sheet.
- **`Table`** takes `rowMenu`: the menu of a row by a right click and by `⋯`, which the table draws itself in a column at the right edge.
- **`⋯` of `FloatingToolbar` and `PreviewActionBar`, and the list of `LanguageToggle`** are this menu. The items of `⋯` have the role `menuitem`, in place of buttons; those of `LanguageToggle` keep theirs, `menuitemradio`. On a phone the three open as a sheet, and an item is called once the sheet has left. The menu of a preview is named by its record.
- **`PreviewAction`** takes `confirm: false`: what destroys and can be undone doesn't ask first.
- **`disabled` of an action of `FloatingToolbar` and of a `PreviewAction`** takes a string too, as an item of a menu does: why it can't be done now. It is read in a hint of the button, by a hover, from the keyboard and by a press, or under the name in `⋯`.
- **A role of a color,** `toast`, is the ground of a toast.
- **The kit's dictionary** has two more keys, `toast.region` and `records.actions`.

An application has to change something in three cases only: its tests open one of the menus above, it translates the kit into a language of its own, or it reads `confirm` or `disabled` of an action itself.

**Where to find it.**

1. Tests that open `⋯` of a toolbar or of a preview: search for `ByRole("button"` with the name of a hidden action. And tests that open `⋯` or the switch of the language in the layout of a phone.
2. A language that the application translates the kit into itself.
3. Code that reads `confirm` or `disabled` of a `PreviewAction`, or `disabled` of a `ToolbarAction`, such as a shell of its own.
4. Menus made by hand: `Popover` with rows of buttons in it, `useState` with an `onContextMenu`, a column `⋯` of a `Table`. Messages made by hand, or by a library: `sonner`, `react-hot-toast`, an `Alert` that hides by a timer.
5. Questions before what could be undone: `useConfirm` and `confirm:` before a removal that the server can take back.

**What to do.**

1. Look for `menuitem` in place of the button. In the layout of a phone, wait until the sheet has gone.
2. Add the two keys to that translation, the name of the place of the messages and of the actions of a row.
3. The type of `confirm` is `string | false`: treat `false` as "don't ask". That of `disabled` is `boolean | string`: a string means disabled, and says why.
4. Offer the user to replace them, and do it on their word: `node_modules/@verstat/ui/docs/components/menu.md`, `rowMenu` in `node_modules/@verstat/ui/docs/components/table.md`, `node_modules/@verstat/ui/docs/components/toast.md`. For toasts, put `<ToastProvider>` above the shell, inside `EnvironmentProvider`. A test that draws a component with `useToast` needs the provider too: without it, the hook throws.
5. Name these places to the user with what each would become: done at once, with an undo in a toast. It is their decision, and it needs a server that can give the record back.

**How to check.** The type check and the tests named above pass. In the browser, on a wide screen and in the emulation of a phone, `⋯` of a toolbar and of a preview opens, and its items work. With toasts: show one over an open window and press its action, the window stays.
