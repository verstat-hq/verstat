import {
	ConfirmProvider,
	DateFormatterProvider,
	EnvironmentProvider,
	MoneyFormatterProvider,
	ThemeProvider,
} from "@verstat/ui";
import { CURRENCY, TIME_ZONE } from "./data/generate";
import { WorkshopProvider } from "./data/store";
import { FrameLink } from "./shell/FrameLink";
import { Shell } from "./shell/Shell";

export function App(): React.ReactElement {
	return (
		<EnvironmentProvider>
			<ThemeProvider>
				<DateFormatterProvider timeZone={TIME_ZONE}>
					<MoneyFormatterProvider currency={CURRENCY}>
						<WorkshopProvider>
							<ConfirmProvider>
								<FrameLink />
								<Shell />
							</ConfirmProvider>
						</WorkshopProvider>
					</MoneyFormatterProvider>
				</DateFormatterProvider>
			</ThemeProvider>
		</EnvironmentProvider>
	);
}
