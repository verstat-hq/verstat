---
"@verstat/ui": patch
---

`PreviewShell` takes `isRefreshing`: a record that is read again stays, with a line at the top.

**What changes.** `PreviewShell` had one flag of reading, `isLoading`, which puts the skeleton in place of the content. The example of its document passed the flag of any reading to it, so after every `changed()` the preview blinked, and a form open in it vanished with what was typed. Now `isRefreshing` says that the record shown is read again: the content and the actions stay, under a line. `isLoading` works as before, and is for a record that isn't here yet. The example is mended.

**Where to find it.** Every `<PreviewShell` whose `isLoading` is up at a second reading too, such as `isLoading={isLoadingItem}` with `useEntity` of `@verstat/api-client`.

**What to do.** Nothing breaks without it. In each such preview:

1. Take the record only when it is the one asked for: `const record = item?.id === entityId ? item : null`, and draw the title and the content by it.
2. Pass `isLoading={isLoadingItem && !record}`, `isRefreshing={isLoadingItem}` and `error={record ? null : error}`.
3. See that a failed second reading is said by a toast, such as the one of the channel of errors: the record stays on the screen.

**How to check.** On a slow network, open a preview, open a form from it and save: the content stays, and a line runs at the top. Open another record: the skeleton comes, and nothing of the former record is seen.
