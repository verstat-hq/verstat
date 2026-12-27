import type { AppLanguage } from "@verstat/i18n";
import en from "./en.json" with { type: "json" };
import ru from "./ru.json" with { type: "json" };
import uk from "./uk.json" with { type: "json" };

/** The namespace of the texts of sign-in. A project registers it in `setupI18n` with `authLocales`. */
export const AUTH_NAMESPACE = "auth";

/**
 * The dictionaries, one for each language of `AppLanguage`. Only the languages of the product's set
 * go into its build: `setupI18n` drops the others.
 */
export const authLocales = { uk, en, ru } satisfies Record<AppLanguage, typeof uk>;
