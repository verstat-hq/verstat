import type { EnumOption } from "@verstat/ui";
import { describe, expect, it } from "vitest";
import { allowedOptions, isSelectedOptionAllowed } from "./allowed-options.js";
import { ControlKind } from "./control-kind.js";
import type { FieldAttribute, ResolvedField } from "./types.js";

// Narrowing a list of values by the field next to it, on a pair of a vehicle and its body: a tipper
// is a truck, and a car can't have it. The rule is the product's, and the form carries it out.

const SEDAN = { value: "sedan", title: "Sedan" } satisfies EnumOption<string>;
const TIPPER = { value: "tipper", title: "Tipper" } satisfies EnumOption<string>;
const OTHER = { value: "other", title: "Another body" } satisfies EnumOption<string>;

const VEHICLE_OF: Record<string, string | null> = {
	sedan: "car",
	tipper: "truck",
	other: null,
};

function bodyField(): ResolvedField {
	const attribute: FieldAttribute = {
		label: "Body",
		source: {
			kind: "enum",
			options: [SEDAN, TIPPER, OTHER],
			allow: (option, values) => {
				const vehicle = VEHICLE_OF[option.value];
				return vehicle === null || vehicle === values.vehicle;
			},
		},
	};

	return {
		name: "body",
		control: ControlKind.EnumSelect,
		required: true,
		nullable: false,
		constraints: {},
		attribute,
	};
}

/** A field without a predicate, as nearly all of them are. */
function plainField(): ResolvedField {
	return {
		...bodyField(),
		attribute: { label: "Body", source: { kind: "enum", options: [SEDAN, TIPPER, OTHER] } },
	};
}

describe("what the select shows", () => {
	it("leaves a truck its own body, and the one that suits all", () => {
		const shown = allowedOptions(bodyField(), { vehicle: "truck" });

		expect(shown.map((option) => option.value)).toEqual(["tipper", "other"]);
	});

	it("leaves the list alone without a predicate", () => {
		const shown = allowedOptions(plainField(), { vehicle: "truck" });

		expect(shown).toHaveLength(3);
	});

	it("keeps the chosen value in the list, even when it is no longer allowed", () => {
		// An old record with a pair that is no longer allowed. With its value hidden the select would be
		// empty, and the first saving would erase the body in silence. A person has to see it.
		const shown = allowedOptions(bodyField(), { vehicle: "car", body: "tipper" });

		expect(shown.map((option) => option.value)).toEqual(["sedan", "tipper", "other"]);
	});
});

describe("a field that waits for the one next to it", () => {
	// The predicate is declared next to `allow` and decides another thing: not "which options", but
	// "whether at all". With `allow` alone the list would be empty until the vehicle is chosen.
	const disabledWhen = (values: Record<string, unknown>) => !values.vehicle;

	it("is closed while the vehicle isn't chosen", () => {
		expect(disabledWhen({})).toBe(true);
	});

	it("opens when it is", () => {
		expect(disabledWhen({ vehicle: "car" })).toBe(false);
	});
});

describe("whether the chosen value suits", () => {
	it("passes a pair that is allowed", () => {
		expect(isSelectedOptionAllowed(bodyField(), { vehicle: "truck", body: "tipper" })).toBe(true);
	});

	it("doesn't pass one that isn't: the field turns red by this", () => {
		expect(isSelectedOptionAllowed(bodyField(), { vehicle: "car", body: "tipper" })).toBe(false);
	});

	it("doesn't take an empty field for an error", () => {
		// Whether it may be empty is said by the schema. If this rule did, the form would be red with an
		// empty field before a person has touched it.
		expect(isSelectedOptionAllowed(bodyField(), { vehicle: "car" })).toBe(true);
		expect(isSelectedOptionAllowed(bodyField(), { vehicle: "car", body: "" })).toBe(true);
	});

	it("doesn't judge a value that isn't in the list", () => {
		// That is what a value taken out of a list looks like. There is nothing to judge the pair by, and
		// the schema tells of a value it doesn't know.
		expect(isSelectedOptionAllowed(bodyField(), { vehicle: "car", body: "carriage" })).toBe(true);
	});
});
