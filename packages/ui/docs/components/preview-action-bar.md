---
type: component
description: PreviewActionBar — the action bar of a preview, a row of buttons in its header and a … menu for what didn't fit and for every destructive action; the actions are data, PreviewAction, and the shell decides where they go and whether to confirm. Read before you give a preview its actions, or describe a PreviewAction.
---

# PreviewActionBar

The action bar of a preview: a row of buttons plus a `…` menu.

It is used inside `PreviewShell`, `node_modules/@verstat/ui/docs/components/preview-shell.md`; it is rarely needed by itself.

## Examples

```tsx
import { PreviewActionBar, type PreviewAction } from "@verstat/ui";
import { Pencil, Trash2 } from "@verstat/ui/icons";
```

The actions are **data, not markup**: the preview says what can be done and of what kind it is, and where it ends up and whether a confirmation is asked is decided by the shell.

```tsx
const actions: PreviewAction[] = [
  { id: "edit", label: "Edit", icon: Pencil, onSelect: openForm },
  { id: "delete", label: "Delete", icon: Trash2, kind: "destructive",
    confirm: "Delete the document?", onSelect: remove },
];
```

What can be undone is not asked about: it says `confirm: false`, and gives the undo in a toast, `node_modules/@verstat/ui/docs/components/toast.md`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `actions` | `PreviewAction[]` | required | The actions of the preview |
| `onSelect` | `(action: PreviewAction) => void` | required | Called with the chosen action. The shell intercepts the choice: a destructive action asks for a confirmation first |

### `PreviewAction`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `id` | `string` | required | A stable key; it isn't shown |
| `label` | `string` | required | **Required**: there is no hover on mobile, and an icon without a label can't be read |
| `icon` | `LucideIcon` | — | Optional |
| `kind` | `"primary" \| "normal" \| "destructive"` | `"normal"` | Decides the look, the place, and whether a confirmation is needed |
| `onSelect` | `() => void` | required | What happens |
| `disabled`, `loading` | `boolean` | — | The shell blocks the button and shows an indicator itself |
| `confirm` | `string \| false` | — | The text of the question. A `destructive` action without it asks a common one; with `false` it doesn't ask, as it can be undone |

## Behavior

- **The bar is in the header of the preview, on a phone too.** At the bottom stands only the way to the passport, the record's own page.
- **Three ordinary actions fit into the row;** the rest go into the `…` menu.
- **A destructive action is always in the `…` menu**, even when the row has room, and stands last in it, after a line. The menu is that of the kit, `node_modules/@verstat/ui/docs/components/menu.md`: on a phone it opens as a sheet.
