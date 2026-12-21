import { AppLanguage } from "@verstat/i18n";
import { durationUnitLabels } from "@verstat/values";
import { describe, expect, it } from "vitest";

/**
 * The units of a duration in the languages of the kit's dictionaries.
 *
 * `DurationPicker` labels its presets and its columns of hours and minutes with the units of
 * `durationUnitLabels`, in the language of the interface. `@verstat/values` doesn't depend on
 * `@verstat/i18n`, and the compiler doesn't see that every language the kit ships a dictionary
 * for gets its units: this test guards it.
 */
describe("the units of a duration", () => {
	it.each(Object.values(AppLanguage))(
		"the language %s of the kit's dictionaries has the units of a duration",
		(code) => {
			expect(durationUnitLabels(code).minute).not.toBe("");
		},
	);
});
