// The storage first, then the brand: the key under which the language is kept is made of its prefix.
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
