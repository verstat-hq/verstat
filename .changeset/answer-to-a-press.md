---
"@verstat/ui": minor
---

Everything that is pressed answers at once, by one mechanism: a wave, a fill or a fill with a shrink, which a product chooses by `configurePress`; an element of its own gets it by `pressable()`; and a clickable `Card` can hold buttons.

**What changes.** On a phone, most of the kit didn't change under a finger, and what did change came later than a short touch lasts. Now every button, option, row, tab, day and clickable card answers with the finger down, and stays lit long enough to be seen.

- By default a wave of medium strength spreads from the place of the press. `configurePress({ effect, strength })` chooses `"wave"`, `"fill"` or `"squeeze"`, and `"soft"`, `"medium"` or `"strong"`, for the whole product.
- `pressable(kind)`, new, gives the same answer to an element of the product's own.
- The kit has no `active:` classes any more, in the classes of `buttonVariants`, `iconButtonVariants`, `cardVariants` and `ACCENT_VARIANTS` too. An element that is pressed has the attribute `data-press`, is `position: relative` unless a utility says otherwise, and, if it is a button, its text is not selected by quick touches.
- `Card` with `interactive` was a button around its content: a press on a button inside pressed the card too, and `Enter` on that button pressed only the card. Now a control on the card works by itself, and the card has a button of its own, named by its title. The card itself is a plain `div`: `role`, `tabIndex` and `aria-*` go to that button, and `ref.current.focus()` doesn't focus the card.

**Where to find it.** In an application with the kit:

1. Pressed elements of its own: search for `active:` in the class names, for `whileTap`, and for a ripple of its own; and look at each `<button`, and each element with `role="button"`, that isn't a component of the kit.
2. The classes of the kit on an element of its own: search for `buttonVariants`, `iconButtonVariants`, `cardVariants` and `ACCENT_VARIANTS`.
3. Clickable cards: search for `<Card` with `interactive`. Among them, those with a button, a link or a field inside, those with a `stopPropagation` in it, those whose `ref` is focused, and those with `asChild` that hold a button or a link.
4. Tests, end-to-end ones too: a clickable card found by `getByRole("button")` and then used as the card, as by its `className` or its content; a key sent to the card itself; a snapshot of the markup.

**What to do.**

1. Choose the answer with the user, if the default isn't wanted: show them the page `/kit/foundations/press` of the framework's site, and call `configurePress` once at the start, beside `configureBrand`.
2. Give each pressed element of its own `{...pressable(kind)}`, and remove its `active:` classes and its own ripple. The kinds: `node_modules/@verstat/ui/docs/press.md`. An `active:cursor-grabbing` of something that is dragged stays.
3. Remove `active:` classes that the application passes to a component of the kit, such as `<Button className="active:…">`.
4. In a clickable card, remove the `stopPropagation` that kept a press of an inner button from the card, unless something outside of the card needs it. A card with `asChild` that holds a button or a link becomes a card without `asChild`, with `onClick`.
5. A card whose `ref` was focused: focus the button in it, `ref.current?.querySelector("[data-press-cover]")`.
6. In the tests, take the card by its test id or its text, and the button of the card by its title: `getByRole("button", { name: "…" })`.

**How to check.** On a phone, or in the emulation of a phone in the browser: every element that is pressed lights up from the place of the touch, each once; a scroll over a list lights nothing. On each clickable card, press the card, then each button on it: only what was pressed answers and works. Go over the card by `Tab`: the card first, then its buttons, and `Enter` presses the one that has the focus. The tests of the application pass.
