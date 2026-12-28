import { useTranslation } from "@verstat/i18n";
import {
	Badge,
	Button,
	Card,
	ContextMenu,
	Count,
	cn,
	EmptyState,
	formatPhone,
	Input,
	LoadingBar,
	type RowGroup,
	SegmentedControl,
	Skeleton,
	SkeletonGroup,
	useLayoutMode,
	useScreenReachesBottom,
	VirtualList,
} from "@verstat/ui";
import { Building2, Search, SearchX, UserPlus, Users } from "@verstat/ui/icons";
import { useMemo, useState } from "react";
import { type Records, useRecords } from "../data/records";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Client } from "../data/types";
import { LOOK } from "../look";
import { MoveDialog } from "../orders/MoveDialog";
import { OrderPreview } from "../orders/OrderPreview";
import { patchParams, useRoute } from "../route";
import { PageHeader } from "../shell/PageHeader";
import { ClientForm } from "./ClientForm";
import { ClientMenu, useClientMenu } from "./ClientMenu";
import { ClientPreview } from "./ClientPreview";
import { CARDS, ClientCardsSkeleton, ClientRowSkeleton } from "./ClientsSkeleton";

/** How many orders make a client a regular one. */
const REGULAR = 3;

type Kind = "all" | "regular" | "business";

interface Row extends Client {
	title: string;
	orders: number;
}

export function ClientsScreen(): React.ReactElement {
	const { t } = useTranslation(["clients", "common"]);
	const { clients, orders } = useWorkshop();
	const texts = useTexts();
	const isPhone = useLayoutMode() === "mobile";
	const kind = (useRoute().params.get("kind") as Kind | null) ?? "all";
	const [query, setQuery] = useState("");
	const records = useRecords("clients");
	useScreenReachesBottom();

	const all = useMemo<Row[]>(
		() =>
			clients
				.map((client) => ({
					...client,
					title: texts.client(client),
					orders: orders.filter((order) => order.clientId === client.id).length,
				}))
				.sort((a, b) => a.title.localeCompare(b.title)),
		[clients, orders, texts],
	);
	const isOf = (row: Row, value: Kind) =>
		value === "all" || (value === "regular" ? row.orders >= REGULAR : row.kind === "business");
	const words = query.trim().toLocaleLowerCase();
	const found = all.filter(
		(row) =>
			isOf(row, kind) &&
			// The phone in both forms: as it is shown, and in digits alone.
			`${row.title} ${row.phone} ${formatPhone(row.phone)} ${texts.address(row)}`
				.toLocaleLowerCase()
				.includes(words),
	);

	const rows = records.hasRows ? found : [];

	const kinds = (["all", "regular", "business"] as const).map((id) => ({
		value: id,
		label: t(`kind.${id}`),
		count: records.hasRows ? all.filter((row) => isOf(row, id)).length : undefined,
	}));

	const nothing = records.isFailed ? (
		<EmptyState
			tone="error"
			title={t("failedTitle")}
			description={t("common:failedText")}
			action={{ label: t("common:retry"), onClick: records.retry }}
		/>
	) : (
		<EmptyState
			icon={SearchX}
			title={t("notFoundTitle")}
			description={query ? t("notFoundText", { query }) : undefined}
			action={
				query
					? { label: t("common:clearSearch"), onClick: () => setQuery("") }
					: { label: t("showAll"), onClick: () => patchParams({ kind: null }) }
			}
		/>
	);

	return (
		<div className="flex flex-1 flex-col gap-4 pb-4">
			<PageHeader
				title={t("title")}
				summary={
					records.isFirst ? (
						<SkeletonGroup>
							<Skeleton className="w-40" />
						</SkeletonGroup>
					) : records.hasRows ? (
						t("summary", { count: clients.length })
					) : undefined
				}
			>
				<Button icon={<UserPlus className="size-4" />} onClick={() => patchParams({ add: "1" })}>
					{t("add")}
				</Button>
			</PageHeader>
			{records.isEmpty ? (
				<div className={cn(LOOK.panel, "flex flex-1 items-center justify-center pb-10")}>
					<EmptyState
						icon={Users}
						title={t("noneTitle")}
						description={t("noneText")}
						action={{ label: t("add"), icon: UserPlus, onClick: () => patchParams({ add: "1" }) }}
					/>
				</div>
			) : (
				<>
					<div className="flex flex-wrap items-center gap-3">
						<div className="w-full sm:w-auto">
							<SegmentedControl
								aria-label={t("who")}
								items={kinds}
								itemCount="count"
								value={kind}
								onChange={(value) => patchParams({ kind: value === "all" ? null : value })}
							/>
						</div>
						<div className="w-full sm:ml-auto sm:w-64">
							<Input
								clearable
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder={t("search")}
								aria-label={t("search")}
								leadingIcon={<Search className="size-4" />}
							/>
						</div>
					</div>
					{!records.isFirst && rows.length === 0 ? (
						<div className={cn(LOOK.panel, "py-4")}>{nothing}</div>
					) : isPhone ? (
						<PhoneClients rows={rows} records={records} />
					) : (
						<ClientCards rows={rows} records={records} />
					)}
				</>
			)}
			<ClientPreview />
			<ClientForm />
			<OrderPreview />
			<MoveDialog />
		</div>
	);
}

