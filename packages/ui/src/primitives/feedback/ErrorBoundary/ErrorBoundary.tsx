import { useTranslation } from "@verstat/i18n";
import { AlertTriangle, RefreshCw, Trash2 } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { cn } from "../../../utils/cn.js";
import { Button } from "../../actions/Button/index.js";

export interface ErrorFallbackProps {
	error?: Error | null;
	title?: string;
	description?: string;
	reloadLabel?: string;
	resetLabel?: string;
	/** What the reload button does. Without it, the button calls `window.location.reload()`. */
	onReload?: () => void;
	/**
	 * The product's own reset: what its application keeps and has to clear before it starts
	 * again — a service worker, caches, storage. The kit clears nothing itself: without this
	 * prop there is no reset button.
	 */
	onResetCache?: () => void;
}

/**
 * The screen of an error that `ErrorBoundary` shows by default: the message of the error, a
 * reload button and, when the product gives `onResetCache`, a reset button.
 */
export function DefaultErrorFallback({
	error,
	title: titleProp,
	description: descriptionProp,
	reloadLabel: reloadLabelProp,
	resetLabel: resetLabelProp,
	onReload,
	onResetCache,
}: ErrorFallbackProps) {
	// The second argument is a fallback text: this is the screen of last resort, and the
	// application may have failed precisely because the localization didn't come up — then
	// `t` returns the fallback, not the key.
	const { t } = useTranslation("ui");
	const title = titleProp ?? t("errorBoundary.title", "Something went wrong");
	// Clearing the cache is advised only where the screen offers it.
	const description =
		descriptionProp ??
		(onResetCache
			? t(
					"errorBoundary.description",
					"An unexpected error occurred. Try reloading the page or clearing the cache.",
				)
			: t(
					"errorBoundary.descriptionWithoutReset",
					"An unexpected error occurred. Try reloading the page.",
				));
	const reloadLabel = reloadLabelProp ?? t("errorBoundary.reload", "Reload page");
	const resetLabel = resetLabelProp ?? t("errorBoundary.reset", "Clear cache and restart");

	const handleReload = () => {
		if (onReload) {
			onReload();
		} else {
			window.location.reload();
		}
	};

	return (
		<div className="min-h-screen w-full flex items-center justify-center p-4 bg-surface text-on-surface">
			<div
				role="alert"
				aria-live="assertive"
				className={cn(
					"w-full max-w-md rounded-container bg-surface-container border border-outline-variant p-6 shadow-elevation-3",
					"flex flex-col gap-6 text-on-surface animate-in fade-in duration-300",
				)}
			>
				{/* Icon and Message */}
				<div className="flex items-start gap-4">
					<div className="flex items-center justify-center w-12 h-12 rounded-full bg-error/10 text-error shrink-0">
						<AlertTriangle className="w-6 h-6" />
					</div>
					<div className="flex flex-col gap-1">
						<h1 className="text-lg font-bold leading-tight">{title}</h1>
						<p className="text-sm text-on-surface-variant leading-relaxed">{description}</p>
					</div>
				</div>

				{/* Error Details (if available) */}
				{error?.message && (
					<div className="p-3 rounded-control bg-surface-container-high border border-outline-variant/60 text-xs font-mono text-on-surface-variant overflow-x-auto max-h-24">
						{error.message}
					</div>
				)}

				{/* Actions */}
				<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2 border-t border-outline-variant/50">
					{onResetCache && (
						<Button
							variant="outlined"
							size="md"
							onClick={() => onResetCache()}
							className="gap-2 text-error border-error/30 hover:bg-error/10"
						>
							<Trash2 className="w-4 h-4" />
							{resetLabel}
						</Button>
					)}
					<Button variant="filled" size="md" onClick={handleReload} className="gap-2">
						<RefreshCw className="w-4 h-4" />
						{reloadLabel}
					</Button>
				</div>
			</div>
		</div>
	);
}

export interface ErrorBoundaryProps {
	children: ReactNode;
	fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
	onError?: (error: Error, errorInfo: ErrorInfo) => void;
	title?: string;
	description?: string;
	reloadLabel?: string;
	resetLabel?: string;
	/**
	 * What the reload button of the default fallback does. Without it, the button calls
	 * `window.location.reload()`. A custom `fallback` doesn't get it.
	 */
	onReload?: () => void;
	/**
	 * The product's own reset, for the default fallback: what its application keeps and has
	 * to clear before it starts again — a service worker, caches, storage. The kit clears
	 * nothing itself: without this prop the default fallback has no reset button. A custom
	 * `fallback` doesn't get it.
	 */
	onResetCache?: () => void;
}

interface ErrorBoundaryState {
	hasError: boolean;
	error: Error | null;
}

/**
 * Catches an error in the tree under it and shows `fallback`, or else
 * `DefaultErrorFallback`. The kit only shows the error: how the application recovers — its
 * reload, its reset — is the product's, through `onReload` and `onResetCache`.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
	public override state: ErrorBoundaryState = {
		hasError: false,
		error: null,
	};

	public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
		return { hasError: true, error };
	}

	public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
		console.error("Uncaught error captured by ErrorBoundary:", error, errorInfo);
		this.props.onError?.(error, errorInfo);
	}

	private reset = (): void => {
		this.setState({ hasError: false, error: null });
	};

	public override render(): ReactNode {
		if (this.state.hasError) {
			const { fallback } = this.props;

			if (typeof fallback === "function" && this.state.error) {
				return fallback(this.state.error, this.reset);
			}

			if (fallback && typeof fallback !== "function") {
				return fallback;
			}

			return (
				<DefaultErrorFallback
					error={this.state.error}
					title={this.props.title}
					description={this.props.description}
					reloadLabel={this.props.reloadLabel}
					resetLabel={this.props.resetLabel}
					onReload={this.props.onReload}
					onResetCache={this.props.onResetCache}
				/>
			);
		}

		return this.props.children;
	}
}
