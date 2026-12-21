import type { AppLanguage } from "@verstat/i18n";
import en from "./en.json" with { type: "json" };
import ru from "./ru.json" with { type: "json" };
import uk from "./uk.json" with { type: "json" };

/**
 * The dictionaries of the namespace `ui`, one for each language of `AppLanguage`. Only the
 * languages of the product's set go into its build: `setupI18n` drops the others.
 *
 * The type holds **that each of these languages has a dictionary**, not that their keys match:
 * languages have different numbers of plural forms, and English needs no `_few` and `_many`.
 */
export const uiLocales = { uk, en, ru } satisfies Record<AppLanguage, Record<string, unknown>>;
