import * as RadixTooltip from "@radix-ui/react-tooltip";
import { forwardRef, useState } from "react";
import { cn } from "../../../utils/cn.js";
import { panelInWindow } from "../../../utils/panel-in-window.js";
import { usePortalContainer } from "../../../utils/use-portal-container.js";

export interface TooltipProps
	extends Omit<React.HTMLAttributes<HTMLDivElement>, "content" | "children"> {
	/** The text of the tooltip. An empty value means no tooltip: the element renders as it is. */
	content: React.ReactNode;
	/** The element the tooltip belongs to: one, which takes a `ref` and events. */
	children: React.ReactElement;
	/** The side the tooltip stands on; at the edge of the screen it moves over by itself. */
	side?: "top" | "right" | "bottom" | "left";
	/** The delay before showing on hover, ms. */
	delay?: number;
	/**
	 * The element is disabled and takes no events: the native `disabled`. The
	 * tooltip is then held by a wrapper: it catches the hover, joins the tab order and
	 * opens the tooltip on a press — a phone has no hover.
	 */
	disabledTrigger?: boolean;
	/** The classes of the wrapper of a disabled element, such as `flex w-full` for a button across the whole width. */
	triggerClassName?: string;
}

/** Disabled for a person, and still taking the focus and the events. */
function isAriaDisabled(element: React.ReactElement): boolean {
	const { "aria-disabled": disabled } = element.props as React.AriaAttributes;
	return disabled === true || disabled === "true";
}

/**
 * Tooltip: a short hint for an element; it appears on hover and on focus.
 *
 * **A disabled element is the main case the primitive was made for.** The native
 * `disabled` kills the events, and a tooltip hung on the button itself would never
 * open — exactly where a person most needs to learn why the action is not
 * available. With `disabledTrigger`, a wrapper holds the tooltip; the native `title`
 * won't do for the same reason, and besides, it can't be seen from the keyboard or
 * on a phone. An element with `aria-disabled` keeps its events and needs no wrapper; its
 * tooltip opens on a press as well.
 *
 * Every tooltip has its own provider: an application needn't remember to put one
 * at its root. The portal goes into the content of the nearest modal
 * (`usePortalContainer`), as for the other panels.
 *
 * @example
 * <Tooltip content="Not available yet" disabledTrigger>
 *   <Button disabled>Replace</Button>
 * </Tooltip>
 */
export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
	(
		{
			content,
			children,
			side = "top",
			delay = 300,
			disabledTrigger = false,
			triggerClassName,
			className,
			...props
		},
		ref,
	) => {
		const [open, setOpen] = useState(false);
		// The anchor node is in state, not in a ref: the portal mounts in a commit of its own.
		const [anchor, setAnchor] = useState<HTMLElement | null>(null);
		const portalContainer = usePortalContainer(anchor);

		if (content === null || content === undefined || content === "") return children;

		// Radix closes the tooltip on a press. On what is disabled, the press is exactly the question
		// "why can't I", on a phone especially.
		const answerPress = (event: React.MouseEvent): void => {
			event.preventDefault();
			setOpen(true);
		};

		return (
			<RadixTooltip.Provider delayDuration={delay}>
				<RadixTooltip.Root open={open} onOpenChange={setOpen}>
					<RadixTooltip.Trigger
						asChild
						ref={setAnchor as React.Ref<HTMLButtonElement>}
						onClick={isAriaDisabled(children) ? answerPress : undefined}
					>
						{disabledTrigger ? (
							// The wrapper of a disabled element is the technique from the documentation of
							// Radix Tooltip: the element itself takes no events. Three rules of a11y argue
							// with the technique, and each has its own answer.
							// biome-ignore lint/a11y/noStaticElementInteractions: the wrapper is the trigger of the tooltip — Radix puts the hover and the focus on it; a press only opens the tooltip
							// biome-ignore lint/a11y/useKeyWithClickEvents: from the keyboard, the focus itself opens the tooltip; no key is needed
							<span
								// biome-ignore lint/a11y/noNoninteractiveTabindex: a disabled button drops out of the tab order, and there is nowhere else to learn from the keyboard why it is not available
								tabIndex={0}
								// The element lets the pointer through: in some browsers a disabled button swallows
								// its events, and the wrapper would never learn of a hover over it.
								className={cn(
									"inline-flex cursor-not-allowed rounded-control *:pointer-events-none",
									triggerClassName,
								)}
								onClick={answerPress}
							>
								{children}
							</span>
						) : (
							children
						)}
					</RadixTooltip.Trigger>
					<RadixTooltip.Portal container={portalContainer}>
						<RadixTooltip.Content
							{...panelInWindow(() => setOpen(false))}
							ref={ref}
							side={side}
							sideOffset={6}
							collisionPadding={8}
							className={cn(
								"z-50 max-w-64 rounded-compact px-2 py-1",
								"bg-on-surface text-caption font-medium text-surface shadow-menu",
								"animate-in fade-in-0 zoom-in-95",
								"data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
								className,
							)}
							{...props}
						>
							{content}
						</RadixTooltip.Content>
					</RadixTooltip.Portal>
				</RadixTooltip.Root>
			</RadixTooltip.Provider>
		);
	},
);

Tooltip.displayName = "Tooltip";
