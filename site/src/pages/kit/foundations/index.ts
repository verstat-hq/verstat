import { lazy } from "react";
import type { TabPages } from "../../types";

/** The foundations of the kit: its colors, shape and type, theme and palette, icons and environment. */
export const tabs: TabPages = {
	colors: lazy(() => import("./ColorsStand")),
	"shape-and-type": lazy(() => import("./ShapeAndTypeStand")),
	"theme-and-palette": lazy(() => import("./ThemeAndPaletteStand")),
	icons: lazy(() => import("./IconsStand")),
	environment: lazy(() => import("./EnvironmentStand")),
};
