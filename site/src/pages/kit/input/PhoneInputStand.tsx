import { useTranslation } from "@verstat/i18n";
import { formatPhone, PhoneInput, type PhoneInputMeta } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

function PhoneInputPreview({
	props,
	onMetaChange,
}: {
	props: Record<string, unknown>;
	onMetaChange: (meta: { val: string; meta: PhoneInputMeta }) => void;
}): React.ReactElement {
	const [phone, setPhone] = useState("+380671234567");

	const handleChange = (val: string, meta: PhoneInputMeta): void => {
		setPhone(val);
		onMetaChange({ val, meta });
	};

	return (
		<div className="w-full max-w-sm">
			<PhoneInput
				label={String(props.label)}
				placeholder={props.placeholder ? String(props.placeholder) : undefined}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
				variant={props.variant as "outlined" | "filled"}
				size={props.size as "sm" | "md" | "lg"}
				required={props.required as boolean}
				disabled={props.disabled as boolean}
				fullWidth={props.fullWidth as boolean}
				value={phone}
				onChange={handleChange}
			/>
		</div>
	);
}

export default function PhoneInputStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [phoneState, setPhoneState] = useState<{ val: string; meta: PhoneInputMeta }>({
		val: "+380671234567",
		meta: { isValid: true, country: "UA" },
	});

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("phoneInput.sample.label"),
			},
			{
				name: "placeholder",
				type: "input",
				label: "placeholder",
				defaultValue: "",
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("phoneInput.sample.helperText"),
			},
			{
				name: "errorMessage",
				type: "input",
				label: "errorMessage",
				defaultValue: "",
			},
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["outlined", "filled"],
				defaultValue: "outlined",
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
			{
				name: "required",
				type: "switch",
				label: "required",
				defaultValue: true,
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

	return (
		<div className="space-y-8">
			<StandHeader title="PhoneInput" lead={t("phoneInput.lead")} component="phone-input" />

			<ComponentShowcase
				title="PhoneInput"
				description={t("phoneInput.description")}
				controls={controls}
				renderPreview={(props) => <PhoneInputPreview props={props} onMetaChange={setPhoneState} />}
				renderValue={() => ({
					value: phoneState.val,
					"formatPhone(value)": formatPhone(phoneState.val),
					isValid: phoneState.meta.isValid,
					country: phoneState.meta.country,
				})}
			/>
		</div>
	);
}
