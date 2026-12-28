// The value types of Verstat: what a value is, the schema that checks it, and the functions that
// count and format it. The same code runs on a server and in a browser, and knows no entity of a
// product, and no market: the time zone, the language and the currency come from the caller.
//
// The zod schemas live in modules of their own, apart from the functions (`date-schemas.ts`,
// `money-schemas.ts`, `semantic-period-schemas.ts`): a bundler keeps the calls at the top of any
// module it takes something from, so a front end that only formats a date would bundle zod.

export { DomainTag } from "./enums/domain-tag.js";
export { ValueErrorCode } from "./enums/errors.js";
export type {
	IsoDateTime,
	IsoDuration,
	IsoWeek,
	PlainDate,
	PlainMonth,
	TimeString,
} from "./types/date.js";
export {
	toIsoDateTime,
	toIsoDuration,
	toIsoWeek,
	toPlainDate,
	toPlainMonth,
	toTimeString,
} from "./types/date.js";
export type { Money } from "./types/money.js";
export { toMoney } from "./types/money.js";
export { zHexColor } from "./utils/color.js";
export {
	addDaysToPlainDate,
	addIsoWeeks,
	addMonthsToPlainMonth,
	type DurationLocale,
	type DurationUnitLabels,
	dayRangeToUtc,
	diffIsoWeeks,
	durationUnitLabels,
	endOfDayUtc,
	formatDurationHuman,
	formatTimeHHmm,
	isIsoWeek,
	isoDurationToMs,
	isoWeekOfPlainDate,
	isoWeekStart,
	isoWeeksBetween,
	monthOfPlainDate,
	msToIsoDuration,
	plainMonthsBetween,
	startOfDayUtc,
	todayInZone,
	utcToZonedParts,
	WEEK_STARTS_ON,
	zonedWallTimeToUtc,
} from "./utils/date.js";
export {
	type DateFormatPreset,
	type FormatDateOptions,
	formatDateInZone,
} from "./utils/date-formatter.js";
export {
	zIsoDateTime,
	zIsoDuration,
	zIsoWeek,
	zPlainDate,
	zPlainMonth,
	zTimeString,
} from "./utils/date-schemas.js";
export { EMPTY_MARK } from "./utils/empty-mark.js";
export {
	type SupportedCountry,
	type SupportedCurrency,
	type SupportedTimezone,
	zCountryCode,
	zCurrencyCode,
	zTimeZone,
} from "./utils/markets.js";
export { zWeightKg } from "./utils/measures.js";
export {
	addMoney,
	type FormatMoneyOptions,
	formatMoney,
	minorToMoney,
	moneyToMinor,
	multiplyMoney,
	subtractMoney,
	sumMoney,
} from "./utils/money.js";
export { zPrice } from "./utils/money-schemas.js";
export { zPhoneNumber } from "./utils/phone.js";
export {
	isSemanticPeriod,
	type PlainDateRange,
	SEMANTIC_PERIODS,
	SemanticPeriod,
	semanticPeriodDays,
	semanticPeriodToUtc,
} from "./utils/semantic-period.js";
export { zSemanticPeriod } from "./utils/semantic-period-schemas.js";
