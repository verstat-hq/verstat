import { useContext } from "react";
import { EnvironmentContext } from "./EnvironmentContext.js";

/**
 * Whether the layout is that of a phone, for a component that opens a sheet there and a panel elsewhere.
 * Without a provider it is not, so the component works outside an application too. Inner, not exported:
 * a screen takes `useLayoutMode`.
 */
export function usePhoneLayout(): boolean {
	return useContext(EnvironmentContext)?.layoutMode === "mobile";
}
