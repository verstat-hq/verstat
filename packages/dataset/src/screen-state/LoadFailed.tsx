import { useTranslation } from "@verstat/i18n";
import { EmptyState } from "@verstat/ui";

export interface LoadFailedProps {
	/** What couldn't be read; without it, the common "Couldn't load the data". */
	title?: string;
	/** Reads again. Without it there is nothing to repeat by, and no button. */
	onRetry?: () => void;
	/** `sm`, inside a card, a panel or a window. */
	size?: "sm" | "md";
	className?: string;
}

/**
 * The data couldn't be read: a block in the place of the records with the button "Try again".
 *
 * One for every screen, so that a failure of a reading never looks like an empty list, and offers
 * the same everywhere.
 */
export function LoadFailed({
	title,
	onRetry,
	size,
	className,
}: LoadFailedProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	return (
		<EmptyState
			tone="error"
			size={size}
			className={className}
			title={title ?? t("screenState.loadFailed")}
			action={onRetry && { label: t("screenState.retry"), onClick: onRetry }}
		/>
	);
}
