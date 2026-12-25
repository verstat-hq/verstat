---
type: decision
description: The four kinds of synchronization of a model answer one question, whose cache a change makes stale — its own, its parent's, or nobody's; nesting is an axis of its own, parent; a child entity lives only inside its parent, whatever the parent is, and whether its records lie in the parent's answer decides between Child and None; a catalog can't be nested under a parent that isn't kept; nesting has one level; and a report isn't a model. Read before choosing the kind of an entity, nesting one, or adding a kind.
status: accepted
date: 2026-08-15
related: [docs/decisions/0061-model-of-an-entity.md, docs/decisions/0064-lists-by-query.md, docs/decisions/0065-moving-the-contract.md, packages/contract/docs/models.md]
---

# 0063. The kind of synchronization speaks of the cache alone, nesting is apart from it, and a report isn't a model

## Context

A model says how its collection is synchronized ([0061](0061-model-of-an-entity.md)), and at first said it by four kinds: a catalog, a collection read by slices, "live" and a child. Two things went wrong.

**One field meant three things.** A child named its parent inside the kind, so one word stood for the address, for the cache and for whose version a change raises. "The parent is kept, and the child isn't" couldn't be written at all. The price was real: any change of a child made the whole catalog of its parents stale, and it was read again for the sake of data it didn't hold.

**"Live" drew in what it wasn't for.** It was meant for a state as of now: a turnover, who is busy. No entity ever used it. Meanwhile three ordinary child collections, with an address of their own and nothing kept, waited for months, because the kind that fitted them by its mechanism put people off by its name, and the kind that would fit by its name didn't exist. A state as of now isn't an entity either: it has no row with an `id`, nobody creates or deletes it, and it takes parameters of its own.

Laid out by two questions, the kinds showed an empty cell:

| | No parameters | A required, bounded query |
|---|---|---|
| **A cache of its own** | `Catalog` | — a whole collection with parameters makes no sense |
| **The parent's cache** | `Child` | — |
| **No cache** | nothing | `Mutable` |

## Options

### Remove "live", and add a kind for "no cache"

- The list answers exactly one question, and the third answer is no exception.
- A value that nothing uses, and that attracts what doesn't fit it, is gone.
- Reports have no mechanism of their own until one is designed.

### Add a kind, and keep "live"

- Nothing breaks.
- The list keeps a value that answers another question, and "this one or live" comes up for every entity, though the code of the two is the same.

### Design a description of reports at once

- Reports get a home.
- There isn't a single report to design it by.

### Only the axis of the cache, with the parameters apart

- `Mutable` is "no cache" with a query, so it could go.
- The kind could no longer be read in one word. Put off, not refused.

## Decision

### Four kinds, one question

`SyncKind` answers "whose cache does a change make stale":

| Kind | What it is | Whose |
|---|---|---|
| `Catalog` | read as a whole, with no parameters, and kept until it changes | its own |
| `Child` | its records lie in the answer of the parent | its parent's, if the parent has one |
| `Mutable` | grows without an end, and is read in slices by a required, bounded query | nobody's |
| `None` | not kept, and takes no parameters: always read from the network | nobody's |

- **The kind is always written.** `None` isn't the default: "didn't think of it" must differ from "decided not to keep it".
- **A `Mutable` entity declares its bounds.** There is no pagination and no limit: the volume is bounded by required parameters with limits of their own, such as "no more than three months", and a request outside them is refused before the database is touched. Each entity has its own limits.
- **No value is added in advance.** A kind that nothing uses is worse than none.
- **The kind describes, and does nothing.** By it the method of reading a list is chosen, nesting is checked, and it is known whether the children lie in the answer of the parent. How a front end learns that a collection has changed isn't designed yet ([0065](0065-moving-the-contract.md)).

### Nesting is an axis of its own

`parent` says under which collection the entity is addressed, `…/<parent>/:parentId/<name>`, and nothing of the cache. Any kind may have one; `Child` has to.

### A child entity lives only inside its parent

The maintainer, 2026-10-10:

1. A child entity is one that lives only within its parent. It has no flat list of its own, and no parameters of its own. It is read and changed by the address of the parent, and the identifier of the parent is required in every request.
2. The parent may be of any kind: a catalog, `Mutable` or `None`.
3. Whether the children go into the answer of the parent is decided for each entity apart, when it is designed, and not by a rule.
4. A change of a child makes the parent stale only when the child's records lie in the answer of a parent that is kept: then the copy with the changed records has to be read again. A parent that isn't kept has no copy; a parent without the children in its answer has nothing to read again.

| Declared as | The children in the parent's answer | What their change makes stale |
|---|---|---|
| `Child` with a `parent`, a catalog | yes | the parent |
| `Child` with a `parent`, `Mutable` or `None` | yes | nothing: the parent isn't kept |
| `None` with a `parent` of any kind | no, only their own address | nothing |

"In the answer of the parent" means in all of its answers: in the list, in a single record, and in the answers to its creation and change. Nothing in an answer says that the children were left out of it: whoever goes on with the parent that a change returned would take it for one that has none.

### What can't be nested

- **A `Catalog` under a parent that isn't kept.** To read a catalog as a whole, one has to go over all the parents, and a parent that isn't kept has no whole list. The set would never be complete.
- **A second level.** An address has one parent. A child of a child has no address, and it isn't clear whose copy its change would make stale.
- **A `Child` without a parent.** It doesn't compile.

The types can't hold the first two: `defineModel` sees the name of the parent, not its model. They are held by a test over a list of models.

### A report isn't a model

A resource is outside `defineModel` when any of these holds: it has no row of its own with an `id`; nobody creates, changes or deletes it; or it needs parameters that aren't a slice of a collection. There is no mechanism for reports yet. It is made when the first one comes.

## Consequences

- "The parent is kept, the child isn't" can be written: `None` with a `parent`.
- The type of `parent` in a derived model is a literal or `undefined`, and never an optional key. An optional one would make every model look flat to the types, in silence; a test of types guards it.
- Until reports have a mechanism, they are written without a model.
- `Mutable` stays a kind, though by the cache alone it is the same as `None`.

## History

- 2026-10-10: a child entity may have a parent of any kind. Until then `Child` was defined by the cache, "lies in the cache of the parent and raises its version", so it was forbidden under a parent that isn't kept. The ban came from the wording and not from the mechanism: "lives only inside the parent" and "is kept together with the parent" had been glued into one definition, and the first was needed without the second.
- 2026-12-25: collections have no versions ([0065](0065-moving-the-contract.md)). Until then a server raised a number for a catalog with every change of it, and this record spoke of whose number a change raises; it speaks of whose copy becomes stale now. The kinds and the rules of nesting are the same.
- 2026-12-25: the reason why the children are in every answer of the parent is another one. Until then the record said that a front end puts the answer to a change in the place of the record; the hooks of `@verstat/api-client` don't ([0066](0066-data-of-a-front-end.md)). The rule is the same.
