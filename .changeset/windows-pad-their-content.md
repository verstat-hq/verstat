---
"@verstat/ui": patch
---

A window with buttons pads the end of its content, and a word longer than the line breaks in the title of a window and in a question of `useConfirm`.

**What changes.** The content of `Modal`, `BottomSheet` and `SideDrawer` stood right on the line above the buttons or the footer: the padding under it was there only without them. Now these windows leave 16 px there themselves, inside the scroll, so the space shows under a short content and at the end of a long one. The same holds for what is built on them: `DialogShell`, `FormShell`, `PreviewShell` with `passportHref`, a question of `useConfirm` with a description, and the pickers in their sheet on a phone, which had 8 px. A window without buttons looks as before, and so does a question without a description. A long word in the title, such as a link in the name of a record, went past the edge of the window, and in the description of a question it made the text scroll sideways; now it breaks, and the ✕ keeps its size. No property changes.

**Where to find it.** In an application with the kit, two workarounds that are now in excess:

1. A bottom padding that the application gives the content of a window with buttons. Look at the content of every `Modal`, `BottomSheet`, `DialogShell` and `FormShell` with `primaryAction`, `secondaryAction` or `actions`, of every `SideDrawer` with `footer`, and of every `PreviewShell` with `passportHref`: a wrapper with `pb-*`, `py-*` or `p-*`, a margin under the last element, or an empty element as a spacer. The wrapper may be inside the component of the form.
2. A style that breaks the words of a title: search the CSS and the class names for `overflow-wrap`, `word-break`, `break-words`, `break-all` and `wrap-anywhere` next to `dialog` or `h2`, such as `[role="dialog"] h2 { overflow-wrap: anywhere }`.

**What to do.**

1. Remove the bottom padding of each such content: `pb-*` goes, `py-*` becomes `pt-*`, a spacer goes. Leave it where the same content is also shown in a window without buttons or outside a window and needs it there.
2. Remove the style that breaks the words of a title, if it serves only the windows of the kit.
3. Where a window with buttons has nothing but a title, and the application gives it an empty element such as `<div />`, give it `null`: only a window with no content at all gets no padding.

**How to check.** In the browser, at the width of a phone and of a desktop, open each window changed: the last element of its content stands 16 px above the line over the buttons, also after scrolling a long content to its end. Open one whose title holds a name typed by a person, with a long link for the name: the title breaks inside the window, and the ✕ is whole.
