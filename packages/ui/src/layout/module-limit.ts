import { useEffect } from "react";
import { isDevelopment } from "../utils/is-development.js";
import type { NavWorkspaceItem } from "./DesktopSidebar/index.js";

/** The modules of a workspace that a phone shows: the places of its bottom navigation. */
export const MODULE_LIMIT = 5;

/**
 * Writes an error to the console, in development, for the workspaces with more modules than a
 * phone shows. The bottom navigation of a phone draws the first five, and nothing else on a phone
 * offers the rest: a module dropped without a word is found by a person on a phone, not by the
 * developer. The shell still shows five; how a project keeps within them is the project's.
 *
 * Every workspace is checked, in either layout: a wide screen shows all the modules, and the
 * developer, who works on one, learns of the limit before a phone drops anything.
 */
export function useModuleLimit(workspaces: readonly NavWorkspaceItem[]): void {
	// A string, not the array: an application may build its tree anew at every render, and the
	// error is written once for the same tree.
	const overLimit = workspaces
		.filter((workspace) => workspace.modules.length > MODULE_LIMIT)
		.map((workspace) => `"${workspace.id}" with ${workspace.modules.length}`)
		.join(", ");

	useEffect(() => {
		if (overLimit === "" || !isDevelopment()) return;
		console.error(
			`AppShell: a workspace has at most ${MODULE_LIMIT} modules — the bottom navigation of a phone shows ${MODULE_LIMIT}, and a phone offers the rest nowhere. Over the limit: ${overLimit}. The rule: node_modules/@verstat/ui/docs/ui.md`,
		);
	}, [overLimit]);
}
