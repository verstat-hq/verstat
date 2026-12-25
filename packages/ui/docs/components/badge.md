---
type: component
description: Badge, a value that reads as a state rather than as text — a status, a kind, a state of payment — with a label, an icon and one of five tones by its meaning, info, success, warning, error or neutral, as the dictionary of an enumeration gives them. Read before showing the value of an enumeration, or choosing the color of a status.
---

# Badge

A value that reads as a **state** rather than as text: a status, a kind, a state of payment.

Its label, icon and tone come from the dictionary of the enumeration's values (`EnumOption`); the badge itself knows nothing of domains.

## Examples

```tsx
import { Badge } from "@verstat/ui";

const { optionsByValue } = useOrderStatuses();
const status = optionsByValue.get(order.status);

{status && <Badge label={status.title} icon={status.icon} tone={status.tone} />}
```

`useOrderStatuses` here is a product's hook that gives the dictionary of the values of an enumeration, built with `buildEnumOptions`:

```tsx
buildEnumOptions<OrderStatus>([
	{ value: "new", title: t("status.new"), icon: Sparkle, tone: "info" },
	{ value: "waiting", title: t("status.waiting"), icon: Hourglass, tone: "warning" },
	{ value: "done", title: t("status.done"), icon: Check, tone: "success" },
	{ value: "cancelled", title: t("status.cancelled"), icon: Ban, tone: "neutral" },
]);
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | — | A ready label in the user's language |
| `icon` | `LucideIcon` | — | An icon to the left of the label |
| `tone` | `"info" \| "success" \| "warning" \| "error" \| "neutral"` | `"neutral"` | What the status means. The type is `Tone` |
| `color` | `string` | — | The class of a token, such as `text-chart-1`, for a value that isn't a status. A `tone` wins over it |
| `className` | `string` | — | Extra classes of the root |

The other props are the native attributes of the `<span>` (`React.HTMLAttributes<HTMLSpanElement>`), and `ref` leads to it. The badge's own `color` overrides the native legacy attribute: it doesn't reach the markup, because the component takes it apart.

## Which tone

| Tone | What it says | Such as |
|---|---|---|
| `info` | It is there, and nothing is wrong | New, assigned |
| `success` | It ended well | Done, paid |
| `warning` | Someone should look at it, in time | Due soon, not confirmed |
| `error` | It went wrong, or it is late | Overdue, declined |
| `neutral` | Nothing more happens to it, or it is not in force | Cancelled, a draft |

The product decides which status means what; the tones are the same as those of a message, `Alert`.

## Decisions the code doesn't show

**A tone is named by its meaning, not by a status.** "Done" of an order and "paid" of a bill are both `success`.

**A tone is a pair, a text on a ground of its own.** One color, half-transparent under itself, was read badly: a warning had a contrast of 3 to 1. The pairs have 4.5 or more, in both themes.

**The tones don't follow the color of the product.** With a brick-red product, "new" would look like a trouble.

**A color is a class, not a value**, and only for what isn't a status, such as the series of a chart. Its ground is the same color through transparency (`bg-current/12`), so its contrast is yours to check. A raw hex value is not passed here: the colors of the kit are semantic tokens.
