---
"@verstat/ui": minor
---

Enter in a field of `FormShell` saves the form, as in any form of a browser; a field that answers Enter itself calls `preventDefault()`.

**What changes.** Enter in a field of one line — `Input`, `NumberInput`, `PhoneInput` — inside a `FormShell` does what its `primaryAction` does. Before, it did nothing, unless the content was a `<form>`. It doesn't while the button is `disabled` or `loading`, in a `Textarea`, in a field that has called `preventDefault()`, inside a `<form>` of your own, or with `actions` in place of `primaryAction`. `NumberInput` now rounds and keeps its bounds on Enter too, as it does on leaving.

**Where to find it.** Every `<FormShell` with a `primaryAction`. Inside it, look for a handler of Enter, `onKeyDown` or `onKeyUp` with `"Enter"`, and for a `<form` with a hidden `<button type="submit">`.

**What to do.**

1. A handler that saves the form by Enter: take it away, or the form is saved twice.
2. A handler that does something else by Enter, such as adding a tag: call `event.preventDefault()` in it, on `onKeyDown`, or the form is saved too.
3. A `primaryAction` that sends something: give it `loading` while it is being sent, or a second Enter sends it twice.
4. A `<form>` with a hidden button, put there only for Enter, works as before; it can go, and its `onSubmit` with it.

**How to check.** In each of these forms fill in the last field and press Enter: it is saved once. Press Enter in a field that uses it for itself: the form stays open.
