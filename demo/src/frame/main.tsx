import "../styles.css";
import "../app/storage";
import "./configure";
import "../i18n/config";

import { DateFormatterProvider, EnvironmentProvider, ThemeProvider } from "@verstat/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Frame } from "./Frame";

const root = document.getElementById("root");

if (root) {
	createRoot(root).render(
		<StrictMode>
			<EnvironmentProvider>
				<ThemeProvider>
					<DateFormatterProvider>
						<Frame />
					</DateFormatterProvider>
				</ThemeProvider>
			</EnvironmentProvider>
		</StrictMode>,
	);
}
