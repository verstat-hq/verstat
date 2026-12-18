import { z } from "zod";
import { DomainTag } from "../enums/domain-tag.js";

/**
 * The zod schema of a color in hex: `#` and exactly six hexadecimal digits.
 *
 * A preset for the same two reasons as the phone number (`zPhoneNumber`). One rule for the whole
 * system: a color belongs to more than one kind of record — categories, tags, statuses. And above
 * all, `.meta({ domain })` can be hung only on a schema: without the tag, a color in the JSON
 * schema looks like `{ type: "string", pattern: … }`, and the derivation of a control draws it as
 * a plain text field, which is what happened while there was no preset.
 *
 * No short form (`#fff`) and no alpha channel, on purpose: the value is stored in one canonical
 * notation, otherwise `#fff` and `#ffffff` are one color and two strings, and the diff of a form
 * compares strings.
 *
 * No error text, on purpose: a mismatch goes out as `INVALID_FORMAT` with the name of the field,
 * and the words for a person live in the dictionaries of the interface.
 */
export const zHexColor = z
	.string()
	.regex(/^#[0-9a-f]{6}$/i)
	.meta({ domain: DomainTag.Color });
