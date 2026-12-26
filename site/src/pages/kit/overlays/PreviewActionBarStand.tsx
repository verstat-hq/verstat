import { useTranslation } from "@verstat/i18n";
import { cn, type PreviewAction, PreviewActionBar, useConfirm } from "@verstat/ui";
import {
	CircleCheck,
	Link2,
	type LucideIcon,
	MessageSquare,
	Pencil,
	Phone,
	Printer,
	Trash2,
	UserRound,
} from "@verstat/ui/icons";
import { useMemo, useRef, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/** The actions of the stand. Each has its own label and icon; the example sets the rest. */
type ActionId = "edit" | "print" | "link" | "call" | "note" | "assign" | "close" | "delete";

const ACTION_ICONS: Record<ActionId, LucideIcon> = {
	edit: Pencil,
	print: Printer,
	link: Link2,
	call: Phone,
	note: MessageSquare,
	assign: UserRound,
	close: CircleCheck,
	delete: Trash2,
};

function isActionId(id: string): id is ActionId {
	return id in ACTION_ICONS;
}

/** The ordinary actions of the showcase, in the order the setting adds them. */
const SHOWCASE_ORDER: ActionId[] = ["edit", "print", "link", "call", "note", "assign"];

/** The frame around the bar: the bar has its padding at the top, the place it is put in gives the rest. */
const FRAME = "rounded-container border border-outline-variant bg-surface px-4 pb-3";

/** What the bar of the showcase gave to `onSelect` last. */
interface PickedAction {
	id: string;
	kind: PreviewAction["kind"];
}

/**
 * An entry of the log of the examples. It keeps the action and the outcome, not a ready line: the
 * line is made as it is drawn, and outlives a change of the language.
 */
interface LogEntry {
	id: number;
	action: ActionId;
	ran: boolean;
}

export default function PreviewActionBarStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const confirm = useConfirm();

	// The showcase: what came to the `onSelect` of the bar, and how many times the action's own
	// `onSelect` was called.
	const [picked, setPicked] = useState<PickedAction | null>(null);
	const [barCalls, setBarCalls] = useState(0);
	const [actionCalls, setActionCalls] = useState(0);

	// The examples: the log of the outcomes.
	const [log, setLog] = useState<LogEntry[]>([]);
	const nextId = useRef(0);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "firstLabel",
				type: "input",
				label: t("previewActionBar.controls.firstLabel"),
				defaultValue: t("previewActionBar.actions.edit"),
			},
			{
				name: "firstKind",
				type: "select",
				label: t("previewActionBar.controls.firstKind"),
				options: ["normal", "primary"],
				defaultValue: "primary",
			},
			{
				name: "actionCount",
				type: "number",
				label: t("previewActionBar.controls.actionCount"),
				defaultValue: 4,
			},
			{
				name: "withDestructive",
				type: "switch",
				label: t("previewActionBar.controls.withDestructive"),
				defaultValue: true,
			},
			{
				name: "firstDisabled",
				type: "switch",
				label: t("previewActionBar.controls.firstDisabled"),
				defaultValue: false,
			},
			{
				name: "firstLoading",
				type: "switch",
				label: t("previewActionBar.controls.firstLoading"),
				defaultValue: false,
			},
		],
		[t],
	);

	function actionLabel(id: ActionId): string {
		switch (id) {
			case "edit":
				return t("previewActionBar.actions.edit");
			case "print":
				return t("previewActionBar.actions.print");
			case "link":
				return t("previewActionBar.actions.link");
			case "call":
				return t("previewActionBar.actions.call");
			case "note":
				return t("previewActionBar.actions.note");
			case "assign":
				return t("previewActionBar.actions.assign");
			case "close":
				return t("previewActionBar.actions.close");
			case "delete":
				return t("previewActionBar.actions.delete");
		}
	}

	/* --------------------------------
	 * The showcase
	 * -------------------------------- */

	function showcaseActions(props: Record<string, unknown>): PreviewAction[] {
		const count = Math.max(0, Math.min(SHOWCASE_ORDER.length, Number(props.actionCount) || 0));
		// The bar doesn't call the action's own `onSelect`: the counter shows that.
		const onSelect = (): void => setActionCalls((calls) => calls + 1);

		const actions = SHOWCASE_ORDER.slice(0, count).map(
			(id, index): PreviewAction =>
				index === 0
					? {
							id,
							label: String(props.firstLabel),
							icon: ACTION_ICONS[id],
							kind: props.firstKind as "normal" | "primary",
							disabled: Boolean(props.firstDisabled) && t("previewActionBar.reason"),
							loading: Boolean(props.firstLoading),
							onSelect,
						}
					: { id, label: actionLabel(id), icon: ACTION_ICONS[id], kind: "normal", onSelect },
		);

		if (props.withDestructive) {
			actions.push({
				id: "delete",
				label: actionLabel("delete"),
				icon: ACTION_ICONS.delete,
				kind: "destructive",
				onSelect,
			});
		}

		return actions;
	}

	/* --------------------------------
	 * The examples: the confirmation and the log
	 * -------------------------------- */

	/**
	 * An entry gets its number when it appears, not its position when drawn: a new one goes first and
	 * shifts the rest.
	 */
	function note(action: ActionId, ran: boolean): void {
		nextId.current += 1;
		setLog((prev) => [{ id: nextId.current, action, ran }, ...prev].slice(0, 5));
	}

	function exampleAction(id: ActionId, extra?: Partial<PreviewAction>): PreviewAction {
		return {
			id,
			label: actionLabel(id),
			icon: ACTION_ICONS[id],
			onSelect: () => note(id, true),
			...extra,
		};
	}

	/**
	 * What the shell of a preview does with a choice: a destructive action and an action with a
	 * `confirm` text ask first, the rest run at once; so does one that says `confirm: false`.
	 */
	async function select(action: PreviewAction): Promise<void> {
		if (action.confirm === false || (action.kind !== "destructive" && !action.confirm)) {
			action.onSelect();
			return;
		}

		const agreed = await confirm({
			title: action.confirm ?? t("previewActionBar.confirm.generic"),
			confirmLabel: action.label,
			tone: action.kind === "destructive" ? "danger" : "neutral",
		});

		if (agreed) action.onSelect();
		else if (isActionId(action.id)) note(action.id, false);
	}

	const pairActions: PreviewAction[] = [
		exampleAction("edit", { kind: "primary" }),
		exampleAction("print"),
	];

	const confirmActions: PreviewAction[] = [
		exampleAction("edit"),
		exampleAction("close", { confirm: t("previewActionBar.confirm.close") }),
		exampleAction("delete", { kind: "destructive" }),
	];

	const overflowActions: PreviewAction[] = [
		exampleAction("edit"),
		exampleAction("print", { disabled: t("previewActionBar.reason") }),
		exampleAction("link", { loading: true }),
		exampleAction("call"),
		exampleAction("note", { disabled: t("previewActionBar.reason") }),
		exampleAction("assign", { loading: true }),
		exampleAction("delete", { kind: "destructive" }),
	];

	return (
		<div className="space-y-8">
			<StandHeader
				title="PreviewActionBar"
				lead={t("previewActionBar.lead")}
				component="preview-action-bar"
			/>

			{/* The live showcase */}
			<ComponentShowcase
				title="PreviewActionBar"
				description={t("previewActionBar.description")}
				controls={controls}
				renderPreview={(props) => (
					<div className={cn("w-full max-w-md", FRAME)}>
						<PreviewActionBar
							actions={showcaseActions(props)}
							onSelect={(action) => {
								setPicked({ id: action.id, kind: action.kind });
								setBarCalls((calls) => calls + 1);
							}}
						/>
					</div>
				)}
				renderValue={() => ({
					actionId: picked ? picked.id : null,
					actionKind: picked ? picked.kind : null,
					onSelectCalls: barCalls,
					actionOnSelectCalls: actionCalls,
				})}
			/>

			{/* Ready sets of actions: a choice is handled as the shell of a preview handles it */}
			<ShowcasePanel
				title={t("previewActionBar.examples.title")}
				lead={t("previewActionBar.examples.lead")}
				className="space-y-6"
			>
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					{/* 1. No menu: nothing to hide */}
					<div className="space-y-2">
						<p className="text-xs text-on-surface-variant">{t("previewActionBar.examples.pair")}</p>
						<div className={FRAME}>
							<PreviewActionBar actions={pairActions} onSelect={(action) => void select(action)} />
						</div>
					</div>

					{/* 2. The destructive one is in the menu, though the row has room */}
					<div className="space-y-2">
						<p className="text-xs text-on-surface-variant">
							{t("previewActionBar.examples.confirm")}
						</p>
						<div className={FRAME}>
							<PreviewActionBar
								actions={confirmActions}
								onSelect={(action) => void select(action)}
							/>
						</div>
					</div>

					{/* 3. The row overflows; `loading` and `disabled` in the row and in the menu */}
					<div className="space-y-2 lg:col-span-2">
						<p className="text-xs text-on-surface-variant">
							{t("previewActionBar.examples.overflow")}
						</p>
						<div className={FRAME}>
							<PreviewActionBar
								actions={overflowActions}
								onSelect={(action) => void select(action)}
							/>
						</div>
					</div>
				</div>

				{log.length > 0 ? (
					<ul className="text-sm text-on-surface-variant space-y-1">
						{log.map((entry) => (
							<li key={entry.id}>
								{entry.ran
									? t("previewActionBar.examples.ran", { label: actionLabel(entry.action) })
									: t("previewActionBar.examples.declined", { label: actionLabel(entry.action) })}
							</li>
						))}
					</ul>
				) : (
					<p className="text-sm text-on-surface-variant">
						{t("previewActionBar.examples.emptyLog")}
					</p>
				)}
			</ShowcasePanel>
		</div>
	);
}
