---
type: component
description: Textarea, also AutoResizeTextarea — a field of text of many lines that grows and shrinks with its text between minRows and maxRows, keeps the key of a new line on the keyboard of a phone, counts characters, clears with a button, and has FormField built in. Read before you put a field of notes or a comment into a form.
---

# Textarea

`Textarea`, with its alias `AutoResizeTextarea`, is a field of input of many lines, for notes and messages: its height follows the text (auto-resize) within `minRows` and `maxRows`, the key of a new line stays on the keyboard of a phone (`enterKeyHint="enter"`), and `FormField` is built in.

## Features

- **The height fits the text:** the field grows as text is typed, and shrinks as it is erased.
- **The bounds of the rows, `minRows` and `maxRows`:**
  - `minRows`, 1 by default, lets it start as one line, as an ordinary input;
  - `maxRows`, 6 by default, is its largest height in rows; past it, the field scrolls.
- **The keyboard of a phone:** `enterKeyHint="enter"` keeps the key of a new line (Enter, Return) on a virtual keyboard instead of a button of sending.
- **The counter of characters:** shown when `maxLength` is set, or with `showCharacterCount`. In a controlled field it counts the length of `value`, in an uncontrolled one the typed text.
- **FormField:** it takes `label`, `required`, `helperText`, `errorMessage` and `containerClassName`, and wraps itself in `FormField` when one of them is set and it doesn't stand inside a parent `FormField`.
- **The button that clears it, `clearable`:** in the top right corner, as the text has many lines and a cross on the first one would go out of sight. It is shown when `value` isn't empty, and gives the ordinary `onChange` with an empty string.

## Examples

```tsx
import { Textarea } from "@verstat/ui";

// 1. The height from 1 to 6 rows, as by default
<Textarea
  label="Notes"
  placeholder="Write the details…"
  minRows={1}
  maxRows={6}
  value={notes}
  onChange={(e) => setNotes(e.target.value)}
/>

// 2. A limit of length, with the counter
<Textarea
  label="Comment"
  maxLength={200}
  showCharacterCount
  value={comment}
  onChange={(e) => setComment(e.target.value)}
/>

// 3. A height from 3 to 8 rows
<Textarea
  label="Description"
  minRows={3}
  maxRows={8}
  variant="filled"
  value={description}
  onChange={(e) => setDescription(e.target.value)}
/>
```

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `string` | — | The value of the field |
| `minRows` | `number` | `1` | The smallest height, in rows |
| `maxRows` | `number` | `6` | The largest height, in rows; past it, the field scrolls |
| `maxLength` | `number` | — | The largest number of characters |
| `showCharacterCount` | `boolean` | shown with `maxLength` | Shows the counter of characters at the bottom right |
| `clearable` | `boolean` | `false` | Shows the button that clears the field when it isn't empty |
| `enterKeyHint` | `"enter" \| "done" \| …` | `"enter"` | The key of action of a virtual keyboard |
| `variant` | `"outlined" \| "filled"` | `"outlined"` | The visual variant |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The padding and the font: at least as high as a field of the same size, 28, 36 or 44 px under a mouse, 36, 44 or 52 under a finger |
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | `false` | A required field, `*` |
| `errorMessage` | `string \| string[]` | — | The message of an error; its presence is the state of error |
| `helperText` | `string` | — | A hint under the field |
| `disabled` | `boolean` | `false` | The disabled state |
| `fullWidth` | `boolean` | `true` | Takes the full width |
| `containerClassName` | `string` | — | Classes of the field's wrapper, and the place of its width, such as `w-80`. `className` goes to the field inside |

It takes the other standard attributes of `<textarea>`. `textareaVariants`, the classes of the field made by `cva`, is exported as well.
