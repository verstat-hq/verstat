---
type: component
description: PreviewShell — the shell of the preview of a record, a SideDrawer on the right on a desktop and a BottomSheet on a phone, with its states of loading, reading again, error and absence, the action bar in its header, the confirmation of its actions, and usePreviewContext for the content. Read before you show a record in a preview, or open a form from one.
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

// The hook may still hold the record that was open before this one.
const record = item?.id === entityId ? item : null;

function changed() {
  void getItem(entityId);   // re-read itself
  onChanged?.();            // and pass the fact up
}

<PreviewShell
  open={open} onClose={onClose} onExited={onExited}
  onChanged={changed}
  title={record?.name ?? ""}
  subtitle={<Badge label={t("active")} tone="success" />}
  isLoading={isLoadingItem && !record}   // not here yet: the skeleton
  isRefreshing={isLoadingItem}           // here, and read again: it stays, under a line
  error={record ? null : error}          // a record that is here stays after a failure too
  notFound={isLoadedItem && !item}
  onRetry={() => void getItem(entityId)}
  actions={actions}
>
  {record && <PreviewSection title={t("main")}>…</PreviewSection>}
</PreviewShell>
```

Don't pass `isLoadingItem` to `isLoading` by itself: after every `changed()` the content would give way to the skeleton, and a form open in it would vanish with what was typed. That a second reading failed is said by a toast, such as the one of the product's channel of errors.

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
| `passportHref` | `string` | — | The address of the record's own page, its passport; without the prop, there is no link to it. The link says "Open the page", from the kit's dictionary, `ui:preview.passport` |
| `isLoading` | `boolean` | `false` | This record isn't here yet: the title stands, and the skeleton of a record is in place of the content and the actions |
| `isRefreshing` | `boolean` | `false` | The record that is shown is read again: it stays as it is, with a line at the top. With `isLoading`, `error` or `notFound` it does nothing |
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

## Behavior

- **It reads nothing.** The preview reads its record itself, and gives the shell the states. Nor does it know which record it shows, so it can't tell a second reading of one from the first reading of the next: the preview says it, by `isRefreshing` and `isLoading`.
- **The content is unmounted while there is no record to show:** by `isLoading`, `error` and `notFound`. By `isRefreshing` it is not, so a form open in it, a chosen tab and the place of the scroll stay.
- **"The record doesn't exist" is a state of its own, not an error.** The case is ordinary: the preview was opened from a list that went out of date. There is no "Try again" button there. A record that is deleted from its own preview may go at once: while the preview closes, it doesn't say that the record isn't found.
- **The shell asks for the confirmation**, not the author of the action. A destructive action asks, unless it says by `confirm: false` that it can be undone; the rest, if a text is given.
- **It closes on a click on the backdrop and by Esc:** a preview has nothing to lose. A form goes into `FormShell`, which doesn't close by accident.
