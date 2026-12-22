import { lazy } from "react";
import type { TabPages } from "../../types";

const pending = lazy(() => import("../../PendingPage"));

/** The group of dates and time: the pickers of the kit and the calendar they share. */
export const tabs: TabPages = {
	overview: pending,
	"date-picker": pending,
	"date-time-picker": pending,
	"date-time-range-picker": pending,
	"time-picker": pending,
	"duration-picker": pending,
	"calendar-grid": pending,
	"picker-wrapper": pending,
};
