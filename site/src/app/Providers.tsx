import {
	ConfirmProvider,
	DateFormatterProvider,
	EnvironmentProvider,
	MoneyFormatterProvider,
	ThemeProvider,
} from "@verstat/ui";

/**
 * The time zone and the currency of the demos. The site has no tenant, so it declares them as a
 * product does for its tenant: the stands show dates in this zone and money in this currency,
 * whatever the device is set to.
 */
export const DEMO_TIME_ZONE = "Europe/Kyiv";
export const DEMO_CURRENCY = "UAH";

/** The providers a product puts around its application, as the site puts them. */
export function Providers({ children }: { children: React.ReactNode }): React.ReactElement {
	return (
		<EnvironmentProvider>
			<ThemeProvider>
				<DateFormatterProvider timeZone={DEMO_TIME_ZONE}>
					<MoneyFormatterProvider currency={DEMO_CURRENCY}>
						{/* One surface of confirmations for the whole application, above the router: a
						    question outlives a move to another page. */}
						<ConfirmProvider>{children}</ConfirmProvider>
					</MoneyFormatterProvider>
				</DateFormatterProvider>
			</ThemeProvider>
		</EnvironmentProvider>
	);
}
