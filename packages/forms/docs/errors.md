---
type: guide
description: The errors of a form — which checks are run in the browser and which only by the server, when an error is shown and when it goes away, the one way from a code to the words under a field, words of a field's own for a code of the model or of the server, a refusal that belongs to no field, where the focus goes, and useFieldErrorText for a form without the engine. Read before you add a check to a model that a form uses, or words for an error.
related: [node_modules/@verstat/forms/docs/forms.md, node_modules/@verstat/forms/docs/fields.md, node_modules/@verstat/forms/docs/server.md, node_modules/@verstat/contract/docs/errors.md, node_modules/@verstat/contract/docs/models.md, node_modules/@verstat/api-client/docs/errors.md]
---

# The errors of a form

An error is a code with its numbers, whether the form has found it or the server. The words for it are chosen in one place, so the text under a field is the same, whoever has found the error.

## What is checked, and where

| A check | In the browser | On the server |
|---|---|---|
| Of one field: its type, bounds, length, format, a `.refine()` of its own | yes | yes |
| Of an option against another field, `allow` of the attribute | yes | by a rule of the product |
| Of the whole object: a `.refine()` or a `.check()` on `createSchema` | **no** | yes |
| Whether a name is taken, whether a linked record is there | no | yes |

**A check of several fields, such as "the end is after the start", needs a `path`.** The form doesn't run it. The server does, and by the `path` its answer finds the field; without one it is a refusal above the buttons, in common words. How a model is given such a check: `node_modules/@verstat/contract/docs/errors.md`.

The rules are those of `createSchema`, for a change too: in the schema of a change every field is optional, and what is required would be lost.

## When an error is shown

| What is wrong | It is shown |
|---|---|
| A wrong value | when the person has left the field, and right after a choice from a list |
| An empty required field | after "Save", and not when somebody passes by |
| A value that no longer suits another field | at once |
| The answer of the server | at once |

It goes away as soon as the value is right. An answer of the server goes away at the first change of its own field, and the others stay.

After a saving that didn't pass, the tab with the first error is opened, a collapsed section too, and the focus goes into the field.

## The words

They are found by the code, in this order:

1. `errorMessages` of the attribute of the field;
2. the dictionary of the package, `forms`, in Ukrainian, English and Russian, with the number of the bound in it: "Not less than 0.5";
3. "Check the value: it doesn't fit". A code that nobody knows is named in the console in development, once.

**A code of your own needs words of your own.** The model names the code, and the attribute of the field has the words:

```ts
// the model
number: z.string().trim().min(1).max(12)
	.refine((number) => number.startsWith("R-"), "NUMBER_PREFIX"),
```

```tsx
// the attributes
number: {
	label: t("fields.number"),
	errorMessages: { NUMBER_PREFIX: () => t("errors.numberPrefix") },
},
```

`errorMessages` also makes a common code more exact, where it means something of its own in this field:

```tsx
month: {
	label: t("fields.month"),
	errorMessages: { IN_USE: () => t("errors.reportExists") },
},
slot: {
	label: t("fields.slot"),
	errorMessages: { SLOT_TAKEN: (params) => t("errors.slotTaken", { until: String(params?.until) }) },
},
```

- It is a function: it gets the `params` of the error, and its text changes with the language.
- Don't write a phrase into the check of a model: it doesn't reach the screen, and `CUSTOM_VALIDATION_ERROR` comes in its place.

## A refusal of no field

The network, a missing permission, a failure of the server, and an error of a field this form doesn't have: `form.submitError`. `EntityFormShell` shows it above the buttons, in the words of the kit, "Could not save", and what was entered stays. Without that window show it yourself.

An error whose address leads inside a field, such as `tags[1]` of a list, is one of these too: the form knows a field by its name, `tags`. A server of your own can answer with the name of the field.

## Without the engine

A form of two fields that isn't a record, such as a sign-in, may take the words alone:

```tsx
const textOf = useFieldErrorText();
<Input errorMessage={isWrong ? textOf({ code: "INVALID_EMAIL" }) : undefined} … />
```

`FieldIssue` is what it takes, `{ code, params }`, and the second argument, a `ResolvedField`, makes the words more exact.
