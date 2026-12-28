import { describe, expect, it } from "vitest";
import {
	addRegistration,
	countErrorsByLocation,
	type FieldRegistry,
	removeRegistration,
} from "./field-registry.js";

/** A registry of pairs of a name and a place, as a layout would put it together. */
function registryOf(...entries: [name: string, location?: string][]): FieldRegistry {
	let registry: FieldRegistry = new Map();
	for (const [name, location] of entries) {
		registry = addRegistration(registry, name, location);
	}
	return registry;
}

describe("the registry of fields", () => {
	describe("mounting and unmounting", () => {
		it("has a field from its registration until it is taken off", () => {
			const mounted = addRegistration(new Map(), "name");
			expect([...mounted.keys()]).toEqual(["name"]);

			expect([...removeRegistration(mounted, "name").keys()]).toEqual([]);
		});

		it("keeps a field that stands twice when one of its copies goes", () => {
			let registry = registryOf(["phone"], ["phone"]);
			expect(registry.get("phone")?.count).toBe(2);

			registry = removeRegistration(registry, "phone");
			expect(registry.has("phone")).toBe(true);

			registry = removeRegistration(registry, "phone");
			expect(registry.has("phone")).toBe(false);
		});

		it("isn't changed by taking off a field that isn't there", () => {
			const registry = registryOf(["name"]);
			expect(removeRegistration(registry, "another")).toBe(registry);
		});

		it("goes in the order of mounting", () => {
			const registry = registryOf(["lastName"], ["firstName"], ["phone"]);
			expect([...registry.keys()]).toEqual(["lastName", "firstName", "phone"]);
		});
	});

	describe("the place of a field", () => {
		it("is remembered at the first registration", () => {
			expect(registryOf(["email", "contacts"]).get("email")?.location).toBe("contacts");
		});

		it("isn't written over by a second copy", () => {
			// A second layout, there for a while, would carry the field off to another area, and nobody
			// would bring it back when that layout is gone.
			const registry = registryOf(["email", "contacts"], ["email", "main"]);
			expect(registry.get("email")?.location).toBe("contacts");
		});

		it("is filled in when it was empty: that is no move", () => {
			const registry = registryOf(["email"], ["email", "contacts"]);
			expect(registry.get("email")?.location).toBe("contacts");
		});

		it("goes with the last copy", () => {
			let registry = registryOf(["email", "contacts"]);
			registry = removeRegistration(registry, "email");
			registry = addRegistration(registry, "email");

			expect(registry.get("email")?.location).toBeUndefined();
		});
	});

	describe("the errors by areas", () => {
		const errors: Record<string, string> = {
			firstName: "Fill in this field",
			email: "Check the format",
			phone: "Check the format",
		};
		const errorFor = (name: string) => errors[name];

		it("are counted in each area", () => {
			const registry = registryOf(
				["firstName", "main"],
				["lastName", "main"],
				["email", "contacts"],
				["phone", "contacts"],
			);

			expect([...countErrorsByLocation(registry, errorFor)]).toEqual([
				["main", 1],
				["contacts", 2],
			]);
		});

		it("begin with the first area that has one, in the order of the layout", () => {
			const registry = registryOf(
				["lastName", "main"],
				["email", "contacts"],
				["firstName", "extra"],
			);

			// `main` has no errors at all, so `contacts` is the one to open.
			expect([...countErrorsByLocation(registry, errorFor).keys()][0]).toBe("contacts");
		});

		it("pass over a field without a place: a form without tabs loses nothing", () => {
			const registry = registryOf(["firstName"], ["email"]);
			expect(countErrorsByLocation(registry, errorFor).size).toBe(0);
		});

		it("are an empty map when there are none", () => {
			const registry = registryOf(["lastName", "main"]);
			expect(countErrorsByLocation(registry, errorFor).size).toBe(0);
		});
	});
});
