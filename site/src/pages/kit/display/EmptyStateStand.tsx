import { useTranslation } from "@verstat/i18n";
import { Button, EmptyState } from "@verstat/ui";
import {
	ClipboardList,
	Download,
	LockKeyhole,
	PartyPopper,
	Plus,
	RefreshCw,
	SearchX,
} from "@verstat/ui/icons";
import { useEffect, useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { LONG_LINK } from "../overlays/long-link";

const nothing = (): void => undefined;

/** The button goes by being pressed, as "Try again" does: the focus has to stay in the block. */
function FocusExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [state, setState] = useState<"failed" | "loading" | "loaded">("failed");

	useEffect(() => {
		if (state !== "loading") return;
		const answer = setTimeout(() => setState("loaded"), 900);
		return () => clearTimeout(answer);
	}, [state]);

	return (
		<section
			aria-label={t("emptyState.focus.title")}
			className="rounded-control border border-outline-variant"
		>
			{state !== "loaded" ? (
				<EmptyState
					tone="error"
					size="sm"
					title={t("emptyState.failed.title")}
					action={{
						label: t("emptyState.failed.action"),
						onClick: () => setState("loading"),
						loading: state === "loading",
					}}
				/>
			) : (
				<div className="flex flex-wrap items-center justify-center gap-2 p-6 text-body">
					{t("emptyState.focus.loaded")}
					<Button size="sm" variant="outlined" onClick={() => setState("failed")}>
						{t("emptyState.focus.again")}
					</Button>
				</div>
			)}
		</section>
	);
}

export default function EmptyStateStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{ name: "title", type: "input", label: "title", defaultValue: t("emptyState.none.title") },
			{
				name: "description",
				type: "input",
				label: "description",
				defaultValue: t("emptyState.none.text"),
			},
			{ name: "icon", type: "switch", label: "icon", defaultValue: true },
			{
				name: "action",
				type: "input",
				label: "action.label",
				defaultValue: t("emptyState.none.action"),
			},
			{
				name: "secondaryAction",
				type: "input",
				label: "secondaryAction.label",
				defaultValue: t("emptyState.none.secondary"),
			},
			{ name: "loading", type: "switch", label: "action.loading", defaultValue: false },
			{
				name: "tone",
				type: "select",
				label: "tone",
				options: ["neutral", "error"],
				defaultValue: "neutral",
			},
			{ name: "size", type: "select", label: "size", options: ["md", "sm"], defaultValue: "md" },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="EmptyState" lead={t("emptyState.lead")} component="empty-state" />

			<ComponentShowcase
				title="EmptyState"
				description={t("emptyState.description")}
				controls={controls}
				renderPreview={(props) => (
					<EmptyState
						title={String(props.title)}
						description={String(props.description) || undefined}
						icon={props.icon ? ClipboardList : undefined}
						action={
							props.action
								? {
										label: String(props.action),
										icon: Plus,
										onClick: nothing,
										loading: Boolean(props.loading),
									}
								: undefined
						}
						secondaryAction={
							props.secondaryAction
								? { label: String(props.secondaryAction), icon: Download, onClick: nothing }
								: undefined
						}
						tone={props.tone as "neutral" | "error"}
						size={props.size as "sm" | "md"}
					/>
				)}
			/>

			<ShowcasePanel
				title={t("emptyState.cases.title")}
				lead={t("emptyState.cases.lead")}
				className="grid gap-4 md:grid-cols-2"
			>
				<EmptyState
					className="rounded-control border border-outline-variant"
					icon={ClipboardList}
					title={t("emptyState.none.title")}
					description={t("emptyState.none.text")}
					action={{ label: t("emptyState.none.action"), icon: Plus, onClick: nothing }}
				/>
				<EmptyState
					className="rounded-control border border-outline-variant"
					icon={SearchX}
					title={t("emptyState.notFound.title")}
					description={t("emptyState.notFound.text")}
					action={{ label: t("emptyState.notFound.action"), onClick: nothing }}
				/>
				<EmptyState
					className="rounded-control border border-outline-variant"
					tone="error"
					title={t("emptyState.failed.title")}
					description={t("emptyState.failed.text")}
					action={{ label: t("emptyState.failed.action"), icon: RefreshCw, onClick: nothing }}
				/>
				<EmptyState
					className="rounded-control border border-outline-variant"
					icon={LockKeyhole}
					title={t("emptyState.noAccess.title")}
					description={t("emptyState.noAccess.text")}
				/>
				<EmptyState
					className="rounded-control border border-outline-variant"
					size="sm"
					icon={PartyPopper}
					title={t("emptyState.done.title")}
					description={t("emptyState.done.text")}
				/>
				<EmptyState
					className="rounded-control border border-outline-variant"
					size="sm"
					icon={SearchX}
					title={t("emptyState.long.title", { query: LONG_LINK })}
					description={LONG_LINK}
					action={{ label: t("emptyState.long.action"), onClick: nothing }}
				/>
			</ShowcasePanel>

			<ShowcasePanel title={t("emptyState.focus.title")} lead={t("emptyState.focus.lead")}>
				<FocusExample />
			</ShowcasePanel>
		</div>
	);
}
