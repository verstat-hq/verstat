---
"@verstat/ui": patch
---

`formatPhone` shows a phone kept in E.164, `+380 50 123 4567`, and the search of `Select` finds a number however it is grouped.

**What changes.** `PhoneInput` formatted a number only inside itself, and a preview or a list showed `+380501234567`. `formatPhone(value)` gives the same groups as the field; what isn't E.164 comes back as it is. The search of `Select` compares a query of digits without the spaces, the hyphens and the brackets: `0501234567` finds `+380 50 123 4567`, and `1250` finds `1 250`.

**Where to find it.** Places that show a phone as text: a preview, a card, a cell of a table, `itemCaption` of a `Select`.

**What to do.** Nothing is required. Show a phone by `formatPhone(client.phone)`, and leave the value itself in `tel:` links and in requests. Where a search of your own looks through the text of a phone, look through both forms.

**How to check.** A phone in a preview has the groups it has in `PhoneInput`, a press on it calls, and a search by its digits without spaces finds it.
