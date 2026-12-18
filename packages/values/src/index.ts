// The value types of Verstat: what a value is, the schema that checks it, and the functions that
// count and format it. The same code runs on a server and in a browser, and knows no entity of a
// product, and no market: the time zone, the language and the currency come from the caller.

export { DomainTag } from "./enums/domain-tag.js";
export { ValidationErrorCode } from "./enums/errors.js";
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
	zIsoDateTime,
	zIsoDuration,
	zIsoWeek,
	zonedWallTimeToUtc,
	zPlainDate,
	zPlainMonth,
	zTimeString,
} from "./utils/date.js";
export {
	type DateFormatPreset,
	type FormatDateOptions,
	formatDateInZone,
} from "./utils/date-formatter.js";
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
	zPrice,
} from "./utils/money.js";
export { zPhoneNumber } from "./utils/phone.js";
export {
	isSemanticPeriod,
	type PlainDateRange,
	SEMANTIC_PERIODS,
	SemanticPeriod,
	semanticPeriodDays,
	semanticPeriodToUtc,
	zSemanticPeriod,
} from "./utils/semantic-period.js";
