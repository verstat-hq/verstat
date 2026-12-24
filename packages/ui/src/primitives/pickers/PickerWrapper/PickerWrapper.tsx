import { Popover, PopoverContent, PopoverTrigger } from "@radix-ui/react-popover";
import { useTranslation } from "@verstat/i18n";
import type React from "react";
import { useRef } from "react";
import { useLayoutMode } from "../../../environment/useLayoutMode.js";
import { isOwnControl } from "../../../press/controls.js";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { BottomSheet } from "../../feedback/BottomSheet/index.js";

/** The keys that open the panel from a read-only field, as they open a list of choices. */
const OPENING_KEYS = ["Enter", " ", "ArrowDown"];

export interface PickerWrapperProps {
	/** Whether the panel is open */
	open: boolean;
	/** Called when the panel opens or closes */
	onOpenChange: (open: boolean) => void;
	/** The node of the trigger field */
	trigger: React.ReactNode;
	/** The content of the panel (a calendar, the columns of the time) */
	children: React.ReactNode;
	/** The title of the sheet or the popover */
	title?: string;
	/** Called on the "Apply" button */
	onApply?: () => void;
	/** Called on the "Reset" button */
	onRevert?: () => void;
	/** The text of the button that applies (by default, the kit's "Apply") */
	applyLabel?: string;
	/** The text of the button that resets (by default, the kit's "Reset") */
	revertLabel?: string;
	/** More CSS classes of PopoverContent */
	className?: string;
	/** Whether applying is disabled */
	applyDisabled?: boolean;
	/** The control is disabled: the panel doesn't open */
	disabled?: boolean;
}

/**
 * PickerWrapper — the adaptive container of every picker of dates and times.
 * It switches between a Radix Popover (a desktop) and a BottomSheet (a phone) by the layout mode
 * of the environment, `useLayoutMode()`, as the shell of the application does.
 * It has one bar of the actions "Reset" and "Apply".
 */
