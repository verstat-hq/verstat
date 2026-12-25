---
type: decision
description: A field whose value is set by the server or by an endpoint of its own, and never by a form, is declared in a list of its own, managed, beside the fields of a model — it comes in an answer, and neither a creation nor a change takes it — with the question that tells such a field from one a form just doesn't ask for. Read before declaring a field that an action sets, or changing how a model keeps such fields.
status: accepted
date: 2026-08-11
related: [docs/decisions/0061-model-of-an-entity.md, docs/decisions/0065-moving-the-contract.md, packages/contract/docs/models.md]
---

# 0062. The fields a form doesn't own are a list of their own, `managed`

## Context

Some attributes of an entity belong to no form: their value is set by the server, or by an endpoint of its own. The first of them was a link from a record to a user's account, which had to be made by an explicit step and not to come in the body of an ordinary change.

There was nowhere to put such a field. A model derived everything from one list ([0061](0061-model-of-an-entity.md)). In `fields`, the link could be set by any change. Out of `fields`, it wasn't in the type of the entity, and the interface couldn't show whether the record was linked, which isn't a trifle: a person whose record isn't linked signs in, doesn't see their work, and has nowhere to learn why.

## Options

### A flag inside the field, `.meta({ readOnly: true })`

- One list of fields, and a standard keyword of JSON Schema.
- `fields` loses its meaning: that `createSchema` is `z.object(fields)` is an identity, and with a flag the list no longer says what a creation takes, unless every `.meta()` is read.
- The labels of a form are required for `keyof fields`, on purpose, so that a field without one doesn't compile. A managed field needs no label, so it would get a stub, and the stub would silence that check.

### An object of its own beside `fields`

- `fields` keeps its identity with the body of a creation, and the labels stay required without stubs.
- Whoever reads the model sees both lists and the border between them.
- The author keeps two lists in mind.

### Nothing in the model: the type of the answer is extended by hand

- No new mechanism.
- The rule "this field isn't taken" is declared nowhere: it lives in an agreement, and the next such field is written in another way.
- A form knows nothing of the field, and reports a misspelled name where there is none.

## Decision

An object of its own, `managed`, beside `fields`:

```ts
export const employeeModel = defineModel({
	name: Collection.Employees,
	fields: { firstName, lastName, phone },
	managed: { accountId: z.uuid().nullish() },
	sync: { kind: SyncKind.Catalog },
});
```

**The question that tells such a field:** when it is sent in a change, what should happen?

| The answer | What it is | Where it is declared |
|---|---|---|
| Apply it; a form just doesn't ask for it | a decision of the interface | with the form, and the field stays in `fields` |
| Never apply it | a decision of the contract | `managed`, in the model |

So a managed field is neither "shown but not edited on this screen", which is a matter of the layout, nor "not for this role", which is `restricted` ([0061](0061-model-of-an-entity.md)).

- `createSchema` and `patchSchema` don't have the field; `schema`, the form of an answer, has it. In the database it is an ordinary column.
- **A name in both lists is an error,** and the model fails when it is declared. In silence the managed list would win, and the business field would vanish from the creation and the change.
- **A managed field sent in a change is ignored, not refused.** zod cuts extra keys off in silence, and it can't be written anyway. A loud refusal would need strict schemas everywhere, which is too much for the occasion.

A form needs no filter of its own: it is made from `createSchema`, which has no managed fields by its construction.

## Consequences

- "This can't be set by an ordinary change" is held by the construction, and not by a check that a new place may forget.
- What the server computes — who made a record, counters, copies kept for speed — has a place of its own.
- The author of a model keeps two lists of fields.
- The name `readonly` would be nearer to JSON Schema. It was refused: it is the name of a mode of a form and of a whole model, and one word for two things in neighboring layers is sure to confuse.
