---
"@verstat/ui": patch
---

A window pads its content below as much as at the sides, with buttons and without, and a word longer than the line breaks in the title of a window and in a question of `useConfirm`.

**What changes.** The content of `Modal`, `BottomSheet` and `SideDrawer` stood right on the line above the buttons or the footer: the padding under it was there only without them. Now it is the content's own, always: 24 px in `Modal` and `SideDrawer`, 16 px in `BottomSheet`, the same as at the sides. It scrolls with the content, so it shows under a short one and at the end of a long one.

- The same holds for what is built on them: `DialogShell`, `FormShell`, `PreviewShell`, a question of `useConfirm` with a description, and the pickers in their sheet on a phone. `PreviewShell` and the pickers no longer add 8 px of their own, nor does the system menu of a phone, `SystemMenuSheet`, its 16 px: under its last block there is now the padding of the sheet alone.
- A window without buttons looks as before while its content is short; a long content now goes down to the edge of the window as it scrolls, where an empty strip stood. A sheet without buttons still keeps clear of the safe area of the phone. A question without a description looks as before.
- What sticks to the bottom of the content, such as `FloatingToolbar` or an element with `sticky bottom-0`, stands above that padding: in a window with buttons it is higher by 24 or 16 px than before, and the content shows under it.
- A long word in a title, such as a link in the name of a record, went past the edge of the window, and in the description of a question it made the text scroll sideways; now it breaks, and the ✕ keeps its size.

No property changes.

**Where to find it.** In an application with the kit:

1. A bottom padding that the application gives the content of a window. Look at the content of every `Modal`, `BottomSheet`, `DialogShell`, `FormShell`, `SideDrawer` and `PreviewShell`, first of all of those with `primaryAction`, `secondaryAction`, `actions`, `footer` or `passportHref`: a wrapper with `pb-*`, `py-*` or `p-*`, a margin under the last element, or an empty element as a spacer. The wrapper may be inside the component of the form. The same goes for what the application puts into the system menu of a phone, `systemMenuContent` of `AppShell`.
2. A style that breaks the words of a title: search the CSS and the class names for `overflow-wrap`, `word-break`, `break-words`, `break-all` and `wrap-anywhere` next to `dialog` or `h2`, such as `[role="dialog"] h2 { overflow-wrap: anywhere }`.
3. An element that sticks to the bottom of the content of a window with buttons: search for `FloatingToolbar` and `sticky` in it.

**What to do.**

1. Remove the bottom padding of the content of each window with buttons: `pb-*` goes, `py-*` becomes `pt-*`, a spacer goes. In a window without buttons it isn't new, but it is in excess there too: remove it, unless the extra space is wanted. Leave it where the same content is also shown outside a window and needs it there.
2. Remove the style that breaks the words of a title, if it serves only the windows of the kit.
3. Look at each element that sticks to the bottom. If it is to stand on the line above the buttons, put it among the buttons, in `actions`.
4. Where a window with buttons has nothing but a title, and the application gives it an empty element such as `<div />`, give it `null`: only a window with no content at all has no padding of it.

**How to check.** In the browser, at the width of a phone and of a desktop, open each window changed: under the last element of its content there is as much space as at its sides, also after scrolling a long content to its end. Open one whose title holds a name typed by a person, with a long link for the name: the title breaks inside the window, and the ✕ is whole.
