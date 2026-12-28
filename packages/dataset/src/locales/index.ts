import type { AppLanguage } from "@verstat/i18n";
import en from "./en.json" with { type: "json" };
import ru from "./ru.json" with { type: "json" };
import uk from "./uk.json" with { type: "json" };

/**
 * The namespace of the texts: the filters, the sorting and the grouping, and a failed reading. A
 * project registers it in `setupI18n` with `datasetLocales`.
 */
export const DATASET_NAMESPACE = "dataset";

/**
 * The dictionaries, one for each language of `AppLanguage`. Only the languages of the product's set
 * go into its build: `setupI18n` drops the others.
 */
export const datasetLocales = { uk, en, ru } satisfies Record<AppLanguage, Record<string, unknown>>;
