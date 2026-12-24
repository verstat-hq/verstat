---
type: layer
description: The answer to a press in the kit — one mechanism for everything that is pressed, by a finger, a mouse or the keyboard; its look, a wave, a fill or a fill with a slight shrink, and its strength, which a product chooses once by configurePress; and pressable(kind), by which an element of the product's own answers as the kit does, with the four kinds and when each fits; and which text can be selected. Read before you make an element of your own that is pressed, a clickable row or card above all, give anything a pressed state by the variant active of Tailwind, or choose how a product answers a press.
---

# The answer to a press

Everything that is pressed in the kit answers at once, so that a person sees what they pressed: a button, a day of a calendar, a row of a table, an option of a menu, a clickable card. One mechanism does it for all of them, and a product chooses its look once.

## The look, for the whole product

```tsx
import { configurePress } from "@verstat/ui";

// Once, where the front end starts, beside configureBrand.
configurePress({ effect: "squeeze", strength: "medium" });
```

A product that is content with the default, a wave of medium strength, doesn't call it.

| Option | Value | What it does |
|---|---|---|
| `effect` | `"wave"`, the default | A wave spreads from the place of the press to the edges |
| | `"fill"` | The element is filled evenly at once |
| | `"squeeze"` | The fill, and a button or a card shrinks slightly too |
| `strength` | `"soft"` | The layer is 10 % of the element's own color of text |
| | `"medium"`, the default | 17 % |
| | `"strong"` | 25 % |

What the call leaves out is the default. A second call replaces the first, and the next press goes by it. The layer takes the color of the text of the element, `currentColor`, so it fits every variant, both themes and the palette of the product.

## An element of your own

The components of the kit answer by themselves. An element of your own that is pressed gets the same answer by `pressable(kind)`, which gives the attribute that marks it:

```tsx
import { pressable } from "@verstat/ui";

<button
	type="button"
	className="flex w-full items-center gap-3 px-4 py-3 text-left"
	onClick={open}
	{...pressable("item")}
>
	{record.title}
</button>
```

- **No `active:` class beside it:** a pressed state of the element's own doubles the answer, and is lost on a short touch.
- **On the element that is pressed itself,** the one with `onClick`, and with the radius of its own: the answer keeps to its corners.
- **An element without a role is still not a button.** `pressable` gives the look only: the role, the focus and the keyboard are the element's own, as before.
- **A row of a `<table>` too:** `<tr onClick={open} {...pressable("item")}>`. The whole row answers, its pinned cells included, and the columns stay where they are.
- **Not a button stretched over its card** by a pseudo-element, as by `after:absolute after:inset-0`. With `pressable()` the button is `position: relative`, so what is stretched shrinks to the button itself, and the rest of the card is no longer pressed. Such a card is `<Card interactive onClick>`, without the stretched button: `node_modules/@verstat/ui/docs/components/card.md`.
- The classes of `buttonVariants`, `iconButtonVariants` and `cardVariants`, put on an element of your own, bring no answer: add `pressable()`. `Button` and `Card` with `asChild` bring it to the child.

### The kinds

The kind says when the element answers a finger, and whether it shrinks with `"squeeze"`.

| Kind | What it is for | Under a finger | With `"squeeze"` |
|---|---|---|---|
| `"button"` | An element that stands by itself: a button, a switch in a header | At once | Shrinks |
| `"cell"` | One of several side by side, in what doesn't scroll: a day, a module of the bottom navigation | At once | Doesn't shrink away from its neighbors |
| `"item"` | One of those in what scrolls: a row, an option of a list or a menu, a tab, a chip of a filter | Waits 80 ms, so that a scroll lights nothing; a shorter touch is answered when the finger leaves | Doesn't shrink |
| `"card"` | A clickable card | Waits, as an item does | Shrinks a little |

A mouse and the keyboard are answered at once in every kind.

### Settings in CSS

- `--press-inset` moves the edge of the answer, as `inset` does: `[--press-inset:-0.25rem_-0.5rem]` takes it 4 px above and below, and 8 px to the sides of an element that is no wider than its text. A row of a table keeps to its own edges.
- An element with `pressable()` is `position: relative`, in the base layer of Tailwind: a utility such as `absolute` or `sticky` wins over it.

## What answers

- **The innermost element alone.** A button on a clickable card or in a clickable row answers for itself, and the card or the row doesn't, also when the button has no answer of its own. The same holds for a link, a field and a label. Only the look goes by this: whether the click reaches the row too is the business of its `onClick`. `Card` with `interactive` takes care of the click itself, `node_modules/@verstat/ui/docs/components/card.md`.
- **A press, not a scroll or a drag.** The answer goes when the finger starts to scroll, when the pointer leaves the element, and when a mouse drags across a row or a card, as in selecting text.
- **`Enter` and `Space`,** from the middle of the element; a checkbox and a radio, `Space` only.
- **Nothing that is disabled:** by `disabled`, or by `aria-disabled="true"`.
- **Not the fields.** `Input`, `Textarea`, `Select` and the others show a press by their focus, or by the panel they open; the small buttons inside them answer.

With reduced motion in the settings of the system, nothing spreads and nothing shrinks: every effect is the fill.

## The text of what is pressed

Text that names a control can't be selected, and data can:

- **Never:** the text of a button, a link with `pressable()`, an option, a tab, a chip, a day, the label of a checkbox, a radio or a switch, and any element of the kinds `"button"` and `"cell"`. Two quick clicks on a button would otherwise mark its words, and a drag across a screen would pick them up with the data. The kit does the same for its captions: the label of a field, the value in `Select`, `ColorPicker` and the pickers, the heads of the columns and the captions of the foldable groups of `Table`, the heads of the panels of the pickers.
- **By a mouse only:** the text of a clickable row and of a clickable card, `"item"` and `"card"` on an element such as a `div`: it is data, which a person copies. Selecting it is not a press on `Card` and on a row of `Table`. A finger that is held on them selects nothing.
- **Always:** the rest — text, the values of `PreviewSection`, titles, hints and errors.

In an element of your own, the utility `select-text` lets one part of it be selected, such as a number a person copies from a card on a phone, and `select-none` forbids it for a caption of yours.

## How it works

One set of listeners on the document, put there by the first element that calls `pressable()`, finds the element by its attribute `data-press`, and puts a layer into it, `<span aria-hidden data-press-layer>`, as its first child, for about half a second. A row of a table takes only cells, so there the layer goes into one of its cells, and covers the row from it. React doesn't know of the layer. What follows from it:

- The answer needs nothing in the code of the element, and works in a list of any length, since a row carries no handler.
- The element may hold any content. What is positioned in it, such as a badge, stays above the layer; the rest is under it.
- A selector that counts children, such as `:first-child`, sees the layer while it is there. `space-y-*` and `divide-*` of Tailwind don't.
- An `<input>` and an `<img>` can't hold a layer: give the attribute to the label or the button around them.
- In a row of a table whose every cell cuts what goes past its edges, as `truncate` does, only the pressed cell answers in Safari before 27, and in any browser when every cell is positioned too, as by `relative`. To have the whole row answer, cut the text in an element inside the cell.
- In a test with a DOM, the layer comes and goes by timers, and changes neither the text nor the accessible name of the element.
