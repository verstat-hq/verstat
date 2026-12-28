import { useTranslation } from "@verstat/i18n";
import { Badge, formatPhone, useDateFormatter, useMoneyFormatter } from "@verstat/ui";
import { EMPTY_MARK, formatDurationHuman, type Money, type PlainDate } from "@verstat/values";
import { ControlKind } from "../entity-form/control-kind.js";
import type { ResolvedField } from "../entity-form/types.js";
import { formatNumber } from "../format-number.js";

/** The dash is quieter than a value: it is a mark, and mustn't argue with what is filled in. */
export const Empty = (): React.ReactElement => (
	<span className="text-on-surface-variant/70">{EMPTY_MARK}</span>
);

export interface ValueRenderProps {
	field: ResolvedField;
	value: unknown;
}

/**
 * How the value of a field is shown to be read.
 *
 * It is the other side of the controls of a form: there the kind of a control says **what a field is
 * changed with**, and here **how it is read**. Otherwise a phone would be formatted in a form, and
 * stand as a raw string in a preview.
 *
 * It is a `Record<ControlKind, …>`: a kind that is added and has no way to be shown doesn't compile.
 */
const VALUE_RENDERERS: Record<ControlKind, (props: ValueRenderProps) => React.ReactNode> = {
	[ControlKind.Text]: ({ value }) => <PlainText value={value} />,
	[ControlKind.Textarea]: ({ value }) => <PlainText value={value} />,
	[ControlKind.Email]: ({ value }) =>
		typeof value === "string" && value ? (
			<a href={`mailto:${value}`} className="text-primary hover:underline">
				{value}
			</a>
		) : (
			<Empty />
		),
	[ControlKind.Phone]: ({ value }) =>
		typeof value === "string" && value ? (
			<a href={`tel:${value}`} className="text-primary hover:underline">
				{formatPhone(value)}
			</a>
		) : (
			<Empty />
		),
	[ControlKind.Number]: (props) => <NumberValue {...props} />,
	[ControlKind.Slider]: (props) => <NumberValue {...props} />,
	[ControlKind.Money]: ({ value }) => <MoneyValue value={value as Money | null} />,
	[ControlKind.Duration]: ({ value }) => <DurationValue value={value} />,
	[ControlKind.Switch]: ({ value }) => <SwitchValue value={value} />,
	[ControlKind.Date]: ({ value }) => (
		<DateValue value={value as PlainDate | null} withTime={false} />
	),
	[ControlKind.DateTime]: ({ value }) => <DateValue value={value as string | null} withTime />,
	[ControlKind.Color]: ({ value }) =>
		typeof value === "string" && value ? (
			<span className="inline-flex items-center gap-2">
				<span
					className="size-3 rounded-pill border border-outline-variant"
					style={{ backgroundColor: value }}
				/>
				{value}
			</span>
		) : (
			<Empty />
		),
	// One of a list is read as a state and not as a text, so it is a badge. Its label, its icon and its
	// color come from the options of the attribute.
	[ControlKind.EnumSelect]: ({ field, value }) => {
		const option =
			field.attribute.source?.kind === "enum"
				? field.attribute.source.options.find((it) => it.value === value)
				: undefined;
		return option ? (
			<Badge label={option.title} icon={option.icon} tone={option.tone} color={option.color} />
		) : (
			<Empty />
		);
	},
	// A link is shown by the title of the linked record, which the package has nowhere to take from. A
	// raw uuid in its place would be the same as a field of text in place of a select.
	[ControlKind.EntitySelect]: ({ field }) => {
		throw new Error(
			`@verstat/forms: the field "${field.name}" is a link, and only the screen knows its title. ` +
				`Give it inside: <Value name="${field.name}">{title}</Value>.`,
		);
	},
};

/** Show a value: by its kind, and that of a control of the project's own as a text, if it is one. */
export function renderValue(props: ValueRenderProps): React.ReactNode {
	const { field, value } = props;
	if (typeof field.control === "string") return VALUE_RENDERERS[field.control](props);

	if (typeof value === "object" && value !== null) {
		throw new Error(
			`@verstat/forms: there is no way to show the value of the field "${field.name}". ` +
				`Give what to show inside: <Value name="${field.name}">…</Value>.`,
		);
	}
	return typeof value === "boolean" ? <SwitchValue value={value} /> : <PlainText value={value} />;
}

function PlainText({ value }: { value: unknown }): React.ReactNode {
	return value === null || value === undefined || value === "" ? <Empty /> : String(value);
}

function MoneyValue({ value }: { value: Money | null }): React.ReactNode {
	const { formatPrice } = useMoneyFormatter();
	return value ? formatPrice(value) : <Empty />;
}

/** A component, and not a call in the registry: the short names of the units go by the language. */
function DurationValue({ value }: { value: unknown }): React.ReactNode {
	const { locale } = useDateFormatter();
	return typeof value === "string" && value ? formatDurationHuman(value, locale) : <Empty />;
}

/** By a word, and not by a tick and a dash: "no" is an answer, and mustn't look like "not filled in". */
function SwitchValue({ value }: { value: unknown }): React.ReactNode {
	const { t } = useTranslation("forms");
	if (value === null || value === undefined) return <Empty />;
	return value ? t("value.yes") : t("value.no");
}

function NumberValue({ field, value }: ValueRenderProps): React.ReactNode {
	const { locale } = useDateFormatter();
	if (typeof value !== "number") return <PlainText value={value} />;
	const { measure } = field.attribute;
	return `${formatNumber(value, locale)}${measure ? ` ${measure}` : ""}`;
}

function DateValue({
	value,
	withTime,
}: {
	value: string | null;
	withTime: boolean;
}): React.ReactNode {
	const { formatDate, formatDateTime } = useDateFormatter();
	if (!value) return <Empty />;
	return withTime ? formatDateTime(value) : formatDate(value as PlainDate);
}