export function PickerWrapper({
	open,
	onOpenChange,
	trigger,
	children,
	title,
	onApply,
	onRevert,
	applyLabel: applyLabelProp,
	revertLabel: revertLabelProp,
	className,
	applyDisabled = false,
	disabled = false,
}: PickerWrapperProps) {
	const isMobile = useLayoutMode() === "mobile";
	const { t } = useTranslation("ui");
	const fieldRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const applyLabel = applyLabelProp ?? t("picker.apply");
	const revertLabel = revertLabelProp ?? t("picker.revert");

	const handleApply = () => {
		onApply?.();
		onOpenChange(false);
	};

	const handleRevert = () => {
		onRevert?.();
		onOpenChange(false);
	};

	/**
	 * A read-only field makes no click of `Enter` and `Space`, as a button does, so without this the
	 * panel can't be opened from the keyboard. A trigger of another kind keeps its keys: a button
	 * presses itself, and in a field that is typed into they are for the text.
	 */
	const handleKeyDown = (event: React.KeyboardEvent): void => {
		const { target } = event;
		if (!(target instanceof HTMLInputElement) || !target.readOnly) return;
		if (!OPENING_KEYS.includes(event.key) || event.ctrlKey || event.metaKey) return;
		// `Enter` in a field submits the form around it, and `Space` scrolls the page.
		event.preventDefault();
		// A held key is one press: "Apply" closes the panel by `Enter` and gives the focus back here.
		if (!event.repeat && !open && !disabled) onOpenChange(true);
	};

	// 1. A phone: BottomSheet
	// The opening hangs on the wrapper of the trigger: on a desktop PopoverTrigger does it itself,
	// and the controls needn't repeat the toggle in their onClick (two owners of the state cancelled
	// each other out, and the popover opened only on the second click).
	if (isMobile) {
		return (
			<>
				{/* biome-ignore lint/a11y/noStaticElementInteractions: the wrapper only passes on what is pressed in the trigger */}
				<div onClick={() => !disabled && onOpenChange(true)} onKeyDown={handleKeyDown}>
					{trigger}
				</div>
				<BottomSheet
					open={open}
					onClose={() => onOpenChange(false)}
					title={title}
					primaryAction={
						onApply
							? {
									label: applyLabel,
									onClick: handleApply,
									disabled: applyDisabled,
								}
							: undefined
					}
					secondaryAction={
						onRevert
							? {
									label: revertLabel,
									onClick: handleRevert,
								}
							: undefined
					}
				>
					{/* The sheet itself pads the bottom of its content. */}
					<div data-vaul-no-drag className="pt-2">
						{children}
					</div>
				</BottomSheet>
			</>
		);
	}

	// 2. A desktop: Radix Popover
	// A disabled control doesn't open the panel, as in the branch of the sheet. Closing always
	// passes: a panel opened before the control was disabled must be possible to put away.
	const handlePopoverOpenChange = (next: boolean): void => {
		if (next && disabled) return;
		onOpenChange(next);
	};

	/**
	 * The trigger is the `<input>` alone, and the icons of the field stand beside it: a press on the
	 * calendar or on the arrow would do nothing. A button in the field, such as the cross, is its own.
	 */
	const handleFieldClick = (event: React.MouseEvent<HTMLElement>): void => {
		const pressed = event.target as Node;
		if (!triggerRef.current || triggerRef.current.contains(pressed)) return;
		if (isOwnControl(pressed, event.currentTarget)) return;
		handlePopoverOpenChange(!open);
	};

	return (
		<Popover open={open} onOpenChange={handlePopoverOpenChange}>
			{/* `contents`: the wrapper listens, and takes no part in the layout. */}
			{/* biome-ignore lint/a11y/noStaticElementInteractions: the wrapper only passes on what is pressed in the trigger */}
			<div
				ref={fieldRef}
				onClick={handleFieldClick}
				onKeyDown={handleKeyDown}
				className={cn("contents", !disabled && "cursor-pointer")}
			>
				<PopoverTrigger asChild ref={triggerRef}>
					{trigger}
				</PopoverTrigger>
			</div>
			<PopoverContent
				align="start"
				sideOffset={6}
				// A press on the icon of an open field closes the panel by the click. Taken for a press
				// outside as well, it would close the panel first, and the click would open it again.
				onInteractOutside={(event) => {
					if (fieldRef.current?.contains(event.target as Node)) event.preventDefault();
				}}
				/**
				 * `Esc` closes the panel, and only the panel.
				 *
				 * The handler is needed explicitly, because the picker lives inside a form, and
				 * `FormShell` is `persistent` on purpose: the form swallows `Esc` so as not to close
				 * by accident with what was entered. Without this line the key did nothing at all,
				 * neither to the panel nor to the form, and the calendar could be left only with the
				 * mouse.
				 *
				 * `stopPropagation`, so that the event doesn't reach the form: otherwise it would
				 * answer with its shake animation an attempt to close a **nested** layer.
				 */
				onEscapeKeyDown={(event) => {
					event.stopPropagation();
					onOpenChange(false);
				}}
				className={cn(
					"z-50 w-auto rounded-container bg-surface-container-lowest p-4 shadow-elevation-3 border border-outline-variant/60",
					"animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
					className,
				)}
			>
				{title && (
					<h3 className="text-base font-semibold text-on-surface mb-3 select-none">{title}</h3>
				)}
				<div>{children}</div>
				{(onApply || onRevert) && (
					<div className="mt-4 pt-3 flex items-center justify-end gap-2 border-t border-outline-variant/50">
						{onRevert && (
							<button
								type="button"
								{...pressable("button")}
								onClick={handleRevert}
								className={cn(
									"px-4 h-9 rounded-control text-xs font-semibold transition-colors cursor-pointer",
									"text-primary bg-transparent hover:bg-primary/8",
								)}
							>
								{revertLabel}
							</button>
						)}
						{onApply && (
							<button
								type="button"
								{...pressable("button")}
								onClick={handleApply}
								disabled={applyDisabled}
								className={cn(
									"px-4 h-9 rounded-control text-xs font-semibold transition-colors cursor-pointer",
									"bg-primary text-on-primary shadow-elevation-1 hover:shadow-elevation-2",
									"disabled:opacity-[0.38] disabled:pointer-events-none",
								)}
							>
								{applyLabel}
							</button>
						)}
					</div>
				)}
			</PopoverContent>
		</Popover>
	);
}
