import { useTranslation } from "@verstat/i18n";
import { Card, ColorPicker, cn, Popover, pressable } from "@verstat/ui";
import { useState } from "react";
import { LOOK } from "#kit-look";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Master } from "../data/types";
import { ColorDot } from "../shell/ColorDot";

/** Who is who in the calendar; a press on a name changes the color. */
export function MastersCard(): React.ReactElement {
	const { t } = useTranslation("calendar");
	const { masters } = useWorkshop();

	return (
		<Card variant={LOOK.card} padding="md">
			<Card.Header title={t("masters")} subtitle={t("mastersHint")} />
			<Card.Content>
				<ul className="-mx-2">
					{masters.map((master) => (
						// The popover holds its trigger in an inline box: a row as wide as the card stretches it.
						<li key={master.id} className="[&>span]:flex">
							<MasterRow master={master} />
						</li>
					))}
				</ul>
			</Card.Content>
		</Card>
	);
}

function MasterRow({ master }: { master: Master }): React.ReactElement {
	const { t } = useTranslation("calendar");
	const { orders, today, changeMaster } = useWorkshop();
	const texts = useTexts();
	const [isOpen, setIsOpen] = useState(false);
	const visits = orders.filter(
		(order) => order.masterId === master.id && order.date >= today,
	).length;

	return (
		<Popover
			open={isOpen}
			onOpenChange={setIsOpen}
			label={texts.master(master)}
			className="w-72 p-4"
			trigger={
				<button
					type="button"
					{...pressable("item")}
					className={cn("flex w-full items-center gap-2.5 px-2 py-2 text-left", LOOK.row)}
				>
					<ColorDot color={master.color} />
					<span className={cn("min-w-0 flex-1 truncate", LOOK.body)}>{texts.master(master)}</span>
					<span className={cn("shrink-0", LOOK.caption)}>{t("visits", { count: visits })}</span>
				</button>
			}
		>
			<div className="flex flex-col gap-3">
				<div>
					<p className={LOOK.blockTitle}>{texts.master(master)}</p>
					<p className={LOOK.caption}>{texts.skill(master)}</p>
				</div>
				<ColorPicker
					label={t("color")}
					value={master.color}
					onChange={(color) => color && changeMaster(master.id, { color })}
				/>
			</div>
		</Popover>
	);
}
