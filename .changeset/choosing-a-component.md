---
"@verstat/ui": patch
---

A document that says which component to take and how to put a screen together, and two rules of it for the agent of a project.

**What changes.** Only the documents; the components work as before. `node_modules/@verstat/ui/docs/choosing.md`, new, goes by the questions of whoever builds a screen: which window opens, which button, which control for a choice, tabs or segments, when a form shows its errors, what to say after an action, when to ask and when to give an undo. The digest of the package, which every session reads, has two rules of it, "Which component to take" and "What a person is told". The document of `Button` said that "Cancel" is `outlined`; it is `text`, as the windows of the kit have always drawn it.

**Where to find it.** For a look at the screens there are, search the application for:

1. `<Button` without `variant`, more than one in a page or a window.
2. `confirm(` before what the application can give back.
3. `disabled` on the save of a form, by a field that isn't filled in.
4. `<Alert variant="success"` after a save.
5. `<Modal` and `<BottomSheet` in the two branches of one condition on the layout.

**What to do.** Nothing is required, and don't rebuild the screens there are because of it: new ones go by the document. Tell the user what the search has found, and change it on their word.

**How to check.** The project's `AGENTS.md` imports `@node_modules/@verstat/ui/AGENTS.md`, and the digest has the two rules.
