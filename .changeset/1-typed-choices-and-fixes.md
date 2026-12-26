---
"@verstat/ui": minor
---

A choice gives a value of the type of its state and takes records of any type, a person's theme outlives a reload, and five components no longer get in the way of a whole screen.

**What changes.**

- **`onChange` of `Select` and `SegmentedControl`** gave `any`; now it gives a value of the type that `value` has: a `Status` for a state of `Status` or `Status | null`, `null` beside it only with `clearable`, an array of them in a multiple choice. `RadioGroup` gave `string | number | null`, and does the same. Nothing changes at run time. An `onChange` written for another type than that of the state no longer compiles. `SelectBaseProps` and the props of the three take the type of the state; `Chosen`, `ChoiceState` and `ChoiceValue` are exported.
- **`items` of `Select`, `SegmentedControl`, `RadioGroup` and `CheckboxGroup`** may be of an interface. They took only what fits `Record<string, unknown>`, which an interface doesn't.
- **`SegmentedControl`, `RadioGroup` and `CheckboxGroup`** take `aria-label`, their name for a screen reader where no `label` is seen. It was dropped without an error, and such a group had no name.
- **`ThemeProvider`** opens with the theme the person has chosen. `defaultTheme` won over it at every reload; now it holds only until they choose. And the theme is written to `localStorage` only when it is chosen, not at the first visit: without a choice, an application goes on following `defaultTheme` or the system. Whoever opened it before has a theme stored already, and keeps it until they choose another.
- **`Popover`** puts nothing around its `trigger`. It stood in an `inline-flex` box, so a trigger with `w-full` was as wide as its words.
- **`RadioGroup`** shows the `description` of its items by itself, as it does `label` and `disabled`. It showed one only by `itemDescription`.
- **`Card.Media`** draws its children: over the picture, or in its place without `src`. It took them and drew nothing.
- **`Table`** with `totals` and `insets.bottom` no longer shows rows under its row of totals: the ground of that row goes down to the edge.
- **`TimeSeriesChart`** with several scales writes the numbers of the axes and the units in the color of a quiet text, and says whose axis it is by a mark of the color of the line. In the color of the line, some of them couldn't be read.

**Where to find it.** An application that uses:

1. `Select`, `SegmentedControl` or `RadioGroup`: by the type check, and by a search for an `onChange` of them with an annotated parameter or an `as` in it, which still compiles; and wrappers of its own that take `SelectBaseProps`, `SelectProps`, `SegmentedControlProps` or `RadioGroupProps`.
2. `defaultTheme`, or a script of its own that reads the key `<storagePrefix>_theme` before React starts.
3. `<Popover` whose trigger stands in a column or a grid, or styles that reach the box around it, such as `[&>span]`.
4. `<RadioGroup` whose items have a field `description` and no `itemDescription`.
5. `<SegmentedControl`, `<RadioGroup` and `<CheckboxGroup` without `label` and outside a `FormField`, such as a filter over a list; and items copied or cast only to fit the type, such as `as Record<string, unknown>[]` or `.map((one) => ({ ...one }))`.

**What to do.**

1. Run the type check. Where `onChange` doesn't fit, the state and the handler were of different types: give the state its real type, `useState<Status | null>(null)`, and drop the annotation or the cast in the handler. Don't quiet it by `as`: the error is what `any` was hiding. Where a type argument is written out, `<Select<Item> …>`, remove it.
2. A wrapper over `Select` names the state it holds: `interface ClientSelectProps extends SelectBaseProps<string | null, false>`, and `SelectBaseProps<string[], true>` for a multiple one.
3. A script that reads the key of the theme finds nothing until the person chooses: there it takes `defaultTheme`, or the system by `prefers-color-scheme`.
4. A trigger of a `Popover` in a column stretches over it, as any element does. Where it has to stay as wide as its words, give it `self-start` or `justify-self-start`. Remove what was written to get around the box.
5. Where a `description` of a radio group has to stay hidden, give `getItemDescription={() => null}`.
6. Give each group of point 5 an `aria-label`, what is chosen in it. Remove the casts and the copies.

**How to check.** The type check passes, but for the places that the next changes name. In the browser, choose the theme that isn't the default and reload the page: it stays. Look at the screens found in points 3 and 4.
