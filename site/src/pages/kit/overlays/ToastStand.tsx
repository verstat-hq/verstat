import { useTranslation } from "@verstat/i18n";
import { Button, DialogShell, type ToastTone, useOverlayState, useToast } from "@verstat/ui";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { LONG_LINK } from "./long-link";

/** The time of a pretended work, ms. */
const WORK = 2_000;

/**
 * The preview of the showcase. No provider is put here: one already stands above the whole site, as a
 * product puts it.
 */
function Preview({ props }: { props: Record<string, unknown> }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const toast = useToast();
	const tone = String(props.tone);
	const seconds = String(props.duration);

	return (
		<Button
			variant="filled"
			onClick={() =>
				toast({
					text: String(props.text),
					action: props.action
						? { label: String(props.action), onSelect: () => toast(t("toast.undone")) }
						: undefined,
					tone: tone === "none" ? undefined : (tone as ToastTone),
					duration: seconds === "auto" ? undefined : Number(seconds) * 1_000,
					timer: Boolean(props.timer),
				})
			}
		>
			{t("toast.show")}
		</Button>
	);
}

export default function ToastStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const toast = useToast();
	const dialog = useOverlayState();
	const undo = { label: t("toast.undo"), onSelect: () => toast(t("toast.undone")) };

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "text", type: "input", label: "text", defaultValue: t("toast.sample.text") },
			{ name: "action", type: "input", label: "action", defaultValue: t("toast.undo") },
			{
				name: "tone",
				type: "select",
				label: "tone",
				options: ["none", "success", "error"],
				defaultValue: "none",
			},
			{
				name: "duration",
				type: "select",
				label: t("toast.seconds"),
				options: ["auto", "3", "4", "20"],
				defaultValue: "auto",
			},
			{ name: "timer", type: "switch", label: "timer", defaultValue: true },
		],
		[t],
	);

	function work(fails: boolean): void {
		const message = toast({ text: t("toast.work.going"), loading: true });
		setTimeout(() => {
			message.update(
				fails
					? {
							text: t("toast.work.failed"),
							tone: "error",
							action: { label: t("toast.work.again"), onSelect: () => work(false) },
						}
					: { text: t("toast.work.ready"), tone: "success" },
			);
		}, WORK);
	}

	return (
		<div className="space-y-8">
			<StandHeader title="Toast" lead={t("toast.lead")} component="toast" />

			<ComponentShowcase
				title="Toast"
				description={t("toast.description")}
				controls={controls}
				renderPreview={(props) => <Preview props={props} />}
			/>

			<ShowcasePanel title={t("toast.work.title")} lead={t("toast.work.lead")}>
				<div className="flex flex-wrap gap-2">
					<Button variant="outlined" onClick={() => work(false)}>
						{t("toast.work.succeed")}
					</Button>
					<Button variant="outlined" onClick={() => work(true)}>
						{t("toast.work.fail")}
					</Button>
				</div>
			</ShowcasePanel>

			<ShowcasePanel title={t("toast.several.title")} lead={t("toast.several.lead")}>
				<div className="flex flex-wrap gap-2">
					<Button
						variant="outlined"
						onClick={() => {
							for (const number of [1041, 1042, 1043, 1044]) {
								toast({ text: t("toast.several.text", { number }), action: undo });
							}
						}}
					>
						{t("toast.several.button")}
					</Button>
					<Button
						variant="outlined"
						onClick={() =>
							toast({ text: t("toast.several.longText", { link: LONG_LINK }), action: undo })
						}
					>
						{t("toast.several.long")}
					</Button>
				</div>
			</ShowcasePanel>

			<ShowcasePanel title={t("toast.window.title")} lead={t("toast.window.lead")}>
				<Button variant="outlined" onClick={dialog.open}>
					{t("toast.window.button")}
				</Button>
				{dialog.canRender && (
					<DialogShell
						open={dialog.isActive}
						onClose={dialog.close}
						onExited={dialog.onExited}
						title={t("toast.window.title")}
						primaryAction={{
							label: t("toast.show"),
							onClick: () => toast({ text: t("toast.sample.text"), action: undo, timer: true }),
						}}
						secondaryAction={{ label: t("toast.window.close"), onClick: dialog.close }}
					>
						<p className="text-body text-on-surface-variant">{t("toast.window.text")}</p>
					</DialogShell>
				)}
			</ShowcasePanel>
		</div>
	);
}
