import { AccountScreen, UserTile } from "@verstat/auth/screens";
import { Link, Route, Routes } from "react-router";

/** An application of two pages, as small as the sample needs: the shell and the menu are its own. */
export function Acme(): React.ReactElement {
	return (
		<>
			<UserTile profileLink={<Link to="/account" />} />
			<Routes>
				<Route path="/account" element={<AccountScreen />} />
			</Routes>
		</>
	);
}
