import { useTranslation } from "@verstat/i18n";
import { Button, Switch, useOverlayState } from "@verstat/ui";
import { useState } from "react";
import { CodeBlock } from "../../../article/CodeBlock";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { repairsApi, useRepairsState } from "../demo/repairs-api";
import { RepairForm } from "../samples/RepairForm";
import { Root } from "../samples/Root";

/** The form at work, over a server inside the page, with what was sent and what was saved beside it. */
export function FormDemo(): React.ReactElement {
	const { t } = useTranslation("formsForm");
	// What the window is opened with: `null` is a new repair.
	const form = useOverlayState<{ repairId: string | null }>();
	const { repairs, sent, saved } = useRepairsState();
	const [isRefusing, setIsRefusing] = useState(false);

	function refuse(value: boolean): void {
		repairsApi.isRefusing = value;
		setIsRefusing(value);
	}

	return (
		<ShowcasePanel title={t("form.live.title")} lead={t("form.live.lead")} className="space-y-6">
			<div className="flex flex-wrap items-center gap-3">
				<Button onClick={() => form.open({ repairId: null })}>{t("form.live.create")}</Button>
				<Button
					variant="outlined"
					onClick={() => {
						repairsApi.reset();
						refuse(false);
					}}
				>
					{t("form.live.reset")}
				</Button>
				<Switch
					label={t("form.live.refuse")}
					checked={isRefusing}
					fullWidth={false}
					onChange={(value) => refuse(value === true)}
				/>
			</div>

			<ul className="divide-y divide-outline-variant">
				{repairs.map((repair) => (
					<li key={repair.id} className="flex items-center justify-between gap-3 py-2">
						<p className="min-w-0 truncate text-on-surface">
							<span className="font-mono text-on-surface-variant text-sm">{repair.number}</span>{" "}
							{repair.device}
						</p>
						<Button variant="text" size="sm" onClick={() => form.open({ repairId: repair.id })}>
							{t("form.live.edit")}
						</Button>
					</li>
				))}
			</ul>

			<div className="grid gap-4 md:grid-cols-2">
				<CodeBlock
					label={t("form.live.sent")}
					className="max-h-72"
					{...(sent ? { value: sent } : { code: t("form.live.nothing") })}
				/>
				<CodeBlock
					label={t("form.live.saved")}
					className="max-h-72"
					{...(saved ? { value: saved } : { code: t("form.live.nothing") })}
				/>
			</div>

			{form.canRender && (
				<Root>
					<RepairForm
						repairId={form.data?.repairId}
						open={form.isActive}
						onExited={form.onExited}
						onSaved={form.close}
						onClose={form.close}
					/>
				</Root>
			)}
		</ShowcasePanel>
	);
}
