---
"@verstat/ui": patch
---

A new rule for the agent of a project: a form always has a way out without saving.

**What changes.** Only the documents; `FormShell` works as before. It is `persistent` by default, so with `primaryAction` alone a person can't leave it without saving. The digest of the package now says to give it a way out, and the document of `FormShell` tells how; its own example lacked one.

**Where to find it.** Search for `<FormShell` and `<DialogShell` with `persistent`, and look for those with neither `secondaryAction` nor `persistent={false}`, nor a way out among `actions` of their own.

**What to do.** Add `secondaryAction={{ label: t("cancel"), onClick: close }}`, or `persistent={false}` where there is nothing to lose. If every form has one: nothing.

**How to check.** Open each form found, and leave it without saving.
