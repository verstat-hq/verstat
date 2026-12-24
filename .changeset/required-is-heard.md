---
"@verstat/ui": patch
---

A required field tells a screen reader that it is required.

**What changes.** With `required`, the kit drew the asterisk at the label, which a screen reader doesn't read, and only `Switch` told of it otherwise. Nothing changes for the eye.

- `Input`, `NumberInput`, `PhoneInput`, `Textarea`, `Select`, `ColorPicker`, `RadioGroup`, `SegmentedControl` and the pickers have `aria-required`, by their own `required` and by that of a `FormField` around them. It isn't the `required` of HTML: the browser shows no messages of its own.
- `CheckboxGroup`, and `SegmentedControl` with a choice of several, are described as "Required field": their role takes no `aria-required`.
- `useFormField()` gives `required` and `requiredId` as well.

**Where to find it.** Controls of the application's own that read `useFormField()`, and `aria-required` written by hand on the fields of the kit.

**What to do.** Give your own control `aria-required={formField?.required}`: `node_modules/@verstat/ui/docs/components/form-field.md`. Take away `aria-required` written by hand where `required` is given. If there are neither: nothing.

**How to check.** Open a form with a required field and look at the field in the inspector of the browser, the tab "Accessibility": it says that it is required.
