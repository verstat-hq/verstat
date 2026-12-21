---
type: component
description: Badge, a value that reads as a state rather than as text — a status, a kind, a state of payment — with a label, an icon and the color class of a token, as the dictionary of an enumeration gives them. Read before showing the value of an enumeration.
---

# Badge

A value that reads as a **state** rather than as text: a status, a kind, a state of payment.

Its label, icon and color come from the dictionary of the enumeration's values (`EnumOption`); the badge itself knows nothing of domains.

## Examples

```tsx
import { Badge } from "@verstat/ui";

const { optionsByValue } = useOrderStatuses();
const status = optionsByValue.get(order.status);

{status && <Badge label={status.title} icon={status.icon} color={status.color} />}
```

`useOrderStatuses` here is a product's hook that gives the dictionary of the values of an enumeration, built with `buildEnumOptions`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `label` | `string` | — | A ready label in the user's language |
| `icon` | `LucideIcon` | — | An icon to the left of the label |
| `color` | `string` | `text-on-surface-variant` | **The class of a token**, not a hex value: `text-success`, `text-error`. The same format as `EnumOption.color` |
| `className` | `string` | — | Extra classes of the root |

The other props are the native attributes of the `<span>` (`React.HTMLAttributes<HTMLSpanElement>`), and `ref` leads to it. The badge's own `color` overrides the native legacy attribute: it doesn't reach the markup, because the component takes it apart.

## Decisions the code doesn't show

**The background is taken from the same color through transparency** (`bg-current/12`), not from a token of its own: otherwise every color would need a pair, kept in agreement.

**The color is a class, not a value.** The dictionary of an enumeration already gives it as the class of a token, and the badge uses it without translating it. A raw hex value is not passed here: the colors of the kit are semantic tokens.
