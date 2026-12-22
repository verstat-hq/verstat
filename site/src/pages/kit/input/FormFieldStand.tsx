import { useTranslation } from "@verstat/i18n";
import { FormField, formatErrorMessage } from "@verstat/ui";
import { Fragment, useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { FileInput } from "./form-field/FileInput";
import { FormFieldProbe, type FormFieldSnapshot } from "./form-field/FormFieldProbe";

/** Which files the field of the example offers: it doesn't depend on the language. */
const IMAGE_TYPES = "image/jpeg,image/png";

/** One call of `formatErrorMessage` in the table of examples. */
interface FormatCase {
	name: string;
	input: string | string[] | undefined;
}

/** A value as code would write it. */
function codeOf(value: unknown): string {
	return value === undefined ? "undefined" : JSON.stringify(value);
}

export default function FormFieldStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	// What the control of the showcase read from `useFormField()`.
	const [snapshot, setSnapshot] = useState<FormFieldSnapshot | null>(null);
	// The same of the control without the wrapper: there the hook returns `null`.
	const [bareSnapshot, setBareSnapshot] = useState<FormFieldSnapshot | null>(null);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("formField.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("formField.sample.helperText"),
			},
			{
				name: "errorMessage",
				type: "input",
				label: "errorMessage",
				defaultValue: "",
			},
			{
				name: "id",
				type: "input",
				label: "id",
				defaultValue: "",
			},
			{
				name: "required",
				type: "switch",
				label: "required",
				defaultValue: false,
			},
			{
				name: "disabled",
				type: "switch",
				label: "disabled",
				defaultValue: false,
			},
			{
				name: "fullWidth",
				type: "switch",
				label: "fullWidth",
				defaultValue: true,
			},
		],
		[t],
	);

	const formatCases = useMemo<FormatCase[]>(
		() => [
			{ name: "none", input: undefined },
			{ name: "emptyString", input: "" },
			{ name: "string", input: t("formField.errors.tooLarge") },
			{
				name: "list",
				input: [t("formField.errors.tooLarge"), t("formField.errors.wrongType")],
			},
			{ name: "emptyList", input: [] },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="FormField" lead={t("formField.lead")} component="form-field" />

			<ComponentShowcase
				title="FormField"
				description={t("formField.description")}
				controls={controls}
				renderPreview={(props) => (
					<div className="w-full max-w-sm">
						<FormField
							label={props.label ? String(props.label) : undefined}
							helperText={props.helperText ? String(props.helperText) : undefined}
							errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
							id={props.id ? String(props.id) : undefined}
							required={Boolean(props.required)}
							disabled={Boolean(props.disabled)}
							fullWidth={Boolean(props.fullWidth)}
						>
							<FileInput accept={IMAGE_TYPES} />
							<FormFieldProbe onRead={setSnapshot} />
						</FormField>
					</div>
				)}
				renderValue={() => (snapshot ? { ...snapshot } : {})}
			/>

			<ShowcasePanel
				title={t("formField.examples.title")}
				lead={t("formField.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				{/* 1. A required field with a hint. */}
				<div className="space-y-2">
					<p className="text-xs text-on-surface-variant">
						{t("formField.examples.required.caption")}
					</p>
					<FormField
						label={t("formField.examples.required.label")}
						helperText={t("formField.sample.helperText")}
						required
					>
						<FileInput accept={IMAGE_TYPES} />
					</FormField>
				</div>

				{/* 2. Several errors as an array: the text of the error takes the place of the hint. */}
				<div className="space-y-2">
					<p className="text-xs text-on-surface-variant">
						{t("formField.examples.errors.caption")}
					</p>
					<FormField
						label={t("formField.examples.errors.label")}
						helperText={t("formField.sample.helperText")}
						errorMessage={[t("formField.errors.tooLarge"), t("formField.errors.wrongType")]}
					>
						<FileInput accept={IMAGE_TYPES} />
					</FormField>
				</div>

				{/* 3. The disabled state comes to the control from the context. */}
				<div className="space-y-2">
					<p className="text-xs text-on-surface-variant">
						{t("formField.examples.disabled.caption")}
					</p>
					<FormField
						label={t("formField.examples.disabled.label")}
						helperText={t("formField.examples.disabled.helperText")}
						disabled
					>
						<FileInput accept={IMAGE_TYPES} />
					</FormField>
				</div>

				{/* 4. The same control without the wrapper. */}
				<div className="space-y-2">
					<p className="text-xs text-on-surface-variant">{t("formField.examples.bare.caption")}</p>
					<FileInput accept={IMAGE_TYPES} />
					<FormFieldProbe onRead={setBareSnapshot} />
					<p className="flex flex-wrap items-center gap-2 font-mono text-xs text-on-surface-variant">
						<code>useFormField()</code>
						<span aria-hidden="true">→</span>
						<code className="font-bold text-primary">{codeOf(bareSnapshot)}</code>
					</p>
				</div>
			</ShowcasePanel>

			{/* Bringing the text of an error to a string. */}
			<ShowcasePanel
				title="formatErrorMessage"
				lead={t("formField.format.lead")}
				className="grid grid-cols-1 sm:grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2 font-mono text-sm"
			>
				{formatCases.map((formatCase) => (
					<Fragment key={formatCase.name}>
						<code className="text-on-surface-variant">
							formatErrorMessage({codeOf(formatCase.input)})
						</code>
						<code className="font-bold text-primary">
							{codeOf(formatErrorMessage(formatCase.input))}
						</code>
					</Fragment>
				))}
			</ShowcasePanel>
		</div>
	);
}
