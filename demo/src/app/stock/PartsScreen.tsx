import { useTranslation } from "@verstat/i18n";
import {
	Alert,
	AlertDescription,
	AlertTitle,
	Badge,
	Button,
	Card,
	cn,
	Input,
	SegmentedControl,
	Table,
	type TableColumn,
	type TableDensity,
	type TableHandle,
	type Tone,
	Tooltip,
	useLayoutMode,
	useScreenOwnsScroll,
} from "@verstat/ui";
import { PackageX, Search, Truck } from "@verstat/ui/icons";
import { useMemo, useRef, useState } from "react";
import { alertVariant, badgeTone, LOOK } from "#kit-look";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Part } from "../data/types";
import { go, patchParams, useRoute } from "../route";
import { PageHeader } from "../shell/PageHeader";
import { PartDialog } from "./PartDialog";

type Level = "gone" | "low" | "enough";

const TONE: Record<Level, Tone> = { gone: "error", low: "warning", enough: "success" };

export function levelOf(part: Part): Level {
	if (part.count === 0) return "gone";
	return part.count < part.min ? "low" : "enough";
}

/** What lies on the shelves, and what has run out. */
export function PartsScreen(): React.ReactElement {
	const { t } = useTranslation("stock");
	const { parts } = useWorkshop();
	const texts = useTexts();
	const isPhone = useLayoutMode() === "mobile";
	const [density, setDensity] = useState<TableDensity | "auto">("auto");
	const [query, setQuery] = useState("");
	const asked = useRoute().params.get("part");
	const table = useRef<TableHandle>(null);

	const words = query.trim().toLocaleLowerCase();
	const rows = parts.filter((part) =>
		`${texts.part(part)} ${part.code}`.toLocaleLowerCase().includes(words),
	);
	const gone = parts.filter((part) => part.count === 0 && part.ordered === 0);
	const worth = parts.reduce((sum, part) => sum + part.count * part.price, 0);

	const columns = useMemo<TableColumn<Part>[]>(
		() => [
			{
				key: "name",
				header: t("part"),
				width: 300,
				grow: 2,
				minWidth: 220,
				pinned: "start",
				format: (part) => texts.part(part),
			},
			{ key: "code", header: t("code"), width: 90 },
			{ key: "shelf", header: t("shelf"), width: 80 },
			{
				key: "level",
				header: t("levelLabel"),
				width: 170,
				render: (part) => (
					<Badge label={t(`level.${levelOf(part)}`)} {...badgeTone(TONE[levelOf(part)])} />
				),
			},
			{
				key: "coming",
				header: t("coming"),
				width: 90,
				render: (part) =>
					part.ordered > 0 ? (
						<Tooltip content={t("comingHint", { count: part.ordered })}>
							<span className="inline-flex items-center gap-1.5 text-on-surface-variant">
								<Truck aria-hidden="true" className="size-4" />
								{part.ordered}
							</span>
						</Tooltip>
					) : null,
			},
			{ key: "count", header: t("count"), width: 90, align: "end" },
			{ key: "min", header: t("min"), width: 90, align: "end" },
			{
				key: "price",
				header: t("price"),
				width: 110,
				align: "end",
				format: (part) => texts.sum(part.price),
			},
		],
		[t, texts],
	);

	const header = (
		<PageHeader
			title={t("title")}
			summary={t("summary", { count: parts.length, sum: texts.sum(worth) })}
		>
			{!isPhone && (
				<Input
					className="w-56"
					fullWidth={false}
					clearable
					value={query}
					onChange={(event) => {
						setQuery(event.target.value);
						table.current?.scrollToTop();
					}}
					placeholder={t("search")}
					aria-label={t("search")}
					leadingIcon={<Search className="size-4" />}
				/>
			)}
		</PageHeader>
	);
	const alert = gone.length > 0 && (
		<Alert variant={alertVariant("error")} icon={<PackageX className="size-4" />}>
			<AlertTitle>{t("goneTitle", { count: gone.length })}</AlertTitle>
			<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
				<span>{gone.map((part) => texts.part(part)).join(", ")}</span>
				<Button size="sm" variant="outlined" onClick={() => go("stock/purchase")}>
					{t("toPurchase")}
				</Button>
			</AlertDescription>
		</Alert>
	);

	return (
		<>
			{isPhone ? (
				<div className="flex flex-col gap-3">
					{header}
					{alert}
					<PartCards parts={rows} />
				</div>
			) : (
				<Desk>
					{header}
					{alert}
					<div className="flex items-center justify-end gap-3">
						<span className={LOOK.caption}>{t("density")}</span>
						<SegmentedControl
							size="sm"
							items={[
								{ value: "auto", label: t("densityAuto") },
								{ value: "standard", label: t("densityStandard") },
								{ value: "compact", label: t("densityCompact") },
							]}
							value={density}
							onChange={setDensity}
						/>
					</div>
					<div className={cn(LOOK.panel, "min-h-0 flex-1 overflow-hidden")}>
						<Table
							aria-label={t("title")}
							rows={rows}
							rowKey="id"
							columns={columns}
							density={density === "auto" ? undefined : density}
							onRowClick={(part) => patchParams({ part: part.id })}
							activeKey={asked}
							handleRef={table}
							totals={{ count: String(rows.reduce((sum, part) => sum + part.count, 0)) }}
						/>
					</div>
				</Desk>
			)}
			<PartDialog />
		</>
	);
}

/** The table scrolls itself, so its screen asks the shell not to. */
function Desk({ children }: { children: React.ReactNode }): React.ReactElement {
	useScreenOwnsScroll();
	return <div className="flex min-h-0 flex-1 flex-col gap-4">{children}</div>;
}

function PartCards({ parts }: { parts: readonly Part[] }): React.ReactElement {
	const { t } = useTranslation("stock");
	const texts = useTexts();

	return (
		<ul className={cn("flex flex-col", LOOK.list)} style={{ gap: LOOK.listGap }}>
			{parts.map((part, index) => (
				<li key={part.id}>
					<Card
						variant="outlined"
						padding="sm"
						interactive
						aria-label={texts.part(part)}
						className={LOOK.listRow(index === parts.length - 1)}
						onClick={() => patchParams({ part: part.id })}
					>
						<div className="flex items-start justify-between gap-3">
							<span className={cn("min-w-0 font-semibold", LOOK.body)}>{texts.part(part)}</span>
							<span className={cn("shrink-0", LOOK.body)}>
								{t("pieces", { count: part.count })}
							</span>
						</div>
						<div className="mt-1.5 flex items-center justify-between gap-3">
							<span className={LOOK.caption}>
								{part.shelf} · {texts.sum(part.price)}
							</span>
							<Badge label={t(`level.${levelOf(part)}`)} {...badgeTone(TONE[levelOf(part)])} />
						</div>
					</Card>
				</li>
			))}
		</ul>
	);
}
