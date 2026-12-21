---
type: component
description: Alert, a block with an important message or a warning for the user — a title, a text and an icon — in the variants default, primary and error. Read before showing such a message on a screen or in a form.
---

# Alert

A block with an important message or a warning for the user.

## Examples

```tsx
import { Alert, AlertDescription, AlertTitle } from "@verstat/ui";
import { TriangleAlert } from "@verstat/ui/icons";

<Alert variant="error" icon={<TriangleAlert className="size-4" />}>
	<AlertTitle>The changes were not saved</AlertTitle>
	<AlertDescription>Check the connection and try again.</AlertDescription>
</Alert>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `variant` | `"default" \| "error" \| "primary"` | `"default"` | The style of the alert |
| `icon` | `React.ReactNode` | — | The icon on the left |

The other props are the native attributes of the root `<div>`, which has `role="alert"`; `ref` leads to it.

## Parts

- `Alert`: the container.
- `AlertTitle`: the title.
- `AlertDescription`: the text of the message.

`alertVariants` gives the classes of the variants, for an element of your own that should look the same.

## Variants

- `default`: an ordinary message, on `surface-container-low`.
- `primary`: an informational message, on `primary-container`.
- `error`: an error, on `error-container`.
