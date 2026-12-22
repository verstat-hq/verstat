import { lazy } from "react";
import type { TabPages } from "../../types";

const pending = lazy(() => import("../../PendingPage"));

/** The group of display: what the kit shows data with, and its tabs of navigation. */
export const tabs: TabPages = {
	overview: pending,
	card: pending,
	alert: pending,
	badge: pending,
	chip: pending,
	count: pending,
	tooltip: pending,
	table: pending,
	"virtual-list": pending,
	"time-series-chart": pending,
	"preview-section": pending,
	logo: pending,
	tabs: pending,
	"tab-view": pending,
};
