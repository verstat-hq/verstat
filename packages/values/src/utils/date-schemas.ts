import { z } from "zod";
import { DomainTag } from "../enums/domain-tag.js";
import { ValidationErrorCode } from "../enums/errors.js";
import type {
	IsoDateTime,
	IsoDuration,
	IsoWeek,
	PlainDate,
	PlainMonth,
	TimeString,
} from "../types/date.js";
import { ISO_WEEK, isIsoWeek, isoDurationToMs, msToIsoDuration, PLAIN_MONTH } from "./date.js";

// The zod schemas of the dates, apart from the functions of `date.ts`: a bundler keeps the calls at
// the top of any module it takes something from, so a front end that only formats a date would
// bundle zod with it.

/**
 * The zod schema of a calendar date YYYY-MM-DD (PlainDate).
 *
 * `z.iso.date()` rather than a regex of its own, `^\d{4}-\d{2}-\d{2}$`, for two reasons. A formal
 * one: the regex let through dates that don't exist (`2026-02-31`, `2026-13-01`), so it checked the
 * form of the record and not the date. A practical one: the built-in format reaches the JSON schema
 * as `format: "date"`, and by it the choice of a control tells a date without a time from any
 * string. With a regex of its own, a date field couldn't be told from text, and it would need a
 * domain tag where the standard is enough.
 */
export const zPlainDate = z.iso.date().transform((val) => val as PlainDate);

/** The zod schema of an exact ISO 8601 date and time (IsoDateTime): UTC 'Z' or an offset. */
export const zIsoDateTime = z
	.string()
	.datetime({ offset: true })
	.transform((val) => val as IsoDateTime);

/** The zod schema of a time of day, HH:mm or HH:mm:ss (TimeString). */
export const zTimeString = z
	.string()
	.regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/)
	.transform((val) => val as TimeString);

/**
 * The zod schema of an ISO 8601 duration (IsoDuration).
 *
 * It accepts widely (`PT90M`, `P1D`, fractional seconds, any case) and **gives back strictly the
 * canonical form**: `transform` sees to that. The canonical form is not cosmetic here: `PT90M` and
 * `PT1H30M` are one value with different strings, and the diff of a form and the comparison of
 * state work with the string. Without bringing the input to the canonical form, they would show a
 * change where there is none.
 *
 * The schema doesn't limit the range: "no more than 8 hours" is a property of a particular field,
 * not of the domain type. A model adds the limit with `.refine` on top of this schema.
 *
 * The tag `domain: "duration"` is required for exactly the same reason as for a price: in the JSON
 * schema a duration is `{ type: "string" }`, and without the tag the choice of a control would draw
 * a duration picker as a plain text field (`DomainTag`).
 */
export const zIsoDuration = z
	.string()
	// The message is a machine code, not a text: the issue of a `.refine` is always `custom`, and
	// whoever turns the issues of zod into the details of an error puts the message straight into
	// the code. The words for a person live in the dictionaries of the interface
	// (`validation.INVALID_DURATION`).
	.refine((val) => isoDurationToMs(val) !== null, ValidationErrorCode.InvalidDuration)
	.transform((val) => msToIsoDuration(isoDurationToMs(val) as number) as IsoDuration)
	.meta({ domain: DomainTag.Duration });

/**
 * The zod schema of an ISO week (IsoWeek).
 *
 * Two codes, as for a calendar date: a wrong form is `INVALID_FORMAT`, and a 53rd week of a year
 * that doesn't have one is `INVALID_WEEK`. They are fixed differently: in the first case the week
 * was written wrong, in the second there will be no such week.
 *
 * A refusal has exactly one code. `abort` on the pattern is required: without it zod runs the
 * check that the week exists after a wrong form too, and `2026-W5` would get both codes (found by a
 * request to an API).
 *
 * The type is written out: without it TypeScript expands the brand of the week in the type of a
 * model that uses the schema, and can't name its unique symbol in the declaration of the model
 * (TS2527).
 */
export const zIsoWeek: z.ZodPipe<z.ZodString, z.ZodTransform<IsoWeek, string>> = z
	.string()
	.regex(ISO_WEEK, { abort: true })
	.refine((val) => isIsoWeek(val), ValidationErrorCode.InvalidWeek)
	.transform((val) => val as IsoWeek);

/**
 * The zod schema of a calendar month (PlainMonth). A wrong form is `INVALID_FORMAT`: a month that
 * matches the pattern and still doesn't exist can't happen.
 *
 * No `format` appears in the JSON Schema, as there is none for a month, so the application's layer
 * of attributes sets the control of the field. The type is written out for the same reason as for
 * the week.
 */
export const zPlainMonth: z.ZodPipe<z.ZodString, z.ZodTransform<PlainMonth, string>> = z
	.string()
	.regex(PLAIN_MONTH)
	.transform((val) => val as PlainMonth);
