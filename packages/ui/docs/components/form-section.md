---
type: component
description: FormSection — a section that groups the fields of a form under a title and a description, in a grid of one or two columns, with FormSection.FullWidth for a field across the grid, a collapsible section of rare fields with a counter, and no section drawn when none of its fields is. Read before you lay out a form in sections.
---

# FormSection

A section that groups the fields of a form, in a CSS Grid of one or two columns.

## Examples

### A basic section

```tsx
import { FormField, FormSection, Input, Textarea } from "@verstat/ui";

<FormSection title="Main information">
  <FormField label="Name"><Input /></FormField>
  <FormField label="Description"><Textarea /></FormField>
</FormSection>
```

### Two columns

```tsx
<FormSection title="Contacts" columns={2}>
  <FormField label="Phone"><Input /></FormField>
  <FormField label="Email"><Input /></FormField>
</FormSection>
```

### FullWidth in a grid of two columns

```tsx
<FormSection title="Person" columns={2}>
  <FormField label="First name"><Input /></FormField>
  <FormField label="Last name"><Input /></FormField>
  <FormSection.FullWidth>
    <FormField label="Address"><Textarea /></FormField>
  </FormSection.FullWidth>
</FormSection>
```

### With a description

```tsx
<FormSection
  title="More settings"
  description="These settings change how the record is shown"
>
  <FormField label="Color"><ColorPicker /></FormField>
</FormSection>
```

### A collapsible section

For the fields that are filled in rarely: the required ones stay in sight, and the rest go under the collapse, with a counter. The fields inside **don't vanish**: they stay mounted, and take part in the validation and the submission.

```tsx
<FormSection title="More details" collapsible columns={2}>
  <FormField label="Middle name"><Input /></FormField>
  <FormField label="Date of birth"><DatePicker /></FormField>
</FormSection>
```

The summary of the collapse shows how many fields are under it — "3 more fields" in English, with the plural form of the language from the dictionary of the kit. The counter goes by what was drawn: a field that draws nothing, such as one a form doesn't ask for when a record is created, isn't counted.

### Several sections in a form

```tsx
<FormShell
  open={isOpen}
  onClose={handleClose}
  title="New record"
  primaryAction={{ label: "Save", onClick: handleSave }}
  secondaryAction={{ label: "Cancel", onClick: handleClose }}
>
  <div className="space-y-6">
    <FormSection title="Main" columns={2}>
      <FormField label="Name"><Input /></FormField>
      <FormField label="Price"><NumberInput /></FormField>
    </FormSection>

    <FormSection title="More">
      <FormField label="Description"><Textarea /></FormField>
    </FormSection>
  </div>
</FormShell>
```

## Properties

### FormSection

| Property | Type | Default | Meaning |
|---|---|---|---|
| `title` | `string` | — | The title of the section |
| `description` | `string` | — | The description of the section |
| `columns` | `1 \| 2` | `1` | The number of columns on a desktop. Always 1 on a phone |
| `collapsible` | `boolean` | `false` | The section collapses: the title becomes a toggle, and the fields hide behind it, together with the counter |
| `defaultOpen` | `boolean` | `false` | Whether the section is open at first. Makes sense only with `collapsible` |
| `className` | `string` | — | Extra CSS classes of the root container |
| `children` | `ReactNode` | — | The content: the fields of the form |

### FormSection.FullWidth

| Property | Type | Meaning |
|---|---|---|
| `children` | `ReactNode` | The element that takes the full width of a grid of two columns |

## Behavior

- **On a phone**, narrower than 768 px, there is always one column, whatever `columns` says; **on a desktop**, from 768 px, `columns={2}` gives a grid of two columns.
- **A section with no visible field is not drawn**, its title included, whether it is collapsible or not. A field decides by itself, when it is drawn, whether to draw anything, and the section can't know it in advance: so it checks what was drawn, by CSS `:has` inside its grid, not a condition.
- **A `FormSection.FullWidth` without content takes no row of the grid**: a field inside it that drew nothing leaves no empty cell across the grid.
