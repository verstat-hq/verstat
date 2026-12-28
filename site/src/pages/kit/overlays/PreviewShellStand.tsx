import { useTranslation } from "@verstat/i18n";
import {
	Badge,
	Button,
	type PreviewAction,
	PreviewSection,
	PreviewShell,
	useOverlayState,
	usePreviewContext,
} from "@verstat/ui";
import { CircleCheck, Link2, Pencil, Trash2 } from "@verstat/ui/icons";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/**
 * The states of the shell on the showcase. Named by the props that turn them on (`isLoading`,
 * `isRefreshing`, `notFound`, `error`); `ready` is none of them.
 */
const PREVIEW_STATES = ["ready", "isLoading", "isRefreshing", "notFound", "error"];

/** What the content of a preview sees: `changed()` and `close()` from the context of the shell. */
function ContextDemo(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const { changed, close } = usePreviewContext();
	const [count, setCount] = useState(0);

	return (
		<div className="flex flex-wrap items-center gap-2">
			<Button
				size="sm"
				variant="outlined"
				onClick={() => {
					setCount((c) => c + 1);
					changed();
				}}
			>
				{t("previewShell.context.changed", { times: count })}
			</Button>
			<Button size="sm" variant="text" onClick={close}>
				close()
			</Button>
		</div>
	);
}

function PreviewShellPreview({ props }: { props: Record<string, unknown> }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const preview = useOverlayState();
	const [changedCount, setChangedCount] = useState(0);

	const state = String(props.state);
	const count = Math.max(0, Math.min(5, Number(props.actionCount) || 0));

	const actions: PreviewAction[] = [
		...Array.from({ length: count }, (_, i) => ({
			id: `action-${i}`,
			label:
				i === 0
					? t("previewShell.actions.edit")
					: t("previewShell.actions.generic", { number: i + 1 }),
			icon: i === 0 ? Pencil : Link2,
			onSelect: () => undefined,
		})),
		{
			id: "delete",
			label: t("previewShell.actions.delete"),
			icon: Trash2,
			kind: "destructive" as const,
			confirm: t("previewShell.actions.deleteConfirm"),
			onSelect: preview.close,
		},
	];

	return (
		<div className="flex flex-col gap-3 items-center">
			<Button variant="filled" onClick={preview.open}>
				{t("previewShell.preview.open")}
			</Button>
			<p className="text-xs text-on-surface-variant">
				{t("previewShell.preview.hint", { times: changedCount })}
			</p>

			{preview.canRender && (
				<PreviewShell
					open={preview.isActive}
					onClose={preview.close}
					onExited={preview.onExited}
					onChanged={() => setChangedCount((c) => c + 1)}
					title={String(props.title)}
					subtitle={
						<Badge
							label={t("previewShell.preview.status")}
							icon={CircleCheck}
							color="text-success"
						/>
					}
					isLoading={state === "isLoading"}
					isRefreshing={state === "isRefreshing"}
					notFound={state === "notFound"}
					error={state === "error" ? { message: t("previewShell.preview.loadError") } : null}
					onRetry={() => undefined}
					passportHref={props.withPassport ? "#passport" : undefined}
					actions={actions}
				>
					<PreviewSection title={t("previewShell.preview.general")}>
						<dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 items-baseline">
							<dt className="text-xs text-on-surface-variant">
								{t("previewShell.preview.position")}
							</dt>
							<dd className="text-sm text-on-surface text-right">
								{t("previewShell.preview.positionValue")}
							</dd>
							<dt className="text-xs text-on-surface-variant">{t("previewShell.preview.phone")}</dt>
							<dd className="text-sm text-on-surface text-right">+380 67 123 45 67</dd>
						</dl>
					</PreviewSection>

					<PreviewSection title={t("previewShell.preview.context")}>
						<ContextDemo />
					</PreviewSection>
				</PreviewShell>
			)}
		</div>
	);
}

export default function PreviewShellStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("previewShell.sample.title"),
			},
			{
				name: "state",
				type: "select",
				label: t("previewShell.controls.state"),
				options: PREVIEW_STATES,
				defaultValue: "ready",
			},
			{
				name: "actionCount",
				type: "number",
				label: t("previewShell.controls.actionCount"),
				defaultValue: 2,
			},
			{
				name: "withPassport",
				type: "switch",
				label: t("previewShell.controls.withPassport"),
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="PreviewShell" lead={t("previewShell.lead")} component="preview-shell" />

			<ComponentShowcase
				title="PreviewShell"
				description={t("previewShell.description")}
				controls={controls}
				renderPreview={(props) => <PreviewShellPreview props={props} />}
			/>

			<ShowcasePanel title={t("previewShell.checklist.title")}>
				<ul className="space-y-2 text-sm text-on-surface-variant list-disc list-inside">
					<li>{t("previewShell.checklist.overflow")}</li>
					<li>{t("previewShell.checklist.destructive")}</li>
					<li>{t("previewShell.checklist.refreshing")}</li>
					<li>{t("previewShell.checklist.notFound")}</li>
					<li>{t("previewShell.checklist.changed")}</li>
				</ul>
			</ShowcasePanel>
		</div>
	);
}
