import { useTranslation } from "@verstat/i18n";
import {
	Badge,
	Button,
	Card,
	Count,
	cn,
	IconButton,
	Input,
	type RowGroup,
	Tabs,
	useLayoutMode,
	useScreenReachesBottom,
	VirtualList,
} from "@verstat/ui";
import { Building2, Phone, Search, UserPlus } from "@verstat/ui/icons";
import { useMemo, useState } from "react";
import { badgeTone, LOOK } from "#kit-look";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Client } from "../data/types";
import { MoveDialog } from "../orders/MoveDialog";
import { OrderPreview } from "../orders/OrderPreview";
import { patchParams, useRoute } from "../route";
import { PageHeader } from "../shell/PageHeader";
import { ClientDialog } from "./ClientDialog";
import { ClientForm } from "./ClientForm";
import { ClientMenu } from "./ClientMenu";

/** How many orders make a client a regular one. */
const REGULAR = 3;

type Kind = "all" | "regular" | "business";

interface Row extends Client {
	title: string;
	orders: number;
}

export function ClientsScreen(): React.ReactElement {
	const { t } = useTranslation("clients");
	const { clients, orders } = useWorkshop();
	const texts = useTexts();
	const isPhone = useLayoutMode() === "mobile";
	const kind = (useRoute().params.get("kind") as Kind | null) ?? "all";
	const [query, setQuery] = useState("");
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
	const rows = all.filter(
		(row) =>
			isOf(row, kind) &&
			`${row.title} ${row.phone} ${texts.address(row)}`.toLocaleLowerCase().includes(words),
	);

	const tabs = (["all", "regular", "business"] as const).map((id) => ({
		id,
		label: t(`kind.${id}`),
		badge: all.filter((row) => isOf(row, id)).length,
	}));

	return (
		<div className="flex flex-1 flex-col gap-4 pb-4">
			<PageHeader title={t("title")} summary={t("summary", { count: clients.length })}>
				<Button icon={<UserPlus className="size-4" />} onClick={() => patchParams({ add: "1" })}>
					{t("add")}
				</Button>
			</PageHeader>
			<div className="flex flex-wrap items-center gap-3">
				<div className="w-full sm:w-auto">
					<Tabs
						variant="segmented"
						items={tabs}
						value={kind}
						onChange={(id) => patchParams({ kind: id === "all" ? null : String(id) })}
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
			{isPhone ? <PhoneClients rows={rows} /> : <ClientCards rows={rows} />}
			<ClientDialog />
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
	if (row.kind === "business") return <Badge label={t("business")} {...badgeTone("info")} />;
	if (row.orders >= REGULAR) return <Badge label={t("regular")} {...badgeTone("success")} />;
	return null;
}

function ClientCards({ rows }: { rows: Row[] }): React.ReactElement {
	const { t } = useTranslation("clients");
	const texts = useTexts();

	if (rows.length === 0) return <p className={cn("py-12 text-center", LOOK.body)}>{t("nobody")}</p>;
	return (
		<ul className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-3">
			{rows.map((row) => (
				<li key={row.id}>
					<Card
						variant={LOOK.card}
						interactive
						className="h-full"
						onClick={() => patchParams({ client: row.id })}
					>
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
			))}
		</ul>
	);
}

function PhoneClients({ rows }: { rows: Row[] }): React.ReactElement {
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
				gap={LOOK.listGap}
				groups={groups}
				renderGroupHeader={(group) => group.header}
				emptyText={t("nobody")}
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
							<IconButton
								icon={Phone}
								label={t("call")}
								onClick={() => window.open(`tel:${row.phone}`, "_self")}
							/>
						</div>
					</Card>
				)}
			/>
		</div>
	);
}
