import { checkSession, SessionProvider } from "@verstat/auth/client";
import { AccountScreen, LoginScreen, RequireSession, UserTile } from "@verstat/auth/screens";
import { useTranslation } from "@verstat/i18n";
import { Button, Switch } from "@verstat/ui";
import { useState } from "react";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { DEMO_EMAIL, DEMO_PASSWORD, MemorySession } from "../demo/memory-session";

/** The server of the demo: made with the page, so it knows of nobody who signed in before. */
export const server = new MemorySession();

const STORAGE_PREFIX = "verstat_auth_demo";
// The page is loaded anew, and its server with it: the mark of a former signing in is stale.
localStorage.removeItem(`${STORAGE_PREFIX}_is_logged_in`);

/** The screens at work, over a server inside the page that a reader may silence. */
export function ScreensDemo(): React.ReactElement {
	const { t } = useTranslation("authScreens");
	const [isReachable, setIsReachable] = useState(true);
	/** The application of the demo starts anew with it, as after a reload of the page. */
	const [start, setStart] = useState(0);

	return (
		<ShowcasePanel
			title={t("screens.live.title")}
			lead={t("screens.live.lead", { email: DEMO_EMAIL, password: DEMO_PASSWORD })}
			className="space-y-6"
		>
			<div className="flex flex-wrap items-center gap-3">
				<Button
					variant="outlined"
					onClick={() => {
						server.endSession();
						checkSession();
					}}
				>
					{t("screens.live.end")}
				</Button>
				<Button variant="outlined" onClick={() => setStart((current) => current + 1)}>
					{t("screens.live.reload")}
				</Button>
				<div className="w-64">
					<Switch
						label={t("screens.live.reachable")}
						checked={isReachable}
						onChange={(value) => {
							server.isReachable = value === true;
							setIsReachable(value === true);
						}}
					/>
				</div>
			</div>
			{/* The screens fill the window of an application; here they fill the frame of the demo. */}
			<div className="overflow-hidden rounded-container border border-outline-variant bg-ground [&_main]:min-h-140">
				<SessionProvider key={start} port={server} storagePrefix={STORAGE_PREFIX}>
					<RequireSession
						actions={null}
						login={
							<LoginScreen
								subtitle={t("screens.live.application")}
								forgotten={t("screens.live.forgotten")}
								// The page has a corner of its own, and is about more than this screen.
								actions={null}
								autoFocus={false}
							/>
						}
					>
						<div className="space-y-4 p-4">
							<div className="max-w-60">
								<UserTile />
							</div>
							<AccountScreen />
						</div>
					</RequireSession>
				</SessionProvider>
			</div>
		</ShowcasePanel>
	);
}
