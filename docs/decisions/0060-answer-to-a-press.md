---
type: decision
description: Everything that is pressed in the kit, @verstat/ui, answers a press by one mechanism — a wave from the finger, an even fill, or the fill with a slight shrink, which a product chooses by configurePress with one of three strengths, a wave of medium strength by default — where each component only names what it is, by pressable(), and draws no pressed state of its own; the innermost pressed element answers alone, so a clickable card carries buttons of its own, and is itself a card with a button over it rather than a button around buttons. Read before changing how anything in the kit answers a press, giving a component a pressed state of its own, or changing Card with interactive.
status: accepted
date: 2026-12-24
related: [docs/research/press-feedback.md, docs/research/kit-audit.md, docs/decisions/0045-design-system.md, docs/decisions/0048-input-and-gestures.md, docs/kit/making-a-component.md, packages/ui/docs/press.md, packages/ui/docs/components/card.md, work/2026-12-24-refresh-of-the-kit/README.md]
---

# 0060. One mechanism answers every press, and a product chooses its look: a wave, a fill or a fill with a shrink

## Context

On 2026-12-24 the maintainer said that the kit doesn't answer a press, and named the ripple of Vuetify as what they like: at every press it is clear what was pressed, at once.

The measurements agreed ([the research](../research/press-feedback.md#measurements-of-the-kit)). In the layout of a phone, 55 of 95 elements didn't change at all under a finger, and the main button changed only its shadow. Where there was a change, a transition of 200 ms brought it, longer than a short touch lasts. There was no place to mend it once: 63 `<button>` in 32 files each drew their own states ([the audit](../research/kit-audit.md)).

The maintainer then tried three answers on a page made for it, by hand, and asked for a card among the elements: with a picture, a text and buttons of its own, while the whole card is clickable too.

## Options

### The look of the answer

- **A wave from the finger,** as in Vuetify and Material Design. It shows where the finger fell. It moves the most, and on a large surface it is the most noticeable.
- **An even fill.** The element changes its tone whole and at once, and fades. It is the calmest, and tells nothing of the place.
- **The fill with a slight shrink** of buttons and cards. The strongest on a button; a row of a list that shrank would pull away from its neighbors, so rows only fill.
- **One of them for every product, or a choice of the product.** The mechanism beneath is the same for all three, so the choice costs a setting. A mix within one product is worse than any of them: the same press has to feel the same.

### Where it is made

- **`active:` in the classes of each component.** No code, but it can't give a wave; a short touch is lost, since the state goes with the finger; and a row lights up under a finger that scrolls. It is also how the kit came to 63 different buttons.
- **A component or a hook around each element,** as `v-ripple` and `ButtonBase` of MUI are. Each row of a table then carries handlers and an effect of its own.
- **One set of listeners on the document, and an attribute on the element.** An element names what it is and carries no code; the listeners decide when to answer and draw the answer. A project gives it to its own elements by the same call.

### A clickable card with buttons on it

- **The card is the button,** `role="button"` on its root, as it was. A click on a button inside then also clicks the card, and Enter on that button clicked only the card. A screen reader treats what is inside a button as its text, so the inner buttons aren't reached at all.
- **The title is the button,** stretched over the card by a pseudo-element, as on the page of the trial. It needs a title that the kit draws, and a card may have none; and the stretched layer takes the pointer from what a product puts into the card.
- **A button of its own over the card,** without a look and transparent to the pointer. The keyboard and a screen reader get it, and the pointer presses the card itself, wherever it isn't on a control inside.

## Decision

The maintainer, on 2026-12-24: all three, a wave by default, of medium strength by default.

1. **A product chooses once,** at its start: `configurePress({ effect, strength })`. The effect is `"wave"`, `"fill"` or `"squeeze"`, the strength `"soft"`, `"medium"` or `"strong"`: 10, 17 and 25 % of the element's own color of text. Without the call, a wave of medium strength.
2. **An element says what it is, and draws no pressed state of its own.** `pressable(kind)` gives the attribute, and the kinds differ in when they answer and whether they shrink: `"button"`, `"cell"`, `"item"` and `"card"` ([the kinds](../../packages/ui/docs/press.md#the-kinds)). A component of the kit has no `active:` class.
3. **The answer starts with the finger down and doesn't depend on how short the touch is:** it stays at least 200 ms for a fill and 320 ms for a wave, then fades. An `item` and a `card`, which stand in what scrolls, wait 80 ms under a finger, so that a scroll lights nothing; a touch shorter than that is answered when the finger leaves.
4. **The innermost element that is pressed answers alone.** A button on a card or in a row answers for itself, and the card or the row doesn't, whether the button is the kit's or the product's.
5. **A press from the keyboard is answered too,** from the middle of the element. With the setting of reduced motion, nothing spreads and nothing shrinks: every effect is the fill.
6. **`Card` with `interactive` holds a button of its own over it,** named by the title of the card, or by its content where it has no title; the attributes of access that the product gives go to that button. A click that comes from a control inside, or from a panel that a control inside has opened, is not a click on the card.
7. **Fields don't answer:** `Input`, `Textarea`, `Select` and the other fields that open a panel answer by their focus and by the panel, as in Vuetify; the small buttons inside them do.

Not chosen: one look for every product; `active:` in each component; a hook or a wrapper for each element; the card as a button around buttons, and its title as the button.

## Consequences

- What is pressed is seen at once on a phone, and every press in a product feels the same.
- A new component of the kit, and an element of a product that is pressed, gets the answer by one call. One that forgets it doesn't answer, and no test of the kit can tell it in a product: the digest of the kit asks for it.
- The answer is a layer that the listeners put into the pressed element as its first child for less than a second, outside of React. It takes no place, but a selector such as `:first-child` counts it.
- In a row of a table the layer goes into a cell. In the row itself, where it stood at first, a browser puts a cell around it, though it is out of the flow: the columns moved at every press, and in Safari of iOS 26.5 and 27.0 some stayed moved after it. Safari before 27 also doesn't let a row hold what is positioned in it, so there the place of the layer is counted from the cell.
- A button stretched over a card by a pseudo-element, a common way around the card that was a button, can't take `pressable()`: `position: relative` takes the stretched area away. The card itself is what a product uses instead.
- The ring of the focus of an interactive `Card` is a layer inside its edges, since a row of `VirtualList` cut a ring around it down to its corners.
- An element that is pressed gets `position: relative`, in the base layer, so that a utility of position wins over it.
- The classes of `buttonVariants`, `iconButtonVariants`, `cardVariants` and `ACCENT_VARIANTS` have no pressed state any more: whoever puts them on an element of their own adds `pressable()`.
- `ref` of an interactive `Card` is the card, and not what takes the focus.
- It was tried on a simulator of an iPhone and in Chrome, not yet on a phone in a hand.
