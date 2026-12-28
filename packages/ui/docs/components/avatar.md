---
type: component
description: Avatar — a person or a company in a circle, a photo, the initials of the name or an icon, in three sizes, with the initials in place until the photo is loaded and when it can't be. Read before you show who somebody is by a circle, in a row, a card or the head of a page.
---

# Avatar

A person or a company in a circle: a photo, or the initials of the name, or an icon.

## Examples

```tsx
import { Avatar } from "@verstat/ui";
import { Building2 } from "@verstat/ui/icons";

<Avatar name="Olena Kravets" />
<Avatar name={client.name} image={client.photoUrl} size="sm" />
<Avatar name={company.name} icon={Building2} />

// At the left of a card
<Card.Header title={client.name} avatar={<Avatar name={client.name} />} />
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `name` | `string` | required | Whose it is, a name or an email: the initials are taken from it |
| `image` | `string \| null` | — | The address of a photo |
| `icon` | `LucideIcon` | — | An icon in place of the initials, for what has none, such as a company |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | `sm` is 32 px, for a row; `md` 40, for a card; `lg` 56, for the head of a page |

The rest goes to the `<span>`: `className`, `aria-label`, `data-*`.

## Behavior

- **The initials** are the first letters of the first two words of the name, in capitals; an email or a single word gives one. Quotes, digits and signs aren't letters: `«Sokil» Ltd` gives `SL`, and `Warehouse No 5` gives `WN`. A name with no letters at all shows the icon of a person.
- **A photo** covers the circle, cut to a square from its middle. Until it is loaded the initials are seen, and they stay if it can't be, so there is never an empty circle or a broken picture.
- **One color for everybody.** The kit doesn't color people by their names: a color in a list means a state.

## What a screen reader says

Nothing, by default: the name nearly always stands beside the circle, and would be read twice. Where the circle stands alone, give it a name: `<Avatar name={name} aria-label={name} />`. A button that holds only an avatar takes the `aria-label` itself.
