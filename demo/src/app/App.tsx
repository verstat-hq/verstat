import {
	ConfirmProvider,
	DateFormatterProvider,
	EnvironmentProvider,
	MoneyFormatterProvider,
	ThemeProvider,
} from "@verstat/ui";
import { CURRENCY, TIME_ZONE } from "./data/generate";
import { RecordsProvider } from "./data/records";
import { WorkshopProvider } from "./data/store";
import { FrameLink } from "./shell/FrameLink";
import { Messages } from "./shell/Messages";
import { Shell } from "./shell/Shell";

export function App(): React.ReactElement {
	return (
		<EnvironmentProvider>
			<ThemeProvider>
				<DateFormatterProvider timeZone={TIME_ZONE}>
					<MoneyFormatterProvider currency={CURRENCY}>
						<WorkshopProvider>
							<RecordsProvider>
								<ConfirmProvider>
									<FrameLink />
									<Messages>
										<Shell />
									</Messages>
								</ConfirmProvider>
							</RecordsProvider>
						</WorkshopProvider>
					</MoneyFormatterProvider>
				</DateFormatterProvider>
			</ThemeProvider>
		</EnvironmentProvider>
	);
}
