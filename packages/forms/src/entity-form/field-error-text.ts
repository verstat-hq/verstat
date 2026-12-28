import { ValidationErrorCode } from "@verstat/contract";
import { useTranslation } from "@verstat/i18n";
import { ValueErrorCode } from "@verstat/values";
import { useCallback } from "react";
import { formatNumber } from "../format-number.js";
import { isDevelopment } from "../is-development.js";
import type { FieldIssue } from "./check-field.js";
import { ControlKind } from "./control-kind.js";
import type { ResolvedField } from "./types.js";

/**
 * The code of an error and the text under a field. The second argument is the field, when it is
 * known: its own words are taken first, and the common ones are made more exact by it.
 */
export type FieldErrorText = (issue: FieldIssue, field?: ResolvedField) => string;

/** The controls where a value is chosen and not typed: "fill in" doesn't suit them. */
const CHOICE_CONTROLS = new Set<unknown>([
	ControlKind.Date,
	ControlKind.DateTime,
	ControlKind.Duration,
	ControlKind.Color,
	ControlKind.EnumSelect,
	ControlKind.EntitySelect,
]);

const reported = new Set<string>();

/**
 * A code that the package doesn't know: the server is newer than the front end, or the product has
 * one of its own. It tells a person nothing and a developer everything, so the developer gets it.
 */
function reportUnknownCode(code: string, field?: ResolvedField): void {
	if (!isDevelopment() || reported.has(code)) return;
	reported.add(code);
	console.warn(
		`@verstat/forms: the error "${code}"${field ? ` of the field "${field.name}"` : ""} has no words, ` +
			"and a person sees a common phrase. Give it words in errorMessages of the attribute of the field.",
	);
}

/**
 * The texts of the errors of fields, in the language of the interface.
 *
 * **The way is one** for an error found in the browser and for the answer of a server: the words of
 * the field, `errorMessages`; then the common ones of the code; then "check the value".
 *
 * It suits a form without the engine too: `textOf({ code: "INVALID_EMAIL" })`.
 */
export function useFieldErrorText(): FieldErrorText {
	const { t, i18n } = useTranslation("forms");
	const locale = i18n.language;

	return useCallback<FieldErrorText>(
		(issue, field) => {
			const { code, params } = issue;
			const own = field?.attribute.errorMessages?.[code];
			if (own) return own(params);

			const show = (value: unknown): string =>
				typeof value === "number" ? formatNumber(value, locale) : String(value);

			switch (code) {
				case ValidationErrorCode.Required:
					return CHOICE_CONTROLS.has(field?.control)
						? t("validation.requiredChoice")
						: t("validation.required");
				case ValidationErrorCode.TooShort:
					return typeof params?.min === "number"
						? t("validation.minLength", { count: params.min })
						: t("validation.invalidValue");
				case ValidationErrorCode.TooLong:
					return typeof params?.max === "number"
						? t("validation.maxLength", { count: params.max })
						: t("validation.invalidValue");
				case ValidationErrorCode.TooSmall:
					if (params?.min === undefined) return t("validation.tooSmall");
					// The bound of `.positive()` isn't allowed itself. The code doesn't say so; the model does,
					// and the form has the same one as the server.
					return params.min === field?.constraints.exclusiveMin
						? t("validation.moreThan", { min: show(params.min) })
						: t("validation.min", { min: show(params.min) });
				case ValidationErrorCode.TooBig:
					if (params?.max === undefined) return t("validation.tooBig");
					return params.max === field?.constraints.exclusiveMax
						? t("validation.lessThan", { max: show(params.max) })
						: t("validation.max", { max: show(params.max) });
				case ValidationErrorCode.InvalidEmail:
					return t("validation.invalidEmail");
				case ValidationErrorCode.InvalidDate:
					return t("validation.invalidDate");
				case ValidationErrorCode.InvalidDatetime:
					return t("validation.invalidDatetime");
				case ValueErrorCode.InvalidMoney:
					return t("validation.invalidMoney");
				case ValueErrorCode.InvalidDuration:
					return t("validation.invalidDuration");
				case ValueErrorCode.InvalidWeek:
					return t("validation.invalidWeek");
				case ValidationErrorCode.InvalidFormat:
					return field?.control === ControlKind.Phone
						? t("validation.invalidPhone")
						: t("validation.invalidFormat");
				case ValidationErrorCode.InvalidOption:
					return t("validation.invalidOption");
				case ValidationErrorCode.NotMultipleOf:
					return field?.constraints.step === undefined
						? t("validation.invalidValue")
						: t("validation.multipleOf", { step: show(field.constraints.step) });
				case ValidationErrorCode.InvalidType:
					return field?.constraints.integer
						? t("validation.integer")
						: t("validation.invalidValue");
				case ValidationErrorCode.NotFound:
					return t("validation.notFound");
				case ValidationErrorCode.InUse:
					// Not "the record is used": the code comes to a **field** whose value another record has. It is
					// the text under a control, and has to speak of the value.
					return t("validation.inUse");
				// The common dictionary doesn't know the reason of these: the field names it, in
				// `errorMessages`.
				case ValidationErrorCode.InvalidUuid:
				case ValidationErrorCode.InvalidUnion:
				case ValidationErrorCode.UnrecognizedKeys:
				case ValidationErrorCode.Custom:
				case ValidationErrorCode.AlreadyLinked:
				case ValidationErrorCode.DependencyMissing:
				case ValidationErrorCode.MaxPeriodExceeded:
					return t("validation.invalidValue");
				default:
					reportUnknownCode(code, field);
					return t("validation.invalidValue");
			}
		},
		[t, locale],
	);
}
