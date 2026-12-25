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

## Decisions the code doesn't show

**The bar is in the header, not in the footer.** The bottom of the screen is the zone of the thumb, and the controls of a record must not be kept there: a miss on "Delete" costs more than any convenience. Only the way to the passport, the record's own page, stays at the bottom — navigation, not an operation.

**A destructive action is always in the `…` menu**, even when the row has room: standing next to "Edit" invites a miss. The menu also solves the overflow: what didn't fit into the row goes there too. Three ordinary actions fit into the row. The menu is that of the kit, `node_modules/@verstat/ui/docs/components/menu.md`: on a phone it opens as a sheet, and what destroys stands last in it, after a line.

**The threshold of the row lives here**: the author of a preview doesn't know about it and shouldn't have to.
