import { useTranslation } from "@verstat/i18n";
import { RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { getBrand } from "../../../brand/brand.js";
import { cn } from "../../../utils/cn.js";
import { Button } from "../../actions/Button/index.js";

export interface UpdatePromptModalProps {
	/** Whether the modal window is open */
	open: boolean;
	/** Called on a click on "Reload now" */
	onReload: () => void;
	/** Called on a click on "Later" */
	onLater?: () => void;
	/** Title (optional) */
	title?: string;
	/** Description (optional) */
	description?: string;
	/** Text of the reload button */
	reloadLabel?: string;
	/** Text of the button that postpones */
	laterLabel?: string;
}

export function UpdatePromptModal({
	open,
	onReload,
	onLater,
	title,
	description,
	reloadLabel,
	laterLabel,
}: UpdatePromptModalProps) {
	// The namespace is explicit: applications default to `common`, and the texts of the window
	// are in `ui`.
	const { t } = useTranslation("ui");
	const [isReloading, setIsReloading] = useState(false);
	// An id of its own for the title: a fixed one would be the same in two windows on a page.
	const titleId = useId();

	// A closed window forgets that a reload was started: the component stays mounted, and
	// without the reset a window opened again would stand with disabled buttons if the reload
	// didn't happen the last time.
	useEffect(() => {
		if (!open) setIsReloading(false);
	}, [open]);

	if (!open) return null;

	const handleReload = () => {
		setIsReloading(true);
		onReload();
	};

	const modalTitle = title ?? t("pwa.updateAvailable");
	// The name of the brand is empty until the product sets it: the text without a name is a text
	// of its own, not the one with a name and a gap in its place.
	const brandName = getBrand().name;
	const modalDescription =
		description ??
		(brandName
			? t("pwa.updateDescription", { brand: brandName })
			: t("pwa.updateDescriptionWithoutBrand"));
	const reloadText = reloadLabel ?? t("pwa.reloadNow");
	const laterText = laterLabel ?? t("pwa.later");

	return (
		<div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-scrim backdrop-blur-xs animate-in fade-in duration-200">
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby={titleId}
				className={cn(
					"w-full max-w-md rounded-container bg-surface border border-outline-variant p-6 shadow-elevation-4",
					"flex flex-col gap-4 text-on-surface animate-in slide-in-from-bottom-4 duration-300",
				)}
			>
				{/* Header Section with Icon */}
				<div className="flex items-start gap-4">
					<div className="flex items-center justify-center w-12 h-12 rounded-pill bg-primary-container text-on-primary-container shrink-0">
						<Sparkles className="w-6 h-6 animate-pulse" />
					</div>
					<div className="flex flex-col gap-1">
						<h2 id={titleId} className="text-lg font-bold leading-tight">
							{modalTitle}
						</h2>
						<p className="text-sm text-on-surface-variant leading-relaxed">{modalDescription}</p>
					</div>
				</div>

				{/* Actions */}
				<div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant/50">
					{onLater && (
						<Button variant="text" size="md" onClick={onLater} disabled={isReloading}>
							{laterText}
						</Button>
					)}
					<Button
						variant="filled"
						size="md"
						onClick={handleReload}
						disabled={isReloading}
						className="gap-2 font-medium"
					>
						<RefreshCw className={cn("w-4 h-4", isReloading && "animate-spin")} />
						{reloadText}
					</Button>
				</div>
			</div>
		</div>
	);
}