function Avatar({ row }: { row: Row }): React.ReactElement {
	const letters = row.title
		.replace(/[«»№\d]/g, "")
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0).toLocaleUpperCase())
		.join("");
	return (
		<span
			aria-hidden="true"
			className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-secondary-container font-semibold text-on-secondary-container text-sm"
		>
			{row.kind === "business" ? <Building2 className="size-5" /> : letters}
		</span>
	);
}

function Marks({ row }: { row: Row }): React.ReactElement | null {
	const { t } = useTranslation("clients");
	if (row.kind === "business") return <Badge label={t("business")} tone="info" />;
	if (row.orders >= REGULAR) return <Badge label={t("regular")} tone="success" />;
	return null;
}

function ClientCards({ rows, records }: { rows: Row[]; records: Records }): React.ReactElement {
	const { t } = useTranslation("clients");
	const texts = useTexts();
	const menuOf = useClientMenu();

	if (records.isFirst) return <ClientCardsSkeleton />;
	return (
		<ul className={cn("relative", CARDS)} aria-busy={records.isAgain || undefined}>
			{records.isAgain && (
				<li aria-hidden="true" className="absolute inset-x-0 -top-2.5">
					<LoadingBar className="rounded-pill" />
				</li>
			)}
			{rows.map((row) => (
				<ContextMenu key={row.id} {...menuOf(row)}>
					<li>
						<Card interactive className="h-full" onClick={() => patchParams({ client: row.id })}>
							<Card.Header
								title={row.title}
								subtitle={texts.address(row)}
								avatar={<Avatar row={row} />}
								action={<ClientMenu client={row} />}
							/>
							<Card.Footer align="between">
								<span className={LOOK.caption}>
									{t("ordersOf")}
									<Count value={row.orders} />
								</span>
								<Marks row={row} />
							</Card.Footer>
						</Card>
					</li>
				</ContextMenu>
			))}
		</ul>
	);
}

function PhoneClients({ rows, records }: { rows: Row[]; records: Records }): React.ReactElement {
	const { t } = useTranslation("clients");
	const texts = useTexts();

	const groups = useMemo(() => {
		const letters: RowGroup<string>[] = [];
		for (const [index, row] of rows.entries()) {
			const letter = row.title.charAt(0).toLocaleUpperCase();
			const group = letters.at(-1);
			if (group?.key === letter) group.count++;
			else letters.push({ key: letter, depth: 0, start: index, count: 1, header: letter });
		}
		return letters;
	}, [rows]);

	return (
		<div className={LOOK.list}>
			<VirtualList
				scroll="page"
				aria-label={t("title")}
				rows={rows}
				rowKey="id"
				rowHeight={68}
				groups={groups}
				renderGroupHeader={(group) => group.header}
				loading={records.isLoading}
				renderSkeleton={(index) => <ClientRowSkeleton index={index} />}
				renderRow={(row) => (
					<Card
						variant="outlined"
						padding="sm"
						interactive
						aria-label={row.title}
						className={cn("h-full justify-center", LOOK.listRow(row === rows.at(-1)))}
						onClick={() => patchParams({ client: row.id })}
					>
						<div className="flex items-center gap-3">
							<Avatar row={row} />
							<div className="min-w-0 flex-1">
								<div className={cn("truncate font-semibold", LOOK.body)}>{row.title}</div>
								<div className={cn("truncate", LOOK.caption)}>{texts.address(row)}</div>
							</div>
							<ClientMenu client={row} />
						</div>
					</Card>
				)}
			/>
		</div>
	);
}
