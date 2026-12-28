# @verstat/forms

The rules of `@verstat/forms` in short; read the full text, at the path after each rule, when you need the details.

## The window of a form, by `EntityFormShell`

- Don't put the window of a record's form together from `FormShell` of the kit: take `EntityFormShell`. A window of your own doesn't ask before what was entered is lost, doesn't show the refusal of the server, and offers no "Try again" when the record couldn't be read.

Full text: `node_modules/@verstat/forms/docs/form.md`

## A rule of a field, in the model

- Don't set what is required, a bound or a length by a prop of `<Field>` or by `controlProps`: write it into the model. These props have no types and go over what the model says, while the form and the server check by the model, so the field promises one thing and the check does another, in silence.

Full text: `node_modules/@verstat/forms/docs/fields.md`

## A refusal is thrown, not returned

- Don't return an error from `submit` of a `port`: throw it. Whatever is returned means "saved": the form closes, and what was entered is gone.
- Don't call `create` or `update` of the hook of an entity in a `port`: for a refusal they return `null`, which means "saved" there too. Give the hook to the form by `entity`.

Full text: `node_modules/@verstat/forms/docs/server.md`
