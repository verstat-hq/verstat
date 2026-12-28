import type { AppLanguage } from "@verstat/i18n";
import en from "./en.json" with { type: "json" };
import ru from "./ru.json" with { type: "json" };
import uk from "./uk.json" with { type: "json" };

/**
 * The namespace of the collection's own texts: there is nothing, there is no permission, it
 * couldn't be read again. The application registers it in `setupI18n` together with `dataset`: the
 * collection takes the labels of the filters and the sorting from there.
 */
export const COLLECTION_NAMESPACE = "collection";

/**
 * The dictionaries, one for each language of `AppLanguage`. Only the languages of the product's set
 * go into its build: `setupI18n` drops the others.
 */
export const collectionLocales = { uk, en, ru } satisfies Record<
	AppLanguage,
	Record<string, unknown>
>;
