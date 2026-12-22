import "./styles.css";
// The brand first: the key of the chosen language, which i18next reads as it starts, is made of the
// prefix of the brand.
import "./app/configure";
// i18next before the first render: the dictionaries are needed in the first frame.
import "./i18n/config";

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
