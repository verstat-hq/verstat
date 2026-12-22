import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { PageRoute, WorkspaceRoute } from "./app/PageRoute";
import { Providers } from "./app/Providers";
import { ShellLayout } from "./app/ShellLayout";
import { buildRoot } from "./app/site";
import { DEFAULT_PATH } from "./app/structure";

export function App(): React.ReactElement {
	return (
		<Providers>
			<BrowserRouter basename={buildRoot()}>
				<Routes>
					<Route element={<ShellLayout />}>
						<Route path="/:workspaceId/:moduleId/:tabId?" element={<PageRoute />} />
					</Route>
					<Route path="/:workspaceId" element={<WorkspaceRoute />} />
					<Route path="*" element={<Navigate to={DEFAULT_PATH} replace />} />
				</Routes>
			</BrowserRouter>
		</Providers>
	);
}
