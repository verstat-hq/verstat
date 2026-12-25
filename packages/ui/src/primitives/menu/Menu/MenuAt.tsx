import * as RadixPopover from "@radix-ui/react-popover";
import { useEffect, useRef } from "react";
import { usePhoneLayout } from "../../../environment/usePhoneLayout.js";
import { MenuPanel } from "./MenuPanel.js";
import { MenuSheet } from "./MenuSheet.js";
import type { MenuPlace } from "./menu-place.js";
import type { MenuContent } from "./menu-types.js";

interface MenuAtProps {
	/** What is in the menu and where it stands; `null` while there is none. */
	menu: (MenuContent & { place: MenuPlace }) | null;
	onClose: () => void;
}

/**
 * A menu that opens where it is told to: at the pointer, or at a button that isn't its own, such as
 * one of the many of a table. Inner, not exported.
 */
export function MenuAt({ menu, onClose }: MenuAtProps): React.ReactElement | null {
	const isPhone = usePhoneLayout();
	const open = menu !== null;
	// The menu leaves with an animation, when it is no longer asked for: it leaves as it was.
	const last = useRef(menu);
	if (menu) last.current = menu;

	const place = menu?.place;
	const anchor = useRef<{ getBoundingClientRect: () => DOMRect } | null>(null);
	if (place) anchor.current = place.point ? pointAnchor(place.point) : place.owner;

	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;
	const now = useRef(place);
	now.current = place;

	// What it stands at goes away with a scroll, and a row of a table may even be taken out of the page.
	useEffect(() => {
		if (!place || isPhone) return;
		const closeByScroll = (event: Event): void => {
			if (event.target instanceof Node && event.target.contains(place.owner)) onCloseRef.current();
		};
		document.addEventListener("scroll", closeByScroll, { capture: true, passive: true });
		return () => document.removeEventListener("scroll", closeByScroll, { capture: true });
	}, [place, isPhone]);

	const shown = menu ?? last.current;
	if (!shown) return null;
	const { label, items } = shown;

	if (isPhone) return <MenuSheet label={label} items={items} open={open} onClose={onClose} />;

	const shownPlace = shown.place;
	const { key, owner, point, focus, before } = shownPlace;
	// Radix tells of a press outside only after its click, which may have opened the menu somewhere else:
	// that one stays.
	const close = (): void => {
		if (now.current === shownPlace) onCloseRef.current();
	};
	return (
		<RadixPopover.Root key={key} open={open} onOpenChange={(next) => !next && close()}>
			<RadixPopover.Anchor virtualRef={anchor as React.RefObject<HTMLElement>} />
			<MenuPanel
				label={label}
				items={items}
				anchor={owner}
				focus={focus}
				onClose={close}
				returnFocus={() => {
					if (before instanceof HTMLElement && before !== document.body && before.isConnected) {
						before.focus({ preventScroll: true });
					}
				}}
				// A second press on the button closes the menu by itself, and mustn't open it again.
				ownButton={point ? undefined : owner}
				side={point ? "right" : "bottom"}
				align={point ? "start" : "end"}
				sideOffset={point ? 2 : 6}
			/>
		</RadixPopover.Root>
	);
}

/** A point of the window as something to stand at. */
function pointAnchor({ x, y }: { x: number; y: number }) {
	return { getBoundingClientRect: () => new DOMRect(x, y, 0, 0) };
}
