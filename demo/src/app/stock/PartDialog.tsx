import { useTranslation } from "@verstat/i18n";
import { Alert, AlertDescription, cn, DialogShell, NumberInput, Slider } from "@verstat/ui";
import { CircleCheck, TriangleAlert } from "@verstat/ui/icons";
import { useState } from "react";
import { alertVariant, LOOK } from "#kit-look";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Part } from "../data/types";
import { useRouteWindow } from "../route";

/** How many of a part there are and how few is too few, by `part=<id>` in the address. */
export function PartDialog(): React.ReactElement | null {
	const { part: partOf } = useWorkshop();
	const dialog = useRouteWindow("part");
	const part = dialog.data ? partOf(dialog.data) : undefined;
	if (!dialog.canRender || !part) return null;
	return (
		<OpenDialog
			key={part.id}
			part={part}
			open={dialog.isActive}
			onClose={dialog.close}
			onExited={dialog.onExited}
		/>
	);
}

interface OpenDialogProps {
	part: Part;
	open: boolean;
	onClose: () => void;
	onExited: () => void;
}

function OpenDialog({ part, open, onClose, onExited }: OpenDialogProps): React.ReactElement {
	const { t } = useTranslation("stock");
	const { changePart } = useWorkshop();
	const texts = useTexts();
	const [count, setCount] = useState<number | null>(part.count);
	const [min, setMin] = useState(part.min);
	const isLow = (count ?? 0) < min;

	return (
		<DialogShell
			open={open}
			onClose={onClose}
			onExited={onExited}
			title={texts.part(part)}
			modalSize="sm"
			primaryAction={{
				label: t("save"),
				onClick: () => {
					changePart(part.id, { count: count ?? 0, min });
					onClose();
				},
			}}
			secondaryAction={{ label: t("cancel"), onClick: onClose }}
		>
			<div className="flex flex-col gap-5">
				<p className={cn(LOOK.body, "text-on-surface-variant")}>
					{part.code} · {t("shelfOf", { shelf: part.shelf })} · {texts.sum(part.price)}
				</p>
				<NumberInput
					label={t("onShelf")}
					min={0}
					max={99}
					suffixText={t("piecesShort")}
					value={count}
					onChange={setCount}
				/>
				<Slider
					label={t("minimum")}
					helperText={t("minimumHint")}
					min={0}
					max={20}
					value={min}
					onChange={setMin}
					showValue
				/>
				<Alert
					variant={alertVariant(isLow ? "warning" : "success")}
					icon={isLow ? <TriangleAlert className="size-4" /> : <CircleCheck className="size-4" />}
				>
					<AlertDescription>
						{isLow ? t("willOrder", { count: min - (count ?? 0) }) : t("noNeed")}
					</AlertDescription>
				</Alert>
			</div>
		</DialogShell>
	);
}
