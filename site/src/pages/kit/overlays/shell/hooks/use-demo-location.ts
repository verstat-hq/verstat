import type { NavWorkspaceItem } from "@verstat/ui";
import { useCallback, useState } from "react";

/** Where the nested shell is: what an application would keep in its address. */
export interface DemoLocation {
	workspaceId: string;
	moduleId: string;
	tabId: string | undefined;
}

export interface DemoLocationState {
	location: DemoLocation;
	/** Goes to a workspace: to its first module and first tab. */
	selectWorkspace: (workspaceId: string) => void;
	/** Goes to a module; without a tab, to its first one. */
	selectModule: (workspaceId: string, moduleId: string, tabId?: string) => void;
}

/**
 * A place that exists in the given navigation: an unknown identifier is replaced by the first one in
 * order. Needed when a stand changes the navigation, one workspace instead of three, while the place
 * kept is in the one taken away.
 */
export function resolveLocation(
	workspaces: NavWorkspaceItem[],
	wanted: Partial<DemoLocation>,
): DemoLocation {
	const workspace = workspaces.find((item) => item.id === wanted.workspaceId) ?? workspaces[0];
	const module =
		workspace?.modules.find((item) => item.id === wanted.moduleId) ?? workspace?.modules[0];
	const tab = module?.tabs?.find((item) => item.id === wanted.tabId) ?? module?.tabs?.[0];

	return {
		workspaceId: workspace?.id ?? "",
		moduleId: module?.id ?? "",
		tabId: tab?.id,
	};
}

/**
 * The place of the nested shell, a local state of the page of the stand. The nested shell doesn't
 * change the address of the site: a move in its menu stays inside the frame.
 */
export function useDemoLocation(workspaces: NavWorkspaceItem[]): DemoLocationState {
	const [wanted, setWanted] = useState<Partial<DemoLocation>>({});

	const selectWorkspace = useCallback((workspaceId: string): void => {
		setWanted({ workspaceId });
	}, []);

	const selectModule = useCallback(
		(workspaceId: string, moduleId: string, tabId?: string): void => {
			setWanted({ workspaceId, moduleId, tabId });
		},
		[],
	);

	return { location: resolveLocation(workspaces, wanted), selectWorkspace, selectModule };
}
