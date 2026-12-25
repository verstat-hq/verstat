import { useTranslation } from "@verstat/i18n";
import { cn, IconButton, Popover, pressable } from "@verstat/ui";
import { ClipboardList, Ellipsis, type LucideIcon, Phone, Plus } from "@verstat/ui/icons";
import { useState } from "react";
import { LOOK } from "#kit-look";
import { useTexts } from "../data/texts";
import type { Client } from "../data/types";
import { go } from "../route";

/** What can be done with a client right from the card. */
export function ClientMenu({ client }: { client: Client }): React.ReactElement {
	const { t } = useTranslation("clients");
	const texts = useTexts();
	const [isOpen, setIsOpen] = useState(false);

	const items: { icon: LucideIcon; label: string; onSelect: () => void }[] = [
		{ icon: Phone, label: t("call"), onSelect: () => window.open(`tel:${client.phone}`, "_self") },
		{ icon: Plus, label: t("newOrder"), onSelect: () => go("orders", { form: "1" }) },
		{
			icon: ClipboardList,
			label: t("showOrders"),
			onSelect: () => go("orders", { q: texts.client(client) }),
		},
	];

	return (
		<Popover
			open={isOpen}
			onOpenChange={setIsOpen}
			label={texts.client(client)}
			align="end"
			className="w-56 p-1"
			trigger={<IconButton size="sm" icon={Ellipsis} label={t("more")} />}
		>
			<ul>
				{items.map(({ icon: Icon, label, onSelect }) => (
					<li key={label}>
						<button
							type="button"
							{...pressable("item")}
							className={cn(
								"flex w-full items-center gap-2.5 px-2.5 py-2 text-left",
								LOOK.row,
								LOOK.body,
							)}
							onClick={() => {
								setIsOpen(false);
								onSelect();
							}}
						>
							<Icon aria-hidden="true" className="size-4 text-on-surface-variant" />
							{label}
						</button>
					</li>
				))}
			</ul>
		</Popover>
	);
}
