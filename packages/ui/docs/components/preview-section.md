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

## Decisions the code doesn't show

**The content is reused, not the section.** The title belongs to the shell of the preview — its spacing and typography. What is taken out is the block inside: one and the same list of child records goes both into a section of a preview and into a tab of an editing form, where the panel of the tab gives the frame. Such a block has one rule: **it doesn't know where it stands**.

**An empty section is not drawn**, its title included. The fields decide themselves whether to show, such as an empty value that is hidden, and a section may be left without a single one; a title over emptiness is the same case that `FormSection` already handles.

> ⚠️ The section tells it is empty by the **elements** inside its content, not by the text: a section holding a bare string without a wrapper counts as empty and is hidden. Put text into an element, such as `<p>` or `<span>`.
