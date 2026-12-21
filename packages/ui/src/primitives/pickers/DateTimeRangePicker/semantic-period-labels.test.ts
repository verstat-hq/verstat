import { SEMANTIC_PERIODS, toPlainDate } from "@verstat/values";
import { describe, expect, it } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { formatPeriodDays, SEMANTIC_PERIOD_LABEL_KEYS } from "./semantic-period-labels.js";

/** The value of a key of the form `a.b` in a dictionary, or `undefined`. */
function lookup(dictionary: Record<string, unknown>, key: string): unknown {
	return key.split(".").reduce<unknown>((node, part) => {
		return node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined;
	}, dictionary);
}

describe("the labels of the periods", () => {
	it.each(Object.entries(uiLocales))(
		"every period has a name in the dictionary «%s»",
		(_, dictionary) => {
			for (const period of SEMANTIC_PERIODS) {
				const label = lookup(dictionary, SEMANTIC_PERIOD_LABEL_KEYS[period]);
				expect(typeof label, `${period} → ${SEMANTIC_PERIOD_LABEL_KEYS[period]}`).toBe("string");
			}
		},
	);
});

describe("formatPeriodDays", () => {
	const today = toPlainDate("2026-10-07");

	it("a period in the current year is written without the year", () => {
		expect(formatPeriodDays(toPlainDate("2026-10-05"), toPlainDate("2026-10-11"), today)).toBe(
			"05.10 – 11.10",
		);
	});

	it("one day is written as one date", () => {
		expect(formatPeriodDays(today, today, today)).toBe("07.10");
	});

	it("a period not in the current year has the year at both dates", () => {
		expect(formatPeriodDays(toPlainDate("2025-01-01"), toPlainDate("2025-12-31"), today)).toBe(
			"01.01.2025 – 31.12.2025",
		);
		expect(
			formatPeriodDays(
				toPlainDate("2026-12-28"),
				toPlainDate("2027-01-03"),
				toPlainDate("2027-01-02"),
			),
		).toBe("28.12.2026 – 03.01.2027");
	});
});
