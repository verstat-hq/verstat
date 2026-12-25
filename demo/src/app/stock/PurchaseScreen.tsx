import { useTranslation } from "@verstat/i18n";
import {
	Alert,
	AlertDescription,
	AlertTitle,
	Button,
	Card,
	Checkbox,
	Count,
	cn,
	NumberInput,
	useConfirm,
	useToast,
} from "@verstat/ui";
import { CircleCheck, Info, Send } from "@verstat/ui/icons";
import { useMemo, useRef, useState } from "react";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import { LOOK } from "../look";
import { PageHeader } from "../shell/PageHeader";

/** What to order: everything under its minimum, with the numbers a person can change. */
export function PurchaseScreen(): React.ReactElement {
	const { t } = useTranslation("stock");
	const { parts, changePart } = useWorkshop();
	const texts = useTexts();
	const confirm = useConfirm();
	const needed = useMemo(
		() => parts.filter((part) => part.count < part.min && part.ordered === 0),
		[parts],
	);
	const [left, setLeft] = useState<ReadonlySet<string>>(new Set());
	const [counts, setCounts] = useState<Record<string, number>>({});
	const [sent, setSent] = useState(0);
	const toast = useToast();
	/** The supplier answers at the second time, to show what a failure looks like. */
	const isSecondTime = useRef(false);

	const countOf = (id: string, min: number, count: number) => counts[id] ?? min * 2 - count;
	const chosen = needed.filter((part) => !left.has(part.id));
	const total = chosen.reduce(
		(sum, part) => sum + part.price * countOf(part.id, part.min, part.count),
		0,
	);

	async function send(): Promise<void> {
		const isSure = await confirm({
			title: t("sendTitle", { count: chosen.length }),
			description: t("sendText", { sum: texts.sum(total) }),
			confirmLabel: t("send"),
			tone: "neutral",
		});
		if (isSure) deliver();
	}

	function deliver(message = toast({ text: t("sending"), loading: true })): void {
		// The time a server would take.
		setTimeout(() => {
			if (!isSecondTime.current) {
				isSecondTime.current = true;
				message.update({
					text: t("noAnswer"),
					tone: "error",
					action: { label: t("tryAgain"), onSelect: () => deliver() },
				});
				return;
			}
			message.close();
			for (const part of chosen)
				changePart(part.id, { ordered: countOf(part.id, part.min, part.count) });
			setSent(chosen.length);
		}, 1200);
	}

	return (
		<div className="flex max-w-3xl flex-col gap-4">
			<PageHeader title={t("purchaseTitle")} summary={t("purchaseHint")} />
			{sent > 0 ? (
				<Alert variant="success" icon={<CircleCheck className="size-4" />}>
					<AlertTitle>{t("sentTitle", { count: sent })}</AlertTitle>
					<AlertDescription>{t("sentText")}</AlertDescription>
				</Alert>
			) : (
				<Alert variant="info" icon={<Info className="size-4" />}>
					<AlertDescription>{t("deliveryDay")}</AlertDescription>
				</Alert>
			)}
			<section className={cn(LOOK.panel, "overflow-hidden")}>
				{needed.length === 0 ? (
					<p className={cn("p-6 text-center", LOOK.body)}>{t("nothingToBuy")}</p>
				) : (
					<>
						<div className="border-outline-variant border-b px-4 py-2">
							<Checkbox
								label={
									<>
										{t("all")}
										<Count value={needed.length} />
									</>
								}
								checked={chosen.length === needed.length}
								indeterminate={chosen.length > 0 && chosen.length < needed.length}
								onChange={(event) =>
									setLeft(new Set(event.target.checked ? [] : needed.map((part) => part.id)))
								}
							/>
						</div>
						<ul className="divide-y divide-outline-variant">
							{needed.map((part) => (
								<li
									key={part.id}
									className="flex flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:justify-between"
								>
									<Checkbox
										label={texts.part(part)}
										description={t("leftOf", { count: part.count, min: part.min })}
										checked={!left.has(part.id)}
										onChange={(event) => {
											const next = new Set(left);
											if (event.target.checked) next.delete(part.id);
											else next.add(part.id);
											setLeft(next);
										}}
									/>
									<div className="flex items-center justify-end gap-3">
										<span className={cn("tabular-nums", LOOK.caption)}>
											{texts.sum(part.price * countOf(part.id, part.min, part.count))}
										</span>
										<div className="w-32">
											<NumberInput
												size="sm"
												min={1}
												max={99}
												aria-label={t("howMany", { name: texts.part(part) })}
												disabled={left.has(part.id)}
												value={countOf(part.id, part.min, part.count)}
												onChange={(count) =>
													setCounts((now) => ({ ...now, [part.id]: count ?? 1 }))
												}
											/>
										</div>
									</div>
								</li>
							))}
						</ul>
					</>
				)}
			</section>
			{needed.length > 0 && (
				<Card className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<p className={LOOK.caption}>{t("toPay")}</p>
						<p className={LOOK.figure}>{texts.sum(total)}</p>
					</div>
					<Button
						icon={<Send className="size-4" />}
						disabled={chosen.length === 0}
						tooltip={chosen.length === 0 ? t("chooseFirst") : undefined}
						onClick={send}
					>
						{t("send")}
					</Button>
				</Card>
			)}
		</div>
	);
}
