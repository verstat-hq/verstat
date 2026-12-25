import { Suspense } from "react";
import { Navigate, useParams } from "react-router";
import { KIT_PAGES, TEXT_PAGES } from "../pages/registry";
import { SITE_STRUCTURE } from "./site";
import { DEFAULT_PATH } from "./structure";

/**
 * The page of an address: `/<workspace>/<module>`, and in the kit `/kit/<module>/<tab>`. An address
 * the site doesn't have leads to the first page, a module of the kit without a tab to its first tab.
 *
 * `key` is the address: the state of a page — its settings, its open overlays — doesn't move to the
 * next page with the move.
 */
export function PageRoute(): React.ReactElement {
	const { workspaceId = "", moduleId = "", tabId } = useParams();
	const workspace = SITE_STRUCTURE.find((item) => item.id === workspaceId);
	const module = workspace?.modules.find((item) => item.id === moduleId);

	if (!module) return <Navigate to={DEFAULT_PATH} replace />;

	if (module.tabs) {
		const first = module.tabs[0];
		if (!tabId) {
			return (
				<Navigate to={first ? `/${workspaceId}/${moduleId}/${first}` : DEFAULT_PATH} replace />
			);
		}
		const TabPage = KIT_PAGES[moduleId]?.[tabId];
		if (!TabPage) return <Navigate to={DEFAULT_PATH} replace />;

		return (
			<Suspense fallback={null}>
				<TabPage key={`${workspaceId}/${moduleId}/${tabId}`} />
			</Suspense>
		);
	}

	if (tabId) return <Navigate to={`/${workspaceId}/${moduleId}`} replace />;
	const ModulePage = TEXT_PAGES[workspaceId]?.[moduleId];
	if (!ModulePage) return <Navigate to={DEFAULT_PATH} replace />;

	return (
		<Suspense fallback={null}>
			<ModulePage key={`${workspaceId}/${moduleId}`} />
		</Suspense>
	);
}

/** The address of a workspace alone leads to its first module. */
export function WorkspaceRoute(): React.ReactElement {
	const { workspaceId = "" } = useParams();
	const first = SITE_STRUCTURE.find((item) => item.id === workspaceId)?.modules[0];

	return <Navigate to={first ? `/${workspaceId}/${first.id}` : DEFAULT_PATH} replace />;
}
