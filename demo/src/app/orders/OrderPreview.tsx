import { useTranslation } from "@verstat/i18n";
import {
	Alert,
	AlertDescription,
	AlertTitle,
	Button,
	Card,
	cn,
	formatPhone,
	type PreviewAction,
	PreviewSection,
	PreviewShell,
	Textarea,
	useDateFormatter,
	usePreviewContext,
	useToast,
} from "@verstat/ui";
import {
	CalendarClock,
	Check,
	Clock,
	Copy,
	Hourglass,
	MapPin,
	Phone,
	ShieldCheck,
	StickyNote,
	Trash2,
	Wrench,
} from "@verstat/ui/icons";
import { formatDurationHuman, msToIsoDuration } from "@verstat/values";
import { useState } from "react";
import { useRecords } from "../data/records";
import { StatusBadge } from "../data/StatusBadge";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Order } from "../data/types";
import { LOOK } from "../look";
import { patchParams, useRouteWindow } from "../route";
import { ColorDot } from "../shell/ColorDot";
import { useOrderActions } from "./use-order-actions";

/** One order beside the list, by `open=<number>` in the address. */
export function OrderPreview(): React.ReactElement | null {
	const { t } = useTranslation("orders");
	const { orders, master } = useWorkshop();
	const texts = useTexts();
	const preview = useRouteWindow("open");
	const { remove, repeat, setStatus } = useOrderActions();
	const toast = useToast();

	const records = useRecords(`order ${preview.data ?? ""}`, 0.5);

	if (!preview.canRender) return null;

	const order = orders.find((item) => item.id === preview.data);
	const next: PreviewAction | null = !order
		? null
		: order.status === "new" || order.status === "wait"
			? {
					id: "start",
					label: t("start"),
					icon: Wrench,
					kind: "primary",
					onSelect: () => setStatus(order, "work"),
				}
			: order.status === "work"
				? {
						id: "finish",
						label: t("finish"),
						icon: Check,
						kind: "primary",
						onSelect: () => setStatus(order, "done"),
					}
				: null;

	const actions: PreviewAction[] = order
		? [
				...(next ? [next] : []),
				{
					id: "move",
					label: t("move"),
					icon: CalendarClock,
					onSelect: () => patchParams({ move: order.id }),
				},
				{ id: "copy", label: t("repeat"), icon: Copy, onSelect: () => repeat(order) },
				{
					id: "delete",
					label: t("delete"),
					icon: Trash2,
					kind: "destructive",
					// It can be undone, from the toast.
					confirm: false,
					onSelect: () => {
						preview.close();
						remove(order);
					},
				},
			]
		: [];

	return (
		<PreviewShell
			open={preview.isActive}
			onClose={preview.close}
			onExited={preview.onExited}
			onChanged={() => toast(t("commentSaved"))}
			title={order ? texts.order(order) : ""}
			leading={order && <ColorDot color={master(order.masterId)?.color} />}
			subtitle={
				order && (
					<span className="flex flex-wrap items-center gap-2">
						<StatusBadge status={order.status} />
						<span>{t("number", { id: order.id })}</span>
					</span>
				)
			}
			isLoading={records.isFirst}
			isRefreshing={records.isAgain}
			error={records.isFailed ? { message: t("failedOne") } : null}
			onRetry={records.retry}
			notFound={!order}
			actions={actions}
		>
			{order && (
				<div className="flex flex-col gap-3">
					{order.status === "wait" && (
						<Alert variant="warning" icon={<Hourglass className="size-4" />}>
							<AlertTitle>{t("waitingTitle")}</AlertTitle>
							<AlertDescription>{t("waitingText")}</AlertDescription>
						</Alert>
					)}
					<Visit order={order} />
					<Bill order={order} />
					<Card>
						<PreviewSection title={t("comment")}>
							<Comment key={order.id} order={order} />
						</PreviewSection>
					</Card>
				</div>
			)}
		</PreviewShell>
	);
}

function Line({ icon: Icon, children }: { icon: typeof Phone; children: React.ReactNode }) {
	return (
		<p className={cn("flex items-start gap-2.5", LOOK.body)}>
			<Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-on-surface-variant" />
			<span className="min-w-0">{children}</span>
		</p>
	);
}

function Visit({ order }: { order: Order }): React.ReactElement {
	const { t } = useTranslation("orders");
	const { client, master } = useWorkshop();
	const texts = useTexts();
	const { formatDateTime, locale } = useDateFormatter();
	const person = client(order.clientId);
	const note = texts.note(order);

	return (
		<Card>
			<PreviewSection title={t("visit")}>
				<div className="flex flex-col gap-2.5">
					<Line icon={Clock}>
						{formatDateTime(order.start)}
						<span className="text-on-surface-variant">
							{" · "}
							{formatDurationHuman(msToIsoDuration(order.duration * 60_000), locale)}
						</span>
					</Line>
					<Line icon={MapPin}>
						{texts.client(person)}
						<span className="text-on-surface-variant"> · {texts.address(person)}</span>
					</Line>
					<Line icon={Phone}>
						<a className="text-primary hover:underline" href={`tel:${person?.phone}`}>
							{formatPhone(person?.phone ?? "")}
						</a>
					</Line>
					<Line icon={Wrench}>{texts.master(master(order.masterId))}</Line>
					{order.warranty && <Line icon={ShieldCheck}>{t("underWarranty")}</Line>}
					{note && <Line icon={StickyNote}>{note}</Line>}
				</div>
			</PreviewSection>
		</Card>
	);
}

function Bill({ order }: { order: Order }): React.ReactElement {
	const { t } = useTranslation("orders");
	const { part } = useWorkshop();
	const texts = useTexts();
	const lines = [
		...order.works.map((work) => ({
			key: `w${work.work}`,
			name: texts.work(work.work),
			price: work.price,
		})),
		...order.parts.map((item) => ({
			key: item.partId,
			name: texts.part(part(item.partId)),
			price: (part(item.partId)?.price ?? 0) * item.count,
		})),
	];

	return (
		<Card>
			<PreviewSection title={t("bill")}>
				<dl className={cn("flex flex-col gap-2", LOOK.body)}>
					{lines.map((line) => (
						<div key={line.key} className="flex justify-between gap-4">
							<dt>{line.name}</dt>
							<dd className="shrink-0 tabular-nums">{texts.sum(line.price)}</dd>
						</div>
					))}
					<div className="flex justify-between gap-4 border-outline-variant border-t pt-2 font-semibold">
						<dt>{order.paid ? t("paidTotal") : t("total")}</dt>
						<dd className="shrink-0 tabular-nums">{texts.sum(order.sum)}</dd>
					</div>
				</dl>
			</PreviewSection>
		</Card>
	);
}

/** A form inside the preview: it says to the preview around it that something has changed. */
function Comment({ order }: { order: Order }): React.ReactElement {
	const { t } = useTranslation("orders");
	const { changeOrder } = useWorkshop();
	const { changed } = usePreviewContext();
	const [text, setText] = useState(order.comment ?? "");
	const isChanged = text.trim() !== (order.comment ?? "");

	return (
		<div className="flex flex-col items-start gap-2">
			<Textarea
				aria-label={t("comment")}
				placeholder={t("commentPlaceholder")}
				minRows={2}
				maxLength={200}
				clearable
				value={text}
				onChange={(event) => setText(event.target.value)}
			/>
			{isChanged && (
				<Button
					size="sm"
					variant="tonal"
					onClick={() => {
						changeOrder(order.id, { comment: text.trim() || undefined });
						changed();
					}}
				>
					{t("saveComment")}
				</Button>
			)}
		</div>
	);
}
