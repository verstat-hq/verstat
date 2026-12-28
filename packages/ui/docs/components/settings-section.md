---
type: component
description: SettingsSection and SettingsRow — a panel of settings, a title and rows with a hairline between them, each with its name, a line about it and what can be done at the right, for what is looked at and changed one thing at a time, such as an account; fields that are saved together are a FormSection. Read before you make a page of settings or of an account.
---

# SettingsSection and SettingsRow

A panel of settings: a title, and rows with a hairline between them. A row is one setting: its name, how it is set now, and what can be done about it, at the right.

It is for what is looked at often and changed seldom, one thing at a time, such as an account: a row opens a window, or takes effect at once. Fields that are saved together are a form: `node_modules/@verstat/ui/docs/components/form-section.md`.

## Examples

```tsx
import { Button, SettingsRow, SettingsSection, Switch } from "@verstat/ui";

<SettingsSection title={t("security")}>
  <SettingsRow
    title={t("password")}
    description={t("passwordHint")}
    action={<Button variant="outlined" onClick={changePassword}>{t("change")}</Button>}
  />
  <SettingsRow title={t("email")} description={user.email} />
  <SettingsRow
    title={t("letters")}
    description={t("lettersHint")}
    action={<Switch aria-label={t("letters")} checked={letters} onChange={setLetters} />}
  />
</SettingsSection>
```

## Properties of SettingsSection

| Property | Type | Default | Meaning |
|---|---|---|---|
| `title` | `string` | required | What the settings are about |
| `description` | `string` | — | A line under the title, when the title doesn't say enough |
| `children` | `ReactNode` | required | The rows. A row that isn't drawn leaves no line |

## Properties of SettingsRow

| Property | Type | Default | Meaning |
|---|---|---|---|
| `title` | `string` | required | What is set: a noun, such as "Password" |
| `description` | `ReactNode` | — | How it is set now, or what a change does |
| `action` | `ReactNode` | — | What can be done: a button, a switch, a select; or a badge. Without it the row only tells |

The rest, and the `ref`, go to the `<section>` and to the `<div>` of the row.

## Behavior

- **The buttons of the rows are `outlined`:** none of them is the main action of the page. The label is a short verb, "Change", since the row says what.
- **A `Switch` stands at the right too,** as the `action`, with an `aria-label` and no `label` of its own: the words are the row's.
- **A screen reader** hears a section by its title, and a row as a group by its own, so "Change" is said with what it changes.
- **On a narrow screen** the action goes under the words when both don't fit. A long word, such as an email, breaks and isn't cut.
- **A setting that waits for a save doesn't stand here** beside those that take effect at once: "A page" in `node_modules/@verstat/ui/docs/choosing.md`.
- **The title is an `<h2>`,** under the title of the page. The sections stand by `gap-4`, on a page no wider than `max-w-3xl`.
