import { useTranslation } from "@verstat/i18n";
import { EmptyState } from "@verstat/ui";
import { useState } from "react";
import { useSession } from "../client/use-session.js";
import { AUTH_NAMESPACE } from "./locales/index.js";

export interface RequireSessionProps {
	/** What a guest sees: `<LoginScreen />`, or a screen of sign-in of your own. */
	login: React.ReactNode;
	children: React.ReactNode;
}

/**
 * The guard of the screens: the content for whoever has signed in, the screen of sign-in for a
 * guest, at the same address.
 *
 * When the server doesn't answer, it is said so, with a button: a "loading" without an end couldn't
 * be told from a breakdown. The session repeats the question by itself, and the button only hurries
 * it.
 */
export function RequireSession({ login, children }: RequireSessionProps): React.ReactElement {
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

	return (
		<main className="flex min-h-dvh items-center justify-center bg-ground p-4">
			{status === "loading" ? (
				<p role="status" className="text-body text-on-surface-variant">
					{t("session.loading")}
				</p>
			) : (
				<EmptyState
					tone="error"
					title={t("session.unavailableTitle")}
					description={t("session.unavailableText")}
					action={{
						label: t("session.retry"),
						onClick: () => void handleRetry(),
						loading: isRetrying,
					}}
				/>
			)}
		</main>
	);
}
