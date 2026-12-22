import { lazy } from "react";
import type { TabPages } from "../../types";

const pending = lazy(() => import("../../PendingPage"));

/** The foundations of the kit: its colors, shape and type, theme and palette, icons and environment. */
export const tabs: TabPages = {
	colors: pending,
	"shape-and-type": pending,
	"theme-and-palette": pending,
	icons: pending,
	environment: pending,
};
