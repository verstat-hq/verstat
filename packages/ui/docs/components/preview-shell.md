---
type: component
description: PreviewShell — the shell of the preview of a record, a SideDrawer on the right on a desktop and a BottomSheet on a phone, with its states of loading, error and absence, the action bar in its header, the confirmation of its actions, and usePreviewContext for the content. Read before you show a record in a preview, or open a form from one.
---

# PreviewShell

The shell of the preview of an entity: the frame, the states, the action bar and the context for the content.

In the layout of a desktop it is a `SideDrawer` on the right, `node_modules/@verstat/ui/docs/components/side-drawer.md`; in that of a phone, a `BottomSheet`. The layout mode is that of the environment, `useLayoutMode()`, as for `AppShell`, so an `EnvironmentProvider` must be above it: `node_modules/@verstat/ui/docs/environment.md`. It asks its confirmations through `useConfirm`, so a `ConfirmProvider` must be above it too: `node_modules/@verstat/ui/docs/components/confirm.md`.

## Examples

```tsx
import { PreviewSection, PreviewShell, usePreviewContext, type PreviewAction } from "@verstat/ui";
```

The preview reads its record itself, here with a hook of the product's data, and gives the shell the states:

```tsx
const { item, getItem, isLoadingItem, isLoadedItem, error } = useRecords();
useEffect(() => { void getItem(entityId); }, [getItem, entityId]);

function changed() {
  void getItem(entityId);   // re-read itself
  onChanged?.();            // and pass the fact up
}

<PreviewShell
  open={open} onClose={onClose} onExited={onExited}
  onChanged={changed}
  title={item?.name ?? ""}
  subtitle={<Badge label={t("active")} tone="success" />}
  isLoading={isLoadingItem}
  error={error}
  notFound={isLoadedItem && !item}
  onRetry={() => void getItem(entityId)}
  actions={actions}
>
  <PreviewSection title={t("main")}>…</PreviewSection>
</PreviewShell>
```

Sections of a longer record go into cards, `<Card><PreviewSection>…</PreviewSection></Card>`: with one inside, the preview becomes the ground its panels lie on.

`PreviewSection`: `node_modules/@verstat/ui/docs/components/preview-section.md`; the actions: `node_modules/@verstat/ui/docs/components/preview-action-bar.md`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `open` | `boolean` | required | Open, logically |
| `onClose` | `() => void` | required | Closing: the ✕, the backdrop, Esc |
| `onExited` | `() => void` | — | After the animation; it unmounts the content |
| `onChanged` | `() => void` | — | Something has changed inside; the shell puts it into the context |
| `title` | `string` | required | The title of the record, in one line |
| `subtitle` | `ReactNode` | — | A detail: a state, a time, a role |
| `leading` | `ReactNode` | — | The leading element of the meta line: a dot of color, an avatar |
| `passportHref` | `string` | — | The address of the passport, the record's own page; without the prop, there is no link to it |
| `isLoading` | `boolean` | `false` | Reading is going on: the title stands, and the skeleton of a record is in place of the content |
| `error` | `{ message: string } \| null` | `null` | An error of reading; with `onRetry`, it gives a button to try again |
| `onRetry` | `() => void` | — | Try the reading again |
| `notFound` | `boolean` | `false` | The record doesn't exist: **a state of its own**, not an error |
| `actions` | `PreviewAction[]` | — | The actions; the shell chooses their layout |
| `children` | `ReactNode` | required | The sections of the preview |

## The context

Inside its subtree, `usePreviewContext()` works and gives `{ changed, close }`; outside `PreviewShell`, it throws.

That is what it is all for: a form opened **from inside** a preview calls `changed()` and doesn't know who opened it. Without the context, the callback would travel through every level of the layout by hand.

```tsx
const { changed, close } = usePreviewContext();
```

## Decisions the code doesn't show

**It is not an engine.** The preview reads its data itself, and the states arrive here already. A form engine reads inside itself, because reading is coupled with seeding the values and with the diff; a preview has nothing to couple — it reads and shows.

**The shell is the provider of the context itself.** A form has two wrappers, because the object of the form is created outside, and a provider puts it into the context. A preview has no such object, and a second wrapper would be for nothing.

**"The record doesn't exist" is a state of its own, not an error.** The case is ordinary: the preview was opened from a list that went out of date. As an error of reading, it would look like a failure, though everything worked right; there is no "Try again" button there — there is nothing to repeat.

**The shell asks for the confirmation**, not the author of the action: otherwise half of the previews would forget it. A destructive action asks, unless it says by `confirm: false` that it can be undone; the rest, if a text is given.

**Why not `FormShell`.** The mechanism is the same, but it has `persistent: true`: a form doesn't close by accident, because of unsaved data. A preview has nothing to lose, and it must close on a click on the backdrop.
