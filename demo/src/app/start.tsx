import "../styles.css";
// The storage first: the language and the theme are read from it.
import "./storage";
import "./configure";
import "../i18n/config";

import { ErrorBoundary } from "@verstat/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

const root = document.getElementById("root");

if (root) {
	createRoot(root).render(
		<StrictMode>
			<ErrorBoundary>
				<App />
			</ErrorBoundary>
		</StrictMode>,
	);
}
