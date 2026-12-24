import { useTranslation } from "@verstat/i18n";
import {
	Button,
	DialogShell,
	Input,
	type ModalSize,
	pressable,
	useOverlayState,
} from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

/* ================================
 * The sample data
 * ================================ */

interface DemoCandidate {
	id: string;
	name: string;
	fact: string;
}

/** The length of the list: enough for the body of the shell to scroll. */
const CANDIDATE_COUNT = 40;

/* ================================
 * The preview: a choice from a long list, with the search held at the top
 * ================================ */

function DialogShellPreview({ props }: { props: Record<string, unknown> }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const dialog = useOverlayState();
	const [search, setSearch] = useState("");
	const [pickedId, setPickedId] = useState<string | null>(null);

	// The list is built here, not as a constant of the module: the names and the facts depend on the
	// language.
	const candidates = useMemo<DemoCandidate[]>(
		() =>
			Array.from({ length: CANDIDATE_COUNT }, (_, index) => ({
				id: String(index + 1),
				name: t("dialogShell.candidates.name", { number: index + 1 }),
				fact:
					index === 0
						? t("dialogShell.candidates.never")
						: t("dialogShell.candidates.weeksAgo", { count: CANDIDATE_COUNT - index }),
			})),
		[t],
	);

	const visible = useMemo(() => {
		const query = search.trim().toLocaleLowerCase();
		return query
			? candidates.filter((candidate) => candidate.name.toLocaleLowerCase().includes(query))
			: candidates;
	}, [search, candidates]);

	// The identifier is kept, not the candidate itself: the name of the one picked is translated
	// together with the list.
	const picked = candidates.find((candidate) => candidate.id === pickedId);

	return (
		<div className="flex flex-col gap-3 items-center">
			<Button variant="filled" onClick={dialog.open}>
				{t("dialogShell.preview.open")}
			</Button>

			<p className="text-xs text-on-surface-variant">
				{t("dialogShell.preview.hint", { name: picked?.name ?? "—" })}
			</p>

			{dialog.canRender && (
				<DialogShell
					open={dialog.isActive}
					onClose={dialog.close}
					onExited={dialog.onExited}
					title={String(props.title)}
					persistent={props.persistent as boolean}
					modalSize={props.modalSize as ModalSize}
					secondaryAction={
						props.hasSecondaryAction
							? { label: String(props.secondaryLabel), onClick: dialog.close }
							: undefined
					}
				>
					{/* The search sticks: the body of the shell scrolls whole. */}
					<div className="sticky top-0 z-10 bg-surface-container-low pb-3">
						<Input
							value={search}
							onChange={(event) => setSearch(event.target.value)}
							placeholder={t("dialogShell.preview.search")}
							aria-label={t("dialogShell.preview.search")}
						/>
					</div>
					<ul className="space-y-1">
						{visible.map((candidate) => (
							<li key={candidate.id}>
								<button
									type="button"
									{...pressable("item")}
									onClick={() => {
										setPickedId(candidate.id);
										dialog.close();
									}}
									className="flex w-full items-center justify-between rounded-control px-3 py-2 text-left hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
								>
									<span className="text-sm text-on-surface">{candidate.name}</span>
									<span className="text-xs text-on-surface-variant">{candidate.fact}</span>
								</button>
							</li>
						))}
					</ul>
				</DialogShell>
			)}
		</div>
	);
}

/* ================================
 * The stand
 * ================================ */

export default function DialogShellStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("dialogShell.sample.title"),
			},
			{
				name: "persistent",
				type: "switch",
				label: t("dialogShell.controls.persistent"),
				defaultValue: false,
			},
			{
				name: "hasSecondaryAction",
				type: "switch",
				label: "secondaryAction",
				defaultValue: true,
			},
			{
				name: "secondaryLabel",
				type: "input",
				label: "secondaryAction.label",
				defaultValue: t("dialogShell.sample.secondaryLabel"),
			},
			{
				name: "modalSize",
				type: "select",
				label: t("dialogShell.controls.modalSize"),
				options: ["sm", "md", "lg", "xl", "xxl"],
				defaultValue: "md",
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="DialogShell" lead={t("dialogShell.lead")} component="dialog-shell" />

			<ComponentShowcase
				title="DialogShell"
				description={t("dialogShell.description")}
				controls={controls}
				renderPreview={(props) => <DialogShellPreview props={props} />}
			/>
		</div>
	);
}
