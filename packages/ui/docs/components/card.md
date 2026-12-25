---
type: component
description: Card, a container that groups related information, a compound component with Card.Header, Card.Content, Card.Footer and Card.Media, in the variants elevated, filled and outlined, and clickable as a whole with interactive, while the buttons on it work by themselves. Read before grouping information into a card, or making a card clickable.
---

# Card

A container that groups related information. A compound component.

## Examples

```tsx
import { Button, Card, IconButton } from "@verstat/ui";
import { FileText, MoreHorizontal } from "@verstat/ui/icons";

// A basic card
<Card>
	<Card.Header title="Quarterly report" subtitle="Updated 2 hours ago" />
	<Card.Content>
		<p>Next review: 25 July, 14:00</p>
	</Card.Content>
	<Card.Footer>
		<Button variant="text">Details</Button>
		<Button variant="tonal">Open</Button>
	</Card.Footer>
</Card>

// A clickable one, with buttons of its own
<Card variant="filled" interactive onClick={openReport}>
	<Card.Header
		title="Quarterly report"
		avatar={<FileText className="size-6" />}
		action={<IconButton label="More" icon={MoreHorizontal} size="sm" onClick={openMenu} />}
	/>
	<Card.Footer>
		<Button variant="tonal" onClick={share}>Share</Button>
	</Card.Footer>
</Card>

// With media
<Card variant="outlined">
	<Card.Media src="/photo.jpg" alt="The cover of the report" height={200} />
	<Card.Header title="Quarterly report" />
</Card>
```

## Properties

### Card

| Property | Type | Default | Meaning |
|---|---|---|---|
| `variant` | `"elevated" \| "filled" \| "outlined"` | `"elevated"` | The visual variant |
| `padding` | `"none" \| "sm" \| "md" \| "lg"` | `"md"` | The inner padding |
| `interactive` | `boolean` | `false` | The whole card is pressed: "A clickable card", below |
| `asChild` | `boolean` | `false` | Render as the child element |

### Card.Header

| Property | Type | Default | Meaning |
|---|---|---|---|
| `title` | `string` | — | The title, in one line: a longer one ends in an ellipsis |
| `subtitle` | `string` | — | The subtitle, in one line too |
| `avatar` | `ReactNode` | — | An avatar or an icon on the left |
| `action` | `ReactNode` | — | An action on the right |

### Card.Content

Takes the standard `HTMLAttributes<HTMLDivElement>`.

### Card.Footer

| Property | Type | Default | Meaning |
|---|---|---|---|
| `align` | `"start" \| "center" \| "end" \| "between"` | `"end"` | The alignment |

### Card.Media

| Property | Type | Default | Meaning |
|---|---|---|---|
| `src` | `string` | — | The URL of the image |
| `alt` | `string` | `""` | The alt text |
| `height` | `number \| string` | `200` with `src` | The height. Without a picture, that of the content |
| `position` | `"top" \| "inline"` | `"top"` | The position |
| `children` | `ReactNode` | — | What lies over the picture; without `src`, the media itself |

With `position="top"`, the media goes full-bleed to the edges of the card and compensates the card's current `padding` by itself, through a context: the image is flush with the edges at any `padding`.

`Card.Media` is for photos, and cuts them: the image takes the whole width of its place and the `height` given, keeps its proportions, and what doesn't fit is cut off evenly on both sides, as `object-fit: cover` does. A picture that has to be seen whole, such as a logo, a diagram or a scan of a document, goes into `Card.Content` as an `<img>` of your own.

A mark over the photo, such as a badge in its corner, is a child with a place of its own: `<Card.Media src={photo}><div className="absolute top-3 left-3"><Badge label={t("new")} tone="info" /></div></Card.Media>`. Without `src`, a child is the media: a map, a video, a chart. It reaches the edges as a picture does, and is as high as it is, or as the `height` given.

`cardVariants` gives the classes of the variants and the paddings.

## Variants

- `elevated`: on `surface`, with the shadow of a panel.
- `filled`: on `surface-container-highest`.
- `outlined`: on `surface`, with a border.

In a window — `Modal`, `SideDrawer`, `BottomSheet`, and so `PreviewShell` and `FormShell` — an `elevated` card turns the window into its ground: a window is white, and white panels wouldn't be seen on it. An `outlined` one leaves the window as it is.

## A clickable card

With `interactive`, a press anywhere on the card calls its `onClick`, and the card answers it (`node_modules/@verstat/ui/docs/press.md`). The controls on it — buttons, links, fields — work by themselves: a press on one of them is not a press on the card, with no `stopPropagation`, and neither is a press in a menu that one of them has opened.

- **The card is not a button around its content.** It holds a button of its own, which lies over it without a look and lets the pointer through: the keyboard and a screen reader get it, first in the card, and the controls after it. `Enter` and `Space` press the card, and the ring of the focus goes around the whole of it, inside its edges and over its content: a list or an area that scrolls, which cuts what goes past the card, doesn't cut the ring.
- **Its text can be selected with a mouse,** and selecting it doesn't press the card. On a phone, a finger that is held on the card selects nothing; give `select-text` to what has to be copied there.
- **Its name** is the title of `Card.Header`, or the text of the whole card without one. With no title, give `aria-label`.
- **`aria-*`, `role` and `tabIndex` go to that button:** `role="link"` where the press leads to a page, `aria-haspopup="dialog"` where it opens a window. The other attributes and `ref` are the card's: `ref.current.focus()` doesn't focus it.
- **A card that is one link, with nothing else to press on it,** is better a real link: `<Card interactive asChild><a href={url}>…</a></Card>`. It opens in a new tab and shows its address, which a button can't. Don't put a button or a link into such a card: a link can't hold them.
