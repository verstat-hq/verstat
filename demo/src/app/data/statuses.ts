import { useTranslation } from "@verstat/i18n";
import { buildEnumOptions, type EnumOptions, type Tone } from "@verstat/ui";
import { Ban, Check, Hourglass, type LucideIcon, Sparkle, Wrench } from "@verstat/ui/icons";
import { useMemo } from "react";
import type { OrderStatus } from "./types";

const STATUS_TONE: Record<OrderStatus, Tone> = {
	new: "info",
	work: "warning",
	wait: "error",
	done: "success",
	off: "neutral",
};

const STATUS_ICON: Record<OrderStatus, LucideIcon> = {
	new: Sparkle,
	work: Wrench,
	wait: Hourglass,
	done: Check,
	off: Ban,
};

export const STATUSES: readonly OrderStatus[] = ["new", "work", "wait", "done", "off"];

/** The dictionary of the statuses: the name, the icon and the tone of each, in the language of the interface. */
export function useStatusOptions(): EnumOptions<OrderStatus> {
	const { t } = useTranslation("orders");
	return useMemo(
		() =>
			buildEnumOptions(
				STATUSES.map((value) => ({
					value,
					title: t(`status.${value}`),
					icon: STATUS_ICON[value],
					tone: STATUS_TONE[value],
				})),
			),
		[t],
	);
}
