---
type: component
description: Alert, a block with an important message or a warning for the user — a title, a text and an icon — in four tones by meaning, info, success, warning and error, in the color of the product, and plain. Read before showing such a message on a screen or in a form.
---

# Alert

A block with an important message or a warning for the user.

## Examples

```tsx
import { Alert, AlertDescription, AlertTitle } from "@verstat/ui";
import { TriangleAlert } from "@verstat/ui/icons";

<Alert variant="error" icon={<TriangleAlert />}>
	<AlertTitle>The changes were not saved</AlertTitle>
	<AlertDescription>Check the connection and try again.</AlertDescription>
</Alert>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `variant` | `"default" \| "info" \| "success" \| "warning" \| "error" \| "primary"` | `"default"` | The style of the alert |
| `icon` | `React.ReactNode` | — | The icon on the left, 16 px |

The other props are the native attributes of the root `<div>`, which has `role="alert"`; `ref` leads to it.

## Parts

- `Alert`: the container.
- `AlertTitle`: the title.
- `AlertDescription`: the text of the message.

`alertVariants` gives the classes of the variants, for an element of your own that should look the same.

## Variants

- `default`: an ordinary message, a panel with its shadow.
- `info`, `success`, `warning`, `error`: a message with a meaning, in the same tones as a status, `Badge`: `node_modules/@verstat/ui/docs/components/badge.md`. They don't follow the color of the product.
- `primary`: a message of the product itself, such as what is new, on `primary-container`.
