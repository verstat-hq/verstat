---
"@verstat/i18n": patch
---

The documents say how to give i18next the type of the dictionaries, so that a misspelled key of `t()` doesn't compile.

**What changes.** Only the documents: "Keys checked by their types" in `node_modules/@verstat/i18n/docs/i18n.md` shows the declaration of `CustomTypeOptions`, and the installation has a step for it. The code of the package is the same.

**Where to find it.** An application in TypeScript that calls `setupI18n` and declares no types for i18next: a search for `CustomTypeOptions` in its code finds nothing.

**What to do.** Nothing is required. To have the keys checked, tell the user, and with their word follow that section. Then run the type check and mend what it finds: a misspelled key; a namespace missing from the declaration; a key of another namespace, such as `t("common:save")`, in a component whose hook doesn't name that namespace — `useTranslation("orders")` becomes `useTranslation(["orders", "common"])`; a key put together from a `string`.

**How to check.** If the types were added: misspell a key of each namespace, and the type check fails on each. Otherwise nothing.
