import { useTranslation } from "@verstat/i18n";
import { Button, SegmentedControl, Switch, useLayoutMode } from "@verstat/ui";
import { ChevronDown, ChevronUp } from "@verstat/ui/icons";
import { useEffect, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { useWorkshop, workshopServer } from "../../dataset/demo/workshop-server";

/** The workshops to look at: a new one, with nothing in it, and up to a large one. */
const SIZES = [0, 200, 2_000, 20_000];
/** How long a slow server thinks, and a usual one. */
const DELAY = { slow: 2_000, usual: 250 };

/**
 * What a product has on its server, in the hands of the reader: how many repairs there are, whether
 * it is slow, and whether it answers. On a phone it is closed: the height belongs to the records.
 */
export function LiveSettings(): React.ReactElement {
	const { t, i18n } = useTranslation("collectionLive");
	const isPhone = useLayoutMode() === "mobile";
	const [isOpen, setIsOpen] = useState(!isPhone);
	const { size, delay, isDown, reads, last } = useWorkshop();
	const Chevron = isOpen ? ChevronUp : ChevronDown;

	// the server is one for all the pages: the next one finds it as it was
	useEffect(() => () => workshopServer.reset(), []);

	return (
		<section
			aria-label={t("live.server.title")}
			className="shrink-0 rounded-container border border-outline-variant bg-surface-container-low"
		>
			<div className="flex items-center justify-between gap-3 px-4 py-1">
				<h2 className="font-semibold text-on-surface text-sm">{t("live.server.title")}</h2>
				<Button
					variant="text"
					size="sm"
					icon={<Chevron aria-hidden="true" />}
					aria-expanded={isOpen}
					onClick={() => setIsOpen((open) => !open)}
				>
					{isOpen ? t("live.server.hide") : t("live.server.show")}
				</Button>
			</div>

			{isOpen && (
				<div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-outline-variant border-t px-4 py-3">
					<SegmentedControl
						aria-label={t("live.server.size")}
						items={SIZES.map((value) => ({ value, label: value.toLocaleString(i18n.language) }))}
						itemValue="value"
						itemLabel="label"
						value={size}
						fullWidth={false}
						onChange={(value) => workshopServer.set({ size: Number(value) })}
					/>
					<div className="w-44">
						<Switch
							label={t("live.server.slow")}
							checked={delay === DELAY.slow}
							onChange={(slow) =>
								workshopServer.set({ delay: slow === true ? DELAY.slow : DELAY.usual })
							}
						/>
					</div>
					<div className="w-44">
						<Switch
							label={t("live.server.down")}
							checked={isDown}
							onChange={(down) => workshopServer.set({ isDown: down === true })}
						/>
					</div>
					<p className="text-on-surface-variant text-sm">
						<InlineText
							text={t("live.server.read", {
								reads,
								returned: last?.returned ?? 0,
								ms: last?.ms ?? 0,
							})}
						/>
					</p>
				</div>
			)}
		</section>
	);
}
