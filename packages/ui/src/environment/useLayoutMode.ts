import type { LayoutMode } from "./types.js";
import { useEnvironment } from "./useEnvironment.js";

/**
 * The layout mode of the navigation alone: 'mobile' or 'desktop'.
 */
export function useLayoutMode(): LayoutMode {
	const { layoutMode } = useEnvironment();
	return layoutMode;
}
