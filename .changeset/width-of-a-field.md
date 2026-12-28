---
"@verstat/ui": patch
---

The documents say where the width of a field goes, into `containerClassName`, and `Textarea` takes it without a label too.

**What changes.** A width in `className` of a picker or a field goes to the `<input>` inside, and leaves the arrow or the icon at the edge of the wrapper, away from the field. The place of the width is `containerClassName`, which the documents didn't say. `Textarea` dropped `containerClassName` when it had no `label`, `helperText`, `errorMessage` or `required`; now it takes it as `Input` does.

**Where to find it.** A width in `className` of `Input`, `NumberInput`, `PhoneInput`, `Textarea` and the pickers, such as `className="w-80"`, and a `<div>` put around a field only to give it a width.

**What to do.** Nothing is required. Move the width into `containerClassName`. Look at each `Textarea` with a `containerClassName` and without a label: its classes act now.

**How to check.** The arrow of a picker in a bar of filters stands inside its field.
