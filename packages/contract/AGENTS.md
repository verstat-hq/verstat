# @verstat/contract

The rules of `@verstat/contract` in short; read the full text, at the path after each rule, when you need the details.

## An entity described once, by a model

- Describe an entity by `defineModel`, and take the checks and the types of its creation, its change and its answer from the model: don't write a schema or a type of them beside it, or the server and the form drift apart.

Full text: `node_modules/@verstat/contract/docs/models.md`

## What the server changes, in `managed`

- Don't put into `fields` a field that the server changes, and not a person in a form, such as a status set by an action of its own: declare it in `managed`, or an ordinary change of the record can replace it.

Full text: `node_modules/@verstat/contract/docs/models.md`

## No secrets in a model

- Don't put a secret or an internal column into a model, neither into `fields` nor into `managed`, such as the hash of a password, a token or the identifier of a customer in a payment service: what is in a model reaches the front end. Keep it in the table alone.

Full text: `node_modules/@verstat/contract/docs/models.md`

## An error is a code, not a phrase

- Don't write a phrase for a person into a check, such as `.refine()`, or into an answer of the server: write a code, such as `END_BEFORE_START`, and its text into the dictionary of the product. A phrase in a check never reaches the screen: `CUSTOM_VALIDATION_ERROR` comes instead of it.

Full text: `node_modules/@verstat/contract/docs/errors.md`
