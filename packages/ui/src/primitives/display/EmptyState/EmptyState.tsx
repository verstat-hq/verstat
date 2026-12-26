import { type LucideIcon, TriangleAlert } from "lucide-react";
import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { cn } from "../../../utils/cn.js";
import { handOverFocus, holdFocus } from "../../../utils/hold-focus.js";
import { cva } from "../../../utils/variants.js";
import { Button } from "../../actions/Button/index.js";

export interface EmptyStateAction {
	/** Says what will happen, by the same words as the button of the same action elsewhere. */
	label: string;
	icon?: LucideIcon;
	onClick: () => void;
	/** The action is going on: the button shows it, and can't be pressed again. */
	loading?: boolean;
}

export interface EmptyStateProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> {
	/** What isn't here, or what is wrong. In a small place it is enough by itself. */
	title: string;
	/** Why it is so, or what to do about it: a line or two. */
	description?: React.ReactNode;
	/** The icon of what would be here. An error has its own. */
	icon?: LucideIcon;
	/** The one thing to do about it. */
	action?: EmptyStateAction;
	/** A quieter way out beside it. */
	secondaryAction?: EmptyStateAction;
	/** `"error"`: it couldn't be shown, which isn't the same as there being nothing. */
	tone?: "neutral" | "error";
	/** `"md"` in place of a list or a screen, `"sm"` inside a panel, a card or a popover. */
	size?: "sm" | "md";
}

const rootVariants = cva(
	// `wrap-anywhere`: a long word, such as what was searched for, has to stay in its place.
	// It takes the width of its place and stands in the middle of it, with lines short enough to read.
	"flex w-full flex-col items-center text-center wrap-anywhere *:max-w-md",
	{ variants: { size: { sm: "px-4 py-6", md: "px-6 py-10" } } },
);

const iconVariants = cva("flex shrink-0 items-center justify-center rounded-pill", {
	variants: {
		size: { sm: "mb-2.5 size-9", md: "mb-4 size-14" },
		tone: {
			neutral: "bg-surface-container-high text-on-surface-variant",
			error: "bg-error-container text-on-error-container",
		},
	},
});

/**
 * What stands in place of records when there are none: what isn't here, why, and what to do.
 *
 * Its button often goes by being pressed, such as "Try again". Then the focus goes to the area around
 * marked `data-focus-home`, as those of `Table` and `VirtualList` are, or to the nearest box that stays.
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
	(
		{
			title,
			description,
			icon,
			action,
			secondaryAction,
			tone = "neutral",
			size = "md",
			className,
			...props
		},
		ref,
	) => {
		const rootRef = useRef<HTMLDivElement>(null);
		useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

		// The cleanup runs while the element is still in the document, and has the focus.
		useLayoutEffect(() => {
			const root = rootRef.current;
			return () => {
				if (root?.contains(document.activeElement)) handOverFocus(root);
			};
		}, []);

		// A button that is loading is disabled, and a disabled one loses the focus: the block keeps it
		// until the button is back, or goes.
		const isLoading = Boolean(action?.loading || secondaryAction?.loading);
		useLayoutEffect(() => {
			const focused = document.activeElement;
			if (isLoading && rootRef.current?.contains(focused) && focused?.matches(":disabled")) {
				holdFocus(rootRef.current);
			}
		}, [isLoading]);

		const isSmall = size === "sm";
		const Icon = icon ?? (tone === "error" ? TriangleAlert : undefined);
		const button = (item: EmptyStateAction, variant: "tonal" | "text") => (
			<Button
				variant={variant}
				size={size}
				icon={item.icon && <item.icon className="size-4" />}
				loading={item.loading}
				onClick={item.onClick}
			>
				{item.label}
			</Button>
		);

		return (
			<div
				ref={rootRef}
				role={tone === "error" ? "alert" : undefined}
				className={cn(rootVariants({ size }), className)}
				{...props}
			>
				{Icon && (
					<span aria-hidden="true" className={iconVariants({ size, tone })}>
						<Icon className={isSmall ? "size-[18px]" : "size-6"} strokeWidth={isSmall ? 2 : 1.75} />
					</span>
				)}
				<p
					className={cn(
						"text-balance text-on-surface",
						isSmall ? "font-semibold text-body" : "font-title text-card-title",
					)}
				>
					{title}
				</p>
				{description && (
					<div
						className={cn(
							"mt-1 text-pretty text-on-surface-variant",
							isSmall ? "text-caption" : "text-body",
						)}
					>
						{description}
					</div>
				)}
				{(action || secondaryAction) && (
					<div
						className={cn(
							"flex flex-wrap items-center justify-center gap-2",
							isSmall ? "mt-3" : "mt-5",
						)}
					>
						{action && button(action, "tonal")}
						{secondaryAction && button(secondaryAction, "text")}
					</div>
				)}
			</div>
		);
	},
);

EmptyState.displayName = "EmptyState";
