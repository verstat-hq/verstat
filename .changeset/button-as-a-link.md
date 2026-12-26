---
"@verstat/ui": patch
---

`Button` with `asChild` is drawn: it threw "Slot failed to slot onto its children" in 0.2.0.

**What changes.** `<Button asChild><a href="…">…</a></Button>` is the link itself with the look of the button, its `icon` and the spinner of `loading` inside it, as its document says. Before, it threw as soon as it was drawn, whatever the child was.

**Where to find it.** Search the application for `buttonVariants(` on an `<a>` or a `Link`, a way around the failure.

**What to do.** Nothing is required: such a link works as before. It may be written as `<Button asChild>`.

**How to check.** A page with `<Button asChild>` opens, and a press on it leads to the address of the link.
