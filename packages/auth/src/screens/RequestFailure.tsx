import { useTranslation } from "@verstat/i18n";
import { Alert, AlertDescription } from "@verstat/ui";
import { useEffect, useRef } from "react";
import { AUTH_NAMESPACE } from "./locales/index.js";
import type { RequestErrorKey } from "./request-error-key.js";

export interface RequestFailureProps {
	/** `null`: the request hasn't failed, and nothing is drawn. */
	reason: RequestErrorKey | null;
}

/**
 * Why a request was refused, when it isn't about one field: above the button, and until the next try.
 *
 * It scrolls itself into sight: over the keyboard of a phone a window shows two fields and its buttons,
 * and what stands under them comes unseen.
 *
 * The windows of the account take it too, and not `error` of `FormShell`, which has one phrase for every
 * failure: "too many attempts, wait" has to be said in words of its own.
 */
export function RequestFailure({ reason }: RequestFailureProps): React.ReactElement | null {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const alertRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (reason) alertRef.current?.scrollIntoView({ block: "nearest" });
	}, [reason]);

	if (!reason) return null;

	return (
		<Alert ref={alertRef} variant="error">
			<AlertDescription>{t(reason)}</AlertDescription>
		</Alert>
	);
}
