import { useTranslation } from "@verstat/i18n";
import {
	cn,
	DialogShell,
	EmptyState,
	type PreviewAction,
	PreviewActionBar,
	pressable,
	TabView,
	useDateFormatter,
} from "@verstat/ui";
import { MessageSquare, Phone, Plus, Wrench } from "@verstat/ui/icons";
import { useRecordsState } from "../data/records";
import { StatusBadge } from "../data/StatusBadge";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Client } from "../data/types";
import { LOOK } from "../look";
import { go, useRouteWindow } from "../route";

/** A client with everything the workshop did for them, by `client=<id>` in the address. */
export function ClientDialog(): React.ReactElement | null {
	const { t } = useTranslation("clients");
	const { client: clientOf } = useWorkshop();
	const texts = useTexts();
	const dialog = useRouteWindow("client");
	const client = dialog.data ? clientOf(dialog.data) : undefined;

	if (!dialog.canRender || !client) return null;

	const actions: PreviewAction[] = [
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
	];

	return (
		<DialogShell
			open={dialog.isActive}
			onClose={dialog.close}
			onExited={dialog.onExited}
			title={texts.client(client)}
			persistent={false}
		>
			<div className="flex flex-col gap-4">
				<PreviewActionBar actions={actions} onSelect={(action) => action.onSelect()} />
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
			</div>
		</DialogShell>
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
		[t("phone"), client.phone],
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
