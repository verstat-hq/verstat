import { AccountScreen, UserTile } from "@verstat/auth/screens";
import { Route, Routes, useNavigate } from "react-router";

/** An application of two pages, as small as the sample needs: the shell and the menu are its own. */
export function Acme(): React.ReactElement {
	const navigate = useNavigate();

	return (
		<>
			<UserTile onOpenAccount={() => navigate("/account")} />
			<Routes>
				<Route path="/account" element={<AccountScreen />} />
			</Routes>
		</>
	);
}
