import { useTranslation } from "@verstat/i18n";
import { SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { useLayoutMode } from "../../../environment/useLayoutMode.js";
import { cn } from "../../../utils/cn.js";
import { EmptyState } from "../../display/EmptyState/index.js";
import { LoadingBar } from "../../display/Skeleton/index.js";
import { BottomSheet } from "../BottomSheet/index.js";
import { useConfirm } from "../Confirm/index.js";
import { PreviewActionBar } from "../PreviewActionBar/index.js";
import { SideDrawer } from "../SideDrawer/index.js";
import { PreviewSkeleton } from "./PreviewSkeleton.js";
import { PreviewContext, type PreviewContextValue } from "./preview-context.js";
import type { PreviewAction } from "./preview-types.js";

export interface PreviewShellProps {
	open: boolean;
	onClose: () => void;
	onExited?: () => void;

	/**
	 * Something has changed inside the preview.
	 *
	 * The shell puts it into the context and does nothing else with it: re-reading its
	 * entity and passing the fact up is the job of the preview, because the preview reads the
	 * data, not the shell.
	 */
	onChanged?: () => void;

	/** The title of the record, in one line. */
	title: string;
	/** A detail under the title: a role, a time, a state. */
	subtitle?: React.ReactNode;
	/** The leading element of the meta line: a dot of color, an avatar. */
	leading?: React.ReactNode;

	/**
	 * The address of the passport — the record's own page — if the entity has one.
	 *
	 * The only thing that stays **at the bottom**: the passport leads out of the preview
	 * instead of changing the record, and a miss on it costs nothing. The controls live in
	 * the header.
	 */
	passportHref?: string;

	/**
	 * This record isn't here yet: the skeleton stands in place of the content and of the actions. Not
	 * for a record that is here and is read again, as its content would be unmounted with what was
	 * typed in it: that is `isRefreshing`.
	 */
	isLoading?: boolean;
	/**
	 * The record that is shown is being read again: it stays as it is, with a line running at the
	 * top. While `isLoading`, `error` or `notFound` is set, it does nothing, so the flag of a reading
	 * may be passed as it is.
	 */
	isRefreshing?: boolean;
	error?: { message: string } | null;
	onRetry?: () => void;
	/** The record isn't found — a state of its own, not an error. */
	notFound?: boolean;

	actions?: PreviewAction[];
	children: React.ReactNode;
}

/**
 * The shell of a preview: the frame, the states and the action bar.
 *
 * **Not an engine.** The preview reads its data itself, and only the states arrive here. A
 * form engine reads inside itself, because reading is coupled with seeding the values and
 * with the diff; a preview has nothing to couple.
 *
 * **It is the provider of the context itself.** A form has two wrappers, because the object
 * of the form is created outside them; a preview has no such object.
 *
 * On a desktop — a panel on the right, not a modal: a preview doesn't interrupt the work but
 * shows a record, and the list behind it stays visible. On mobile — a Bottom Sheet.
 */
export function PreviewShell({
	open,
	onClose,
	onExited,
	onChanged,
	title,
	subtitle,
	leading,
	passportHref,
	isLoading = false,
	isRefreshing = false,
	error = null,
	onRetry,
	notFound = false,
	actions,
	children,
}: PreviewShellProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const isMobile = useLayoutMode() === "mobile";
	const confirm = useConfirm();

	const context = useMemo<PreviewContextValue>(
		() => ({ changed: () => onChanged?.(), close: onClose }),
		[onChanged, onClose],
	);

	/**
	 * The confirmation is asked by **the shell**, not by the author of the action: otherwise
	 * half of the previews would forget it. A destructive action does, unless it says by
	 * `confirm: false` that it can be undone; the rest, if a text is given.
	 *
	 * The question itself is drawn by `ConfirmProvider` — before it, the shell kept its own
	 * copy of this mechanism, and that copy wasn't available to lists, which deleted records
	 * without asking.
	 */
	async function select(action: PreviewAction): Promise<void> {
		if (action.confirm === false || (action.kind !== "destructive" && !action.confirm)) {
			action.onSelect();
			return;
		}

		const agreed = await confirm({
			title: action.confirm ?? t("preview.confirmTitle"),
			confirmLabel: action.label,
			// A destructive action is red; an action with a text of confirmation but without
			// destruction (such as "Send") doesn't have to be red.
			tone: action.kind === "destructive" ? "danger" : "neutral",
		});

		if (agreed) action.onSelect();
	}

	/**
	 * A record deleted from its own preview is gone while the shell is still on its way out. That
	 * it can't be found is no news to whoever has just deleted it, so what comes after the closing
	 * isn't said; what was said before it stays.
	 */
	const [saysMissing, setSaysMissing] = useState(notFound);
	if (open && saysMissing !== notFound) setSaysMissing(notFound);

	const ready = !isLoading && !notFound && !error;
	const readAgain = ready && isRefreshing;

	// At the top of what scrolls, over it and as wide as the shell: past the padding of a drawer and
	// of a sheet. It takes no room, so that nothing moves when it comes and goes.
	const line = readAgain && (
		<div className={cn("pointer-events-none sticky top-0 z-30 h-0", isMobile ? "-mx-4" : "-mx-6")}>
			<LoadingBar />
		</div>
	);

	const header = (
		<>
			{(leading || subtitle) && (
				<div className="flex items-center gap-2 pt-1 text-body text-on-surface-variant">
					{leading}
					{subtitle}
				</div>
			)}
			{ready && actions && actions.length > 0 && (
				<PreviewActionBar
					title={title}
					actions={actions}
					onSelect={(action) => void select(action)}
				/>
			)}
		</>
	);

	const body = (
		<>
			{isLoading && <PreviewSkeleton />}

			{/* No record isn't a failure: the preview was opened from an outdated list or by a
			    link to a deleted record. There is no "Try again" button here, on purpose. */}
			{!isLoading && notFound && saysMissing && (
				<EmptyState
					icon={SearchX}
					title={t("preview.notFound")}
					description={t("preview.notFoundText")}
				/>
			)}

			{!isLoading && !notFound && error && (
				<EmptyState
					tone="error"
					title={error.message}
					action={onRetry && { label: t("preview.retry"), onClick: onRetry }}
				/>
			)}

			{ready && (
				<PreviewContext.Provider value={context}>
					<div className="space-y-6" aria-busy={readAgain || undefined}>
						{children}
					</div>
				</PreviewContext.Provider>
			)}
		</>
	);

	const passport = passportHref ? (
		<a
			href={passportHref}
			className="inline-flex items-center text-body font-semibold text-primary hover:underline"
		>
			{t("preview.passport")}
		</a>
	) : undefined;

	return (
		<>
			{isMobile ? (
				<BottomSheet
					open={open}
					onClose={onClose}
					onExited={onExited}
					title={title}
					persistent={false}
					actions={passport}
				>
					{line}
					{/* A sheet has no slot for a header, so the meta and the actions go as the first
					    block of the content — but still at the top, not under the thumb. */}
					<div className="pb-4">{header}</div>
					{body}
				</BottomSheet>
			) : (
				<SideDrawer
					open={open}
					onClose={onClose}
					onExited={onExited}
					title={title}
					header={header}
					footer={passport}
				>
					{line}
					{body}
				</SideDrawer>
			)}
		</>
	);
}
