---
type: component
description: Card, a container that groups related information, a compound component with Card.Header, Card.Content, Card.Footer and Card.Media, in the variants elevated, filled and outlined, interactive or not. Read before grouping information into a card.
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

// An interactive one, which can be clicked
<Card variant="filled" interactive onClick={handleClick}>
	<Card.Header
		title="Quarterly report"
		avatar={<FileText className="size-6" />}
		action={<IconButton label="More" icon={MoreHorizontal} size="sm" />}
	/>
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
| `interactive` | `boolean` | `false` | Hover and active effects, `cursor: pointer` |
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
| `height` | `number \| string` | `200` | The height |
| `position` | `"top" \| "inline"` | `"top"` | The position |

With `position="top"`, the media goes full-bleed to the edges of the card and compensates the card's current `padding` by itself, through a context: the image is flush with the edges at any `padding`.

`Card.Media` is for photos, and cuts them: the image takes the whole width of its place and the `height` given, keeps its proportions, and what doesn't fit is cut off evenly on both sides, as `object-fit: cover` does. A picture that has to be seen whole, such as a logo, a diagram or a scan of a document, goes into `Card.Content` as an `<img>` of your own.

`cardVariants` gives the classes of the variants and the paddings.

## Variants

- `elevated`: on `surface-container-low`, with a shadow.
- `filled`: on `surface-container-highest`.
- `outlined`: on `surface`, with a border.

## Accessibility

- With `interactive`, the card gets `role="button"` and `tabIndex=0`, and is activated by **Enter** or **Space**; the focus is highlighted (`focus-visible`).
- For a clickable card that is correct semantically, prefer wrapping a real element with `asChild` (`<a>` or `<button>`): then the element itself gives the role and the keyboard.
