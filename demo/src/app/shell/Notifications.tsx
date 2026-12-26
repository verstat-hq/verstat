import { useTranslation } from "@verstat/i18n";
import { cn, EmptyState, IconButton, Popover, pressable } from "@verstat/ui";
import { Bell, BellOff, Hourglass, PackageCheck, PackageX } from "@verstat/ui/icons";
import { useState } from "react";
import { useRecordsState } from "../data/records";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import { LOOK } from "../look";
import { go } from "../route";

/** What asks for attention: orders that wait, parts that ran out, and a delivery. */
export function Notifications(): React.ReactElement {
	const { t } = useTranslation();
	const { orders, parts, today } = useWorkshop();
	const texts = useTexts();
	const [isOpen, setIsOpen] = useState(false);
	const hasNews = useRecordsState().mode !== "empty";

	const waiting = orders.find((order) => order.status === "wait" && order.date === today);
	const gone = parts.find((part) => part.count === 0 && part.ordered === 0);
	const coming = parts.find((part) => part.ordered > 0);
	const items = [
		waiting && {
			key: "waiting",
			icon: Hourglass,
			title: t("notification.waiting"),
			text: texts.order(waiting),
			open: () => go("orders", { open: waiting.id }),
		},
		gone && {
			key: "gone",
			icon: PackageX,
			title: t("notification.gone"),
			text: texts.part(gone),
			open: () => go("stock/purchase"),
		},
		coming && {
			key: "coming",
			icon: PackageCheck,
			title: t("notification.coming"),
			text: texts.part(coming),
			open: () => go("stock/parts", { part: coming.id }),
		},
	].filter((item) => item !== undefined);
	const shown = hasNews ? items : [];

	return (
		<Popover
			open={isOpen}
			onOpenChange={setIsOpen}
			label={t("notifications")}
			align="end"
			className="w-80 p-1"
			trigger={<IconButton label={t("notifications")} icon={Bell} />}
		>
			{shown.length === 0 && (
				<EmptyState size="sm" icon={BellOff} title={t("allSeen")} description={t("allSeenText")} />
			)}
			<ul>
				{shown.map(({ key, icon: Icon, title, text, open }) => (
					<li key={key}>
						<button
							type="button"
							{...pressable("item")}
							className={cn("flex w-full items-start gap-3 px-2.5 py-2 text-left", LOOK.row)}
							onClick={() => {
								setIsOpen(false);
								open();
							}}
						>
							<Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-on-surface-variant" />
							<span className="min-w-0">
								<span className={cn("block", LOOK.body)}>{title}</span>
								<span className={cn("line-clamp-2 block", LOOK.caption)}>{text}</span>
							</span>
						</button>
					</li>
				))}
			</ul>
		</Popover>
	);
}
