import { lazy } from "react";
import type { TabPages } from "../../types";

/** The group of display: what the kit shows data with, and its tabs of navigation. */
export const tabs: TabPages = {
	overview: lazy(() => import("./OverviewPage")),
	card: lazy(() => import("./CardStand")),
	"settings-section": lazy(() => import("./SettingsSectionStand")),
	alert: lazy(() => import("./AlertStand")),
	badge: lazy(() => import("./BadgeStand")),
	chip: lazy(() => import("./ChipStand")),
	count: lazy(() => import("./CountStand")),
	avatar: lazy(() => import("./AvatarStand")),
	tooltip: lazy(() => import("./TooltipStand")),
	table: lazy(() => import("./TableStand")),
	"virtual-list": lazy(() => import("./VirtualListStand")),
	"empty-state": lazy(() => import("./EmptyStateStand")),
	skeleton: lazy(() => import("./SkeletonStand")),
	"time-series-chart": lazy(() => import("./TimeSeriesChartStand")),
	"preview-section": lazy(() => import("./PreviewSectionStand")),
	"value-list": lazy(() => import("./ValueListStand")),
	logo: lazy(() => import("./LogoStand")),
	tabs: lazy(() => import("./TabsStand")),
	"tab-view": lazy(() => import("./TabViewStand")),
};
