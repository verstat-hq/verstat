import { useTranslation } from "@verstat/i18n";
import { EmptyState, StandaloneShell, type StandaloneShellProps, StartScreen } from "@verstat/ui";
import { CloudOff } from "@verstat/ui/icons";
import { useState } from "react";
import { useSession } from "../client/use-session.js";
import { AUTH_NAMESPACE } from "./locales/index.js";

/**
 * `logo` and `actions` are those of `StandaloneShell` of the kit: they stand on the page of a server
 * that doesn't answer, and the logo is on the start screen too.
 */
export interface RequireSessionProps extends Pick<StandaloneShellProps, "logo" | "actions"> {
	/** What a guest sees: `<LoginScreen />`, or a screen of sign-in of your own. */
	login: React.ReactNode;
	children: React.ReactNode;
}

/**
 * The guard of the screens: the content for whoever has signed in, the screen of sign-in for a
 * guest, at the same address, and the start screen while the server is being asked.
 *
 * When the server doesn't answer, it is said so, with a button: a "loading" without an end couldn't
 * be told from a breakdown. The session repeats the question by itself, and the button only hurries
 * it.
 */
export function RequireSession({
	login,
	logo,
	actions,
	children,
}: RequireSessionProps): React.ReactElement {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const { status, retry } = useSession();
	const [isRetrying, setIsRetrying] = useState(false);

	async function handleRetry(): Promise<void> {
		setIsRetrying(true);
		await retry();
		setIsRetrying(false);
	}

	if (status === "authenticated") return <>{children}</>;
	if (status === "guest") return <>{login}</>;
	if (status === "loading") return <StartScreen logo={logo} />;

	return (
		<StandaloneShell variant="message" logo={logo} actions={actions}>
			<EmptyState
				tone="error"
				icon={CloudOff}
				title={t("session.unavailableTitle")}
				description={t("session.unavailableText")}
				action={{
					label: t("session.retry"),
					onClick: () => void handleRetry(),
					loading: isRetrying,
				}}
			/>
		</StandaloneShell>
	);
}
