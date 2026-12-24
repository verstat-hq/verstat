import { useTranslation } from "@verstat/i18n";
import { useMemo } from "react";
import { useLayoutMode } from "../../../environment/useLayoutMode.js";
import { BottomSheet } from "../BottomSheet/index.js";
import { useConfirm } from "../Confirm/index.js";
import { PreviewActionBar } from "../PreviewActionBar/index.js";
import { SideDrawer } from "../SideDrawer/index.js";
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

	isLoading?: boolean;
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
	 * half of the previews would forget it. A destructive action always; the rest, if a text
	 * is given.
	 *
	 * The question itself is drawn by `ConfirmProvider` — before it, the shell kept its own
	 * copy of this mechanism, and that copy wasn't available to lists, which deleted records
	 * without asking.
	 */
	async function select(action: PreviewAction): Promise<void> {
		if (action.kind !== "destructive" && !action.confirm) {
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

	const ready = !isLoading && !notFound && !error;

	const header = (
		<>
			{(leading || subtitle) && (
				<div className="flex items-center gap-2 pt-1 text-sm text-on-surface-variant">
					{leading}
					{subtitle}
				</div>
			)}
			{ready && actions && actions.length > 0 && (
				<PreviewActionBar actions={actions} onSelect={(action) => void select(action)} />
			)}
		</>
	);

	// With the link to the passport at the bottom, the overlay itself pads the end of its content.
	const body = (
		<div className={passportHref ? undefined : "pb-2"}>
			{isLoading && <p className="py-6 text-sm text-on-surface-variant">{t("select.loading")}</p>}

			{/* No record isn't a failure: the preview was opened from an outdated list or by a
			    link to a deleted record. There is no "Try again" button here, on purpose. */}
			{!isLoading && notFound && (
				<p className="py-6 text-sm text-on-surface-variant">{t("preview.notFound")}</p>
			)}

			{!isLoading && !notFound && error && (
				<div className="flex items-center justify-between gap-3 py-6">
					<p className="text-sm text-error">{error.message}</p>
					{onRetry && (
						<button
							type="button"
							onClick={onRetry}
							className="shrink-0 text-sm font-semibold text-primary hover:underline cursor-pointer"
						>
							{t("preview.retry")}
						</button>
					)}
				</div>
			)}

			{ready && (
				<PreviewContext.Provider value={context}>
					<div className="space-y-6">{children}</div>
				</PreviewContext.Provider>
			)}
		</div>
	);

	const passport = passportHref ? (
		<a
			href={passportHref}
			className="inline-flex items-center text-sm font-semibold text-primary hover:underline"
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
					{body}
				</SideDrawer>
			)}
		</>
	);
}
