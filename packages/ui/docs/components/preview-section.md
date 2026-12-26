---
type: component
description: PreviewSection, a section of a preview — a title and the content — which is not drawn when it has no content; the block inside it is what gets reused, not the section. Read before laying out a preview of a record in sections.
---

# PreviewSection

A section of a preview: a title and the content.

## Examples

```tsx
import { PreviewSection } from "@verstat/ui";

<PreviewSection title="Contacts">
	<ContactList recordId={record.id} />
</PreviewSection>
```

`ContactList` here stands for any block of a product's own.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `title` | `string` | — | The title of the section; without it, only the content is drawn |
| `children` | `ReactNode` | — | The content of the section |
| `className` | `string` | — | Extra classes of the root |

The other props are the native attributes of the `<section>` (`React.HTMLAttributes<HTMLElement>`), and `ref` leads to it. The section's own `title` overrides the native one: a tooltip has nothing to do here.

## Behavior

- **What is reused is the block inside, not the section.** The title and its spacing belong to the preview, so the same list of child records goes into a section of a preview and into a tab of a form. Such a block doesn't know where it stands.
- **An empty section is not drawn**, its title included, as when every field inside it is hidden.

> ⚠️ The section tells it is empty by the **elements** inside its content, not by the text: a section holding a bare string without a wrapper counts as empty and is hidden. Put text into an element, such as `<p>` or `<span>`.
