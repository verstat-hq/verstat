import { useTranslation } from "@verstat/i18n";
import {
	cn,
	EmptyState,
	formatPhone,
	type PreviewAction,
	PreviewShell,
	pressable,
	TabView,
	useDateFormatter,
} from "@verstat/ui";
import { MessageSquare, Phone, Plus, Wrench } from "@verstat/ui/icons";
import { useRecords, useRecordsState } from "../data/records";
import { StatusBadge } from "../data/StatusBadge";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Client } from "../data/types";
import { LOOK } from "../look";
import { go, useRouteWindow } from "../route";

/** A client beside the list, with everything the workshop did for them, by `client=<id>` in the address. */
export function ClientPreview(): React.ReactElement | null {
	const { t } = useTranslation("clients");
	const { client: clientOf } = useWorkshop();
	const texts = useTexts();
	const preview = useRouteWindow("client");
	const records = useRecords(`client ${preview.data ?? ""}`, 0.5);

	if (!preview.canRender) return null;

	const client = preview.data ? clientOf(preview.data) : undefined;
	const actions: PreviewAction[] = client
		? [
				{
					id: "order",
					label: t("newOrder"),
					icon: Plus,
					kind: "primary",
					onSelect: () => go("orders", { form: "1" }),
				},
				{
					id: "call",
					label: t("call"),
					icon: Phone,
					onSelect: () => window.open(`tel:${client.phone}`, "_self"),
				},
				{
					id: "message",
					label: t("message"),
					icon: MessageSquare,
					onSelect: () => window.open(`sms:${client.phone}`, "_self"),
				},
			]
		: [];

	return (
		<PreviewShell
			open={preview.isActive}
			onClose={preview.close}
			onExited={preview.onExited}
			title={client ? texts.client(client) : ""}
			isLoading={records.isFirst}
			isRefreshing={records.isAgain}
			error={records.isFailed ? { message: t("failedOne") } : null}
			onRetry={records.retry}
			notFound={!client}
			actions={actions}
		>
			{client && (
				<TabView
					items={[
						{ id: "history", label: t("history") },
						{ id: "contacts", label: t("contacts") },
					]}
				>
					<TabView.Panel id="history">
						<History client={client} />
					</TabView.Panel>
					<TabView.Panel id="contacts">
						<Contacts client={client} />
					</TabView.Panel>
				</TabView>
			)}
		</PreviewShell>
	);
}

function History({ client }: { client: Client }): React.ReactElement {
	const { t } = useTranslation("clients");
	const { orders } = useWorkshop();
	const { formatDate } = useDateFormatter();
	const texts = useTexts();
	const isNone = useRecordsState().mode === "empty";
	const mine = orders
		.filter((order) => order.clientId === client.id)
		.sort((a, b) => b.start.localeCompare(a.start));

	if (mine.length === 0 || isNone)
		return (
			<EmptyState
				size="sm"
				icon={Wrench}
				title={t("noOrders")}
				description={t("noOrdersText")}
				action={{ label: t("newOrder"), icon: Plus, onClick: () => go("orders", { form: "1" }) }}
			/>
		);
	return (
		<ul className="-mx-2 pt-2">
			{mine.map((order) => (
				<li key={order.id}>
					<button
						type="button"
						{...pressable("cell")}
						onClick={() => go("orders", { open: order.id })}
						className={cn(
							"flex w-full cursor-pointer items-center gap-3 px-2 py-2 text-left",
							LOOK.row,
						)}
					>
						<span className="min-w-0 flex-1">
							<span className={cn("block truncate", LOOK.body)}>{texts.order(order)}</span>
							<span className={LOOK.caption}>
								{formatDate(order.date, "mediumDate")} · {texts.sum(order.sum)}
							</span>
						</span>
						<StatusBadge status={order.status} />
					</button>
				</li>
			))}
		</ul>
	);
}

function Contacts({ client }: { client: Client }): React.ReactElement {
	const { t } = useTranslation("clients");
	const { orders } = useWorkshop();
	const { formatDate } = useDateFormatter();
	const texts = useTexts();
	const spent = orders
		.filter((order) => order.clientId === client.id && order.paid)
		.reduce((sum, order) => sum + order.sum, 0);
	const lines = [
		[t("phone"), formatPhone(client.phone)],
		[t("address"), texts.address(client)],
		[t("since"), formatDate(client.since, "fullDate")],
		[t("spent"), texts.sum(spent)],
	];

	return (
		<dl className={cn("flex flex-col gap-3 pt-4", LOOK.body)}>
			{lines.map(([name, value]) => (
				<div key={name} className="flex justify-between gap-4">
					<dt className="text-on-surface-variant">{name}</dt>
					<dd className="min-w-0 text-right">{value}</dd>
				</div>
			))}
		</dl>
	);
}
