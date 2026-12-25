import { useContext } from "react";
import { detectHand } from "./detector.js";
import { EnvironmentContext } from "./EnvironmentContext.js";
import type { Hand } from "./types.js";

/**
 * What the application is worked with, for a component whose numbers aren't in the styles, such as the
 * rows of the table. Without a provider it is a finger, the same as in the styles until the provider
 * writes `data-hand`. Inner, not exported: the styles take it by the variant `mouse:`.
 */
export function useHand(): Hand {
	const environment = useContext(EnvironmentContext);
	return environment ? detectHand(environment.device.type, environment.layoutMode) : "finger";
}
