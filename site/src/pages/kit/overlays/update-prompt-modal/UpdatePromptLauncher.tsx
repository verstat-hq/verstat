import { Button, UpdatePromptModal } from "@verstat/ui";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** How long the window stands with its buttons disabled before the stand hides it. */
const RELOAD_PAUSE_MS = 1500;

/** The handler the window called. */
export type UpdatePromptCall = "onReload" | "onLater";

export interface UpdatePromptLauncherProps {
	/** The label of the button that shows the window. */
	buttonLabel: string;
	buttonVariant?: "filled" | "outlined";
	/** The texts of the window; without them, the window takes the texts of the kit. */
	title?: string;
	description?: string;
	reloadLabel?: string;
	laterLabel?: string;
	/** Whether the window gets `onLater`: without it, there is no second button. */
	withLater: boolean;
	/** Which handler the window called. */
	onCall: (call: UpdatePromptCall) => void;
}

/**
 * A button of the stand, and the window "a new version is ready" behind it.
 *
 * The page doesn't reload here, and no service worker is touched: the handlers of the window only
 * report the call. After `onReload` an application goes to reload; the stand instead hides the window
 * after a short pause, which shows that the buttons are disabled.
 */
export function UpdatePromptLauncher({
	buttonLabel,
	buttonVariant = "filled",
	title,
	description,
	reloadLabel,
	laterLabel,
	withLater,
	onCall,
}: UpdatePromptLauncherProps): React.ReactElement {
	const [open, setOpen] = useState(false);
	// Each show gets a new key, and the window starts from a clean state.
	const [showing, setShowing] = useState(0);
	const closeTimer = useRef<number | null>(null);

	useEffect(
		() => () => {
			if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
		},
		[],
	);

	function show(): void {
		setShowing((count) => count + 1);
		setOpen(true);
	}

	function reload(): void {
		onCall("onReload");
		closeTimer.current = window.setTimeout(() => setOpen(false), RELOAD_PAUSE_MS);
	}

	function later(): void {
		onCall("onLater");
		setOpen(false);
	}

	return (
		<>
			<Button variant={buttonVariant} onClick={show}>
				{buttonLabel}
			</Button>

			{/* The window draws itself in place, with no portal; an application puts it at its root,
			    the stand in `body`, so that it doesn't depend on the markup of the page. */}
			{createPortal(
				<UpdatePromptModal
					key={showing}
					open={open}
					onReload={reload}
					onLater={withLater ? later : undefined}
					title={title}
					description={description}
					reloadLabel={reloadLabel}
					laterLabel={laterLabel}
				/>,
				document.body,
			)}
		</>
	);
}
