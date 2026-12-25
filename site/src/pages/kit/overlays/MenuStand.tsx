import { useTranslation } from "@verstat/i18n";
import {
	Button,
	Card,
	ContextMenu,
	DialogShell,
	IconButton,
	Menu,
	type MenuContent,
	type MenuItems,
	useOverlayState,
} from "@verstat/ui";
import { ChevronDown, Copy, Ellipsis, Pencil, Phone, Printer, Trash2 } from "@verstat/ui/icons";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { LONG_LINK } from "./long-link";

const COLUMNS = ["number", "date", "client", "sum"] as const;
const ORDERS = ["date", "client", "sum"] as const;

/** The menu of one repair, and the name of the item that was chosen last. */
function useRepairMenu(): { menu: MenuContent; last: string | null } {
	const { t } = useTranslation("kitOverlays");
	const [last, setLast] = useState<string | null>(null);
	const act = (label: string) => ({ label, onSelect: () => setLast(label) });

	return {
		last,
		menu: {
			label: t("menu.repair.label"),
			items: [
				{ ...act(t("menu.repair.edit")), icon: Pencil, trailing: "E" },
				{ ...act(t("menu.repair.copy")), icon: Copy },
				{ ...act(t("menu.repair.call")), icon: Phone, caption: "+380 67 123 45 67" },
				{ ...act(t("menu.repair.print")), icon: Printer, disabled: t("menu.repair.printReason") },
				{ items: [{ ...act(t("menu.repair.delete")), icon: Trash2, danger: true }] },
			],
		},
	};
}

function Last({ value }: { value: string | null }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	return (
		<p className="text-body text-on-surface-variant">
			{value ? t("menu.last", { value }) : t("menu.nothing")}
		</p>
	);
}

function Preview({ align, side }: { align: string; side: string }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const { menu, last } = useRepairMenu();

	return (
		<div className="flex flex-col items-center gap-3">
			<Menu
				{...menu}
				align={align as "start" | "center" | "end"}
				side={side as "top" | "bottom"}
				trigger={
					<Button variant="outlined" icon={<ChevronDown className="size-4" />}>
						{t("menu.actions")}
					</Button>
				}
			/>
			<Last value={last} />
		</div>
	);
}

/** A card with a menu by a right click and by its button. */
function RightClick(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const { menu, last } = useRepairMenu();
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="flex max-w-md flex-col gap-3">
			<ContextMenu {...menu} onOpenChange={setIsOpen}>
				<Card variant="outlined" className={isOpen ? "bg-surface-selected" : undefined}>
					<Card.Header
						title={t("menu.repair.label")}
						subtitle={t("menu.context.hint")}
						action={
							<Menu
								{...menu}
								trigger={<IconButton size="sm" icon={Ellipsis} label={t("menu.actions")} />}
							/>
						}
					/>
					<Card.Content>
						<a className="text-primary underline" href="tel:+380671234567">
							{t("menu.context.link")}
						</a>
					</Card.Content>
				</Card>
			</ContextMenu>
			<Last value={last} />
		</div>
	);
}

/** Marks, which leave the menu open, and a choice of one, which closes it. */
function Choice(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [shown, setShown] = useState<readonly string[]>(["number", "date", "sum"]);
	const [order, setOrder] = useState<string>("date");

	const items: MenuItems = [
		{
			label: t("menu.choice.columns"),
			choice: "many",
			items: COLUMNS.map((column) => ({
				label: t(`menu.choice.column.${column}`),
				checked: shown.includes(column),
				disabled: column === "number" && t("menu.choice.always"),
				onSelect: () =>
					setShown((now) =>
						now.includes(column) ? now.filter((item) => item !== column) : [...now, column],
					),
			})),
		},
		{
			label: t("menu.choice.order"),
			choice: "one",
			items: ORDERS.map((column) => ({
				label: t(`menu.choice.column.${column}`),
				checked: order === column,
				onSelect: () => setOrder(column),
			})),
		},
	];

	return (
		<Menu
			label={t("menu.choice.button")}
			items={items}
			align="start"
			trigger={
				<Button variant="outlined">{t("menu.choice.button", { count: shown.length })}</Button>
			}
		/>
	);
}

export default function MenuStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const { menu, last } = useRepairMenu();
	const dialog = useOverlayState();

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "align",
				type: "select",
				label: "align",
				options: ["start", "center", "end"],
				defaultValue: "end",
			},
			{
				name: "side",
				type: "select",
				label: "side",
				options: ["bottom", "top"],
				defaultValue: "bottom",
			},
		],
		[],
	);

	const long: MenuItems = [
		{ label: t("menu.long.word", { link: LONG_LINK }), caption: LONG_LINK, onSelect: () => {} },
		...Array.from({ length: 30 }, (_, index) => ({
			label: t("menu.long.item", { number: index + 1 }),
			onSelect: () => {},
		})),
	];

	return (
		<div className="space-y-8">
			<StandHeader title="Menu" lead={t("menu.lead")} component="menu" />

			<ComponentShowcase
				title="Menu"
				description={t("menu.description")}
				controls={controls}
				renderPreview={(props) => <Preview align={String(props.align)} side={String(props.side)} />}
			/>

			<ShowcasePanel title={t("menu.context.title")} lead={t("menu.context.lead")}>
				<RightClick />
			</ShowcasePanel>

			<ShowcasePanel title={t("menu.choice.title")} lead={t("menu.choice.lead")}>
				<Choice />
			</ShowcasePanel>

			<ShowcasePanel title={t("menu.long.title")} lead={t("menu.long.lead")}>
				<div className="flex flex-wrap gap-2">
					<Menu
						label={t("menu.long.title")}
						items={long}
						align="start"
						trigger={<Button variant="outlined">{t("menu.long.button")}</Button>}
					/>
					<Button variant="outlined" onClick={dialog.open}>
						{t("menu.long.inWindow")}
					</Button>
				</div>
				{dialog.canRender && (
					<DialogShell
						open={dialog.isActive}
						onClose={dialog.close}
						onExited={dialog.onExited}
						title={t("menu.repair.label")}
					>
						<div className="flex flex-wrap items-center gap-3">
							<Menu
								{...menu}
								align="start"
								trigger={<Button variant="outlined">{t("menu.actions")}</Button>}
							/>
							<Menu
								label={t("menu.long.title")}
								items={long}
								align="start"
								trigger={<Button variant="outlined">{t("menu.long.button")}</Button>}
							/>
							<Last value={last} />
						</div>
					</DialogShell>
				)}
			</ShowcasePanel>
		</div>
	);
}
