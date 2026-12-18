import { z } from "zod";
import { DomainTag } from "../enums/domain-tag.js";

/**
 * The zod schema of a phone number: an optional `+` and 7–15 digits (the upper bound is the
 * maximum of E.164), with no spaces, parentheses or hyphens.
 *
 * A preset rather than an inline regex at each place (as it once was in a model of a product), for
 * two reasons. The first is the usual one: one rule for the whole system, not a copy for each field
 * with a phone. The second is why the preset appeared when it did: `.meta({ domain })` can be hung
 * only on a schema, and without the tag a phone in the JSON schema looks like
 * `{ type: "string", pattern: … }`, so the derivation of a control would draw it as a plain field
 * instead of a phone input (`DomainTag`).
 *
 * Formatting and parsing by country stay out of here: that is the work of the control, not of the
 * contract. The schema answers a single question: is this a number at all?
 *
 * The schema has no error text, on purpose: a mismatch with the regex goes out as `INVALID_FORMAT`
 * with the name of the field, and the words for a person live in the dictionaries of the interface.
 */
export const zPhoneNumber = z
	.string()
	.trim()
	.regex(/^\+?[0-9]{7,15}$/)
	.meta({ domain: DomainTag.Phone });
