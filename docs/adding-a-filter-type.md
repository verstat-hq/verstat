---
type: guide
description: How a type of a local filter, such as "one of", a range of dates or a text, is added to @verstat/dataset, and how a type that exists gets another control of the kit — when a type is made at all, the file of a type and what each part of its definition has to hold, the registry and the default of an attribute, what the engine gathers and when a type needs a change of the engine, the control and its translation, the example, the tests, and the traps. Read before changing packages/dataset/src/local-filters/types/ or LocalFilterField.
related: [docs/decisions/0082-parts-for-showing-records.md, docs/finishing-a-task.md, packages/dataset/docs/local-filters.md, packages/dataset/docs/fields.md]
---

# Adding a type of local filter

A project can't add a type of filter, so it is done here, in `packages/dataset/src/`. The paths below are from there.

Three things are kept apart, and a task is about the second or the third:

- **the type of an attribute,** `FieldType`: what lies in a record;
- **the type of a filter,** `LocalFilterType`: what a person chooses. One attribute may have several;
- **the control,** `LocalFilterControl`: a ready component of `@verstat/ui` that shows the choice.

**A type is made when a screen needs it,** and not in advance. Have before you begin: what a person chooses and when a record passes, in words; to which attributes it applies; which screen waits for it. **The default of an attribute, what `filter: true` means, isn't changed by the way:** every project that wrote it would get another filter. That is a decision of the user.

The frame of the filters, the button, the popover, the chips, the sheet, "Clear" and "Done", is the same for all types, and isn't touched.

## A type

1. **Its name** in `LocalFilterType`, `local-filters/types/define.ts`.
2. **A file of its own,** `local-filters/types/<name>.ts`: the interface of the value, with `type`; the factory of the explicit declaration, `<name>Filter()`; and the definition. `boolean.ts` is the shortest to look at. In the definition:
   - `as const satisfies LocalFilterTypeDefinition<…>`, both parts. Without `as const` the lists `fieldTypes` and `controls` lose their literals, and the types stop refusing what doesn't apply.
   - `fieldTypes`: the attributes it applies to. What `filter` of a factory of a field takes is derived from here, and there is no other list.
   - `facet`: what the engine has to gather, `FacetKind.Options` or `FacetKind.Boolean`.
   - `slotsOf(value, facet)`: what is chosen, by the numbers of options. **A type never reads a record,** and writes no check of one: which options a record has was written down by the engine, and the mechanism decides by that. This is why a number beside an option and the result of a choice can't part.
   - `optionsOf(field, facet, texts)`: the options with their labels and order, each with its `slot`, taken before sorting. The label comes from `variantLabelOf`, and the order from `collatorOf`: the groups and the cells take both from there too. It is called once for a reading, and the numbers are put in later by the mechanism.
   - `startOrderOf(field)`, only where a person may change the order of the options: the order they start in, by the name or by the number. The declaration may say it, `order`, or give a comparison of the project's own; then there is `null` here, and `optionsOf` sorts by the comparison. By the number the options are put in order for the one open filter, `orderedOptionsOf`, and not here: the numbers change at every narrowing.
   - `chosenLabels(value, options)`: what is chosen, by labels, in the order of the options. What is no longer in the data is called by its key, and doesn't vanish.
3. **The registry,** `local-filters/types/registry.ts`: a line in `LOCAL_FILTER_TYPES`, the value in the union `LocalFilterValue`, and a line in `DEFAULT_FILTER_TYPE` when the attribute has had no filter.
4. **The option `filter`** of the factory of the field, `projection/fields.ts`, when the attribute has had none: `FilterableFieldOptions<FieldType.X>`, and `resolveFilter` in the field.
5. **The exports,** `local-filters/types/index.ts` and `local-filters/index.ts`: the value, the factory, its settings.

**When what the engine gathers isn't enough,** stop and ask first. The pass over the records, `local-filters/rules.ts`, knows options with numbers and nothing else, so a kind of facet without them changes the mechanism, and not only adds a type. Look for a way to have options: a range takes the numbers that occur as its options, and chooses those between its edges.

## A control

There is no file for it: it is a component of the kit as it stands.

1. Its name in `LocalFilterControl`, the name of the component.
2. Its name in `controls` of the types that it shows, and in `defaultControl` when it becomes the default, which changes the look of every filter of that type and is a decision of the user.
3. A branch in `LocalFilterField.tsx` that calls the component. Where it shows several types, it tells them apart there.
4. A pair of functions in `choice-value.ts`, from the value of the filter to what the component takes and back. An empty choice gives `null`, which takes the filter off.

A control of many options takes the search from the kit too, `searchable` of `CheckboxGroup` and of `Select`, and the choice of the order from `orders` of `CheckboxGroup`: a filter has no search and no menu of its own.

No component of the kit fits: then the work begins in the kit, as a task of its own, by the user's word. A component made for one filter isn't written here.

## The example and the tests

- `local-filters/fixtures.ts`: a field with the new type in the list of the books, with its label. A test fails while a type has no example.
- `local-filters/rules.test.ts`: the test "each option finds exactly as many records as its number says" has to cover the type, and the type adds cases of its own: several options inside of a field, together with other filters, a record without a value.
- `local-filters/types/registry.test.ts`: `@ts-expect-error` for an attribute it doesn't apply to and for a control that can't draw it, and cases of `slotsOf` and `chosenLabels`.
- `local-filters/choice-value.test.ts`: the translation both ways.
- `local-filters/option-order.test.ts`: the order the options start in, for a type that has one.
- The documents: `packages/dataset/docs/local-filters.md` and `fields.md`, which `test/documented.test.ts` holds to the lists of types and controls. A page of the site beside those of the other types.
- The task is finished by `docs/finishing-a-task.md`.

## The traps

- **An import in a circle, about which the compiler is silent.** `projection/fields.ts` takes the registry of the types, so a file of a type may take from `projection/` only what doesn't take the registry: `types.ts`, `variant-label.ts`, `enum-rank.ts`, `collator.ts`, and from `fields.ts` its types alone. Otherwise the tests fail with "there is no type of filter", and only where the file of the type was loaded first.
- **`localeCompare` puts "Group 10" before "Group 2".** Take `collatorOf`.
- **An empty value has no option.** The engine counts it nowhere, and a type that wants to offer "Not specified" names the number after the last one, `members.slotCount`, as `any-of.ts` does.
