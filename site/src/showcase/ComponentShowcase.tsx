import { useTranslation } from "@verstat/i18n";
import { useState } from "react";
import { InlineText } from "../article/InlineText";
import { ControlRenderer } from "./ControlRenderer";
import type { ShowcaseControl } from "./types";
import { ValueDisplay } from "./ValueDisplay";

export type { ShowcaseControl } from "./types";

export interface ComponentShowcaseProps {
	/** The name of the component. */
	title: string;
	/** A short description. Names from code in backticks. */
	description: string;
	/** The settings of the props. */
	controls: ShowcaseControl[];
	/** Draws the component with the current values of the props. */
	renderPreview: (props: Record<string, unknown>) => React.ReactNode;
	/**
	 * What the component gives out: it gets the current values of the props, and returns an object
	 * shown as code. The controls of input and of choice need it.
	 */
	renderValue?: (props: Record<string, unknown>) => Record<string, unknown>;
}

/**
 * The showcase of a stand: the live component, its value and the settings of its props.
 *
 * The values of the settings live here and outlive a change of the language: the set of controls
 * is built again with new labels, while the state is held by the names of the props.
 */
export function ComponentShowcase({
	title,
	description,
	controls,
	renderPreview,
	renderValue,
}: ComponentShowcaseProps): React.ReactElement {
	const { t } = useTranslation("showcase");
	const [values, setValues] = useState<Record<string, unknown>>(() => {
		const initial: Record<string, unknown> = {};
		for (const control of controls) {
			initial[control.name] = control.defaultValue;
		}
		return initial;
	});

	function updateValue(name: string, value: unknown): void {
		setValues((prev) => ({ ...prev, [name]: value }));
	}

	return (
		<div className="border border-outline-variant rounded-container overflow-hidden bg-surface">
			<div className="px-5 py-3 border-b border-outline-variant bg-surface-container-low">
				<h3 className="text-lg font-semibold text-on-surface">{title}</h3>
				<p className="text-sm text-on-surface-variant">
					<InlineText text={description} />
				</p>
			</div>

			<div className="p-6 flex items-center justify-center min-h-[120px] bg-surface-container-lowest">
				{renderPreview(values)}
			</div>

			{renderValue && <ValueDisplay values={renderValue(values)} />}

			{controls.length > 0 && (
				<div className="px-5 py-4 border-t border-outline-variant bg-surface-container-low">
					<p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-3">
						{t("settings")}
					</p>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
						{controls.map((control) => (
							<ControlRenderer
								key={control.name}
								control={control}
								value={values[control.name]}
								onChange={(val) => updateValue(control.name, val)}
							/>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
