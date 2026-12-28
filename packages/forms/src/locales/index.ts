import type { AppLanguage } from "@verstat/i18n";
import en from "./en.json" with { type: "json" };
import ru from "./ru.json" with { type: "json" };
import uk from "./uk.json" with { type: "json" };

/**
 * The namespace of the texts of the forms: the errors of the fields, the window, the question before
 * leaving, "Yes" and "No". A project registers it in `setupI18n` with `formsLocales`.
 *
 * No phrase of a product is here: a field declares its own, in `errorMessages` of its attribute, and
 * its languages are the business of the product.
 */
export const FORMS_NAMESPACE = "forms";

/**
 * The dictionaries, one for each language of `AppLanguage`. Only the languages of the product's set
 * go into its build: `setupI18n` drops the others.
 */
export const formsLocales = { uk, en, ru } satisfies Record<AppLanguage, Record<string, unknown>>;
