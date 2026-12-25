import { useTranslation } from "@verstat/i18n";
import { useMoneyFormatter } from "@verstat/ui";
import { useMemo } from "react";
import en from "../../i18n/locales/en/records.json";
import ru from "../../i18n/locales/ru/records.json";
import uk from "../../i18n/locales/uk/records.json";
import type { Client, Master, Order, Part } from "./types";

/** The names of the records in the language of the interface: people, streets, parts, complaints. */
const RECORDS: Record<string, typeof en> = { en, ru, uk };

export interface Texts {
	order: (order: Order) => string;
	client: (client: Client | undefined) => string;
	address: (client: Client | undefined) => string;
	master: (master: Master | undefined) => string;
	skill: (master: Master | undefined) => string;
	part: (part: Part | undefined) => string;
	work: (index: number) => string;
	note: (order: Order) => string | undefined;
	/** A sum of hryvnias without kopecks, "1 450 ₴". */
	sum: (value: number) => string;
}

export function useTexts(): Texts {
	const { i18n } = useTranslation();
	const { currency, locale } = useMoneyFormatter();
	const language = i18n.resolvedLanguage ?? i18n.language;

	return useMemo(() => {
		const records = RECORDS[language] ?? en;
		// `formatPrice` of the kit writes kopecks and "грн."; a list of whole sums reads better with the sign alone.
		const money = new Intl.NumberFormat(locale, {
			style: "currency",
			currency,
			currencyDisplay: "narrowSymbol",
			maximumFractionDigits: 0,
		});
		return {
			order: (order) => order.text ?? records.faults[order.fault] ?? "",
			client: (client) => (client ? (client.name ?? records.clients[client.index] ?? "") : ""),
			address: (client) =>
				client ? (client.address ?? `${records.streets[client.street]}, ${client.house}`) : "",
			master: (master) => (master ? (records.masters[master.index] ?? "") : ""),
			skill: (master) => (master ? (records.skills[master.index] ?? "") : ""),
			part: (part) => (part ? (records.parts[part.index] ?? "") : ""),
			work: (index) => records.works[index] ?? "",
			note: (order) =>
				order.comment ?? (order.note === undefined ? undefined : records.notes[order.note]),
			sum: (value) => money.format(value),
		};
	}, [language, locale, currency]);
}
