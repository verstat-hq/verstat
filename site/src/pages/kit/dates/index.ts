import { lazy } from "react";
import type { TabPages } from "../../types";

/** The group of dates and time: the pickers of the kit and the calendar they share. */
export const tabs: TabPages = {
	overview: lazy(() => import("./OverviewPage")),
	"date-picker": lazy(() => import("./DatePickerStand")),
	"date-time-picker": lazy(() => import("./DateTimePickerStand")),
	"date-time-range-picker": lazy(() => import("./DateTimeRangePickerStand")),
	"time-picker": lazy(() => import("./TimePickerStand")),
	"duration-picker": lazy(() => import("./DurationPickerStand")),
	"calendar-grid": lazy(() => import("./CalendarGridStand")),
	"picker-wrapper": lazy(() => import("./PickerWrapperStand")),
};
