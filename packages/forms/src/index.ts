// Forms: a person edits one record, and sees its fields. Which field it is, which bounds it has and
// which control enters it come from the model.
//
// The package knows no entity: the selects of linked records are given to `FormsProvider` by the
// application.

export * from "./entity-form/index.js";
export * from "./entity-select/index.js";
export * from "./entity-view/index.js";
export { FORMS_NAMESPACE, formsLocales } from "./locales/index.js";
