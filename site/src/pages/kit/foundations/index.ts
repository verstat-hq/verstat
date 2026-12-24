import { lazy } from "react";
import type { TabPages } from "../../types";

/** The foundations of the kit: its colors, shape and type, theme and palette, answer to a press, icons and environment. */
export const tabs: TabPages = {
	colors: lazy(() => import("./ColorsStand")),
	"shape-and-type": lazy(() => import("./ShapeAndTypeStand")),
	"theme-and-palette": lazy(() => import("./ThemeAndPaletteStand")),
	press: lazy(() => import("./PressStand")),
	icons: lazy(() => import("./IconsStand")),
	environment: lazy(() => import("./EnvironmentStand")),
};
