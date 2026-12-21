import { useContext } from "react";
import { EnvironmentContext } from "./EnvironmentContext.js";
import type { EnvironmentState } from "./types.js";

/**
 * The whole state of the environment: viewport, device, capabilities, layoutMode.
 * Must be called inside an <EnvironmentProvider>.
 */
export function useEnvironment(): EnvironmentState {
	const context = useContext(EnvironmentContext);
	if (!context) {
		throw new Error("useEnvironment must be called inside an <EnvironmentProvider>");
	}
	return context;
}
