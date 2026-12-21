import { useTranslation } from "@verstat/i18n";
import { formatMoney, type Money } from "@verstat/values";
import type React from "react";
import { createContext, useContext, useMemo } from "react";

export interface MoneyFormatterContextValue {
	currency: string;
	locale: string;
}

const MoneyFormatterContext = createContext<MoneyFormatterContextValue | undefined>(undefined);

export interface MoneyFormatterProviderProps {
	/** The currency of the active tenant, an ISO 4217 code such as "UAH" or "EUR" */
	currency: string;
	/** The language of the interface, such as "uk" or "en". By default, the language of i18n */
	locale?: string;
	children: React.ReactNode;
}

/**
 * The context of formatting money.
 *
 * Built like `DateFormatterProvider`, and for the same reason: an amount has no currency of its
 * own — the currency belongs to the tenant, and only the context of the tenant knows it. Without
 * the provider every screen would write the sign of the currency by hand, and be wrong for every
 * tenant with another currency. The kit has no default currency, so `currency` is required; the
 * language is the one of i18n unless `locale` names another.
 */
export function MoneyFormatterProvider({
	currency,
	locale,
	children,
}: MoneyFormatterProviderProps) {
	const { i18n } = useTranslation();
	const activeLocale = locale ?? i18n.resolvedLanguage ?? i18n.language;
	const value = useMemo(() => ({ currency, locale: activeLocale }), [currency, activeLocale]);

	return <MoneyFormatterContext.Provider value={value}>{children}</MoneyFormatterContext.Provider>;
}

/**
 * The hook of showing amounts of money: takes the currency of the tenant and the language of the
 * interface from `MoneyFormatterProvider`. Outside the provider it throws: the kit has no default
 * currency.
 *
 * ```tsx
 * const { formatPrice } = useMoneyFormatter();
 * <span>{formatPrice(item.price)}</span>   // "800,00 ₴" with currency "UAH" and locale "uk"
 * ```
 */
export function useMoneyFormatter() {
	const ctx = useContext(MoneyFormatterContext);
	if (ctx === undefined) {
		throw new Error(
			"useMoneyFormatter must be used inside MoneyFormatterProvider: the kit has no default currency",
		);
	}
	const currency = ctx.currency;
	const locale = ctx.locale;

	return useMemo(
		() => ({
			currency,
			locale,
			/** Formats an amount in the currency of the tenant ("800.00" → "800,00 ₴") */
			formatPrice: (value: Money | string | null | undefined) =>
				formatMoney(value, { currency, locale }),
		}),
		[currency, locale],
	);
}
