---
"@verstat/ui": patch
"@verstat/values": patch
---

The link of `PreviewShell` to the page of a record says "Open the page" in place of "Passport", and the documents of the kit speak of the zone the dates belong to, not of a tenant's.

**What changes.** The link that `passportHref` gives a preview said "Passport", which reads as a person's document on a client or an employee. Now it says "Open the page", «Відкрити сторінку» and «Открыть страницу». The property and the key of the dictionary, `preview.passport`, stay as they were. In the documents and the comments of both packages a tenant is one example of whom dates and money belong to, not something every project has; no code has changed.

**Where to find it.** Tests that look for the link by its text, "Passport", «Паспорт», and a dictionary of `ui` of your own, for another language or in place of the kit's, with `preview.passport`.

**What to do.** Nothing in the code. Change the text in such tests. In a dictionary of your own, look whether its word reads well on every record the application has.

**How to check.** Open a preview with `passportHref`: the link at its bottom says "Open the page".
