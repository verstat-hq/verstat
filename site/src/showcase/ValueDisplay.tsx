import { useTranslation } from "@verstat/i18n";

/** A value as code would write it. */
function formatValue(val: unknown): string {
	if (val === undefined) return "undefined";
	if (val === null) return "null";
	if (typeof val === "string") return `"${val}"`;
	if (typeof val === "boolean" || typeof val === "number") return String(val);
	return JSON.stringify(val, null, 2);
}

/** What the component gives out at this moment, as code. */
export function ValueDisplay({
	values,
}: {
	values: Record<string, unknown>;
}): React.ReactElement | null {
	const { t } = useTranslation("showcase");
	const entries = Object.entries(values);

	if (entries.length === 0) {
		return null;
	}

	return (
		<div className="border-t border-outline-variant bg-surface-container-low px-5 py-3">
			<p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
				{t("value")}
			</p>
			<div className="rounded-control bg-surface-container-highest px-4 py-3 font-mono text-sm text-on-surface overflow-x-auto">
				{entries.map(([key, val]) => (
					<div key={key} className="flex gap-1">
						<span className="text-primary/80">{key}</span>
						<span className="text-outline">:</span>
						<span
							className={
								typeof val === "string"
									? "text-tertiary"
									: typeof val === "boolean"
										? "text-secondary"
										: typeof val === "number"
											? "text-error"
											: "text-on-surface"
							}
						>
							{formatValue(val)}
						</span>
					</div>
				))}
			</div>
		</div>
	);
}
