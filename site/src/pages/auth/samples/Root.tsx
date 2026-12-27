import { httpSession, SessionProvider } from "@verstat/auth/client";
import { LoginScreen, RequireSession } from "@verstat/auth/screens";
import { Acme } from "./Acme";

export function Root(): React.ReactElement {
	return (
		<SessionProvider port={httpSession} storagePrefix="acme">
			<RequireSession login={<LoginScreen subtitle="Acme" />}>
				<Acme />
			</RequireSession>
		</SessionProvider>
	);
}
