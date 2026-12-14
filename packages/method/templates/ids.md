---
type: registry
description: The registry of item numbers — which prefixes are given out, and to which lists — and the project's word for each relation between items. Read before starting a numbered list, or before writing a relation in a link.
---

# Registry of item numbers

The only place where a prefix for a numbered list is given out: take a free one, and add its row in the same change as the first item of the list. The rules: `node_modules/@verstat/method/docs/rules/documentation.md`.

<a id="prefixes"></a>
## Prefixes

<!--
Columns, in this order: the prefix; its ASCII form for anchors; the subject of the list; the kind of its items; the document that owns the list; the status, `open` or `retired`. A retired prefix is never given out again. A row looks like this:
| `R` | `r` | requirements for importing files | requirements | [Import](architecture/import.md) | open |
-->

| Prefix | Anchor | Subject | Kind | Owner | Status |
|---|---|---|---|---|---|

<a id="relations"></a>
## Relations

<!-- Columns, in this order: the key, fixed by Verstat; the word for it in the language of the documentation. The check recognizes a relation by its word. -->

| Key | Word |
|---|---|
| `implements` | implements |
| `verifies` | verifies |
| `follows-from` | follows from |
| `source` | source |
| `refines` | refines |
| `supersedes` | supersedes |
| `contradicts` | contradicts |
| `illustrates` | illustrates |
| `blocks` | blocks |

<a id="forwarding"></a>
## Forwarding

<!-- When a list is retired or its items move: under the date and the task that moved them, a line per item — `<old number> → <new number>`, or `<old number>: withdrawn, <reason>`. Old numbers are never given out again. -->
