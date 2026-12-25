import { useTranslation } from "@verstat/i18n";
import { cn, pressable } from "@verstat/ui";
import { ChevronsLeftRight } from "@verstat/ui/icons";
import { useRef, useState } from "react";
import type { Device, View } from "./Frame";
import { KITS, type Kit } from "./use-apps";

/** Where the two builds are: beside this page, and in development on two servers. */
const ADDRESS: Record<Kit, string> = import.meta.env.DEV
	? { new: "./new.html", old: "http://localhost:5191/old.html" }
	: { new: "./new.html", old: "./old.html" };

export interface StageProps {
	view: View;
	device: Device;
	/** The screen the applications open with. */
	hash: string;
	refOf: (kit: Kit) => (element: HTMLIFrameElement | null) => void;
}

const clamp = (value: number) => Math.min(100, Math.max(0, value));

/**
 * Both applications, one over the other, always alive: to change the kit is to change what is seen.
 * Under the curtain the old kit is on the left and the new one on the right.
 */
export function Stage({ view, device, hash, refOf }: StageProps): React.ReactElement {
	const { t } = useTranslation("frame");
	const box = useRef<HTMLDivElement>(null);
	const [split, setSplit] = useState(50);
	const [isDragged, setIsDragged] = useState(false);
	// The address is given once: after that the applications go by messages, and aren't loaded anew.
	const [start] = useState(hash);
	const isPhone = device === "phone";
	const isCurtain = view === "curtain";

	function follow(event: React.PointerEvent): void {
		const area = box.current?.getBoundingClientRect();
		if (area) setSplit(clamp(((event.clientX - area.left) / area.width) * 100));
	}

	return (
		<main className={cn("flex min-h-0 flex-1 items-center justify-center", isPhone && "p-4")}>
			<div
				ref={box}
				className={cn(
					"relative h-full w-full",
					isPhone &&
						"max-h-[844px] w-[390px] rounded-container shadow-window [&_iframe]:rounded-container",
				)}
			>
				{KITS.map((kit) => (
					<iframe
						key={kit}
						ref={refOf(kit)}
						title={t(kit)}
						src={`${ADDRESS[kit]}${start}`}
						className={cn(
							"absolute inset-0 size-full border-0",
							!isCurtain && view !== kit && "invisible",
							// A frame swallows the pointer: while the curtain is dragged, it lets it through.
							isDragged && "pointer-events-none",
						)}
						style={
							isCurtain
								? {
										clipPath:
											kit === "old" ? `inset(0 ${100 - split}% 0 0)` : `inset(0 0 0 ${split}%)`,
									}
								: undefined
						}
					/>
				))}
				{isCurtain && (
					<div
						role="slider"
						tabIndex={0}
						{...pressable("cell")}
						aria-label={t("moveCurtain")}
						aria-valuemin={0}
						aria-valuemax={100}
						aria-valuenow={Math.round(split)}
						className="absolute inset-y-0 z-10 flex w-11 -translate-x-1/2 cursor-ew-resize touch-none items-center justify-center"
						style={{ left: `${split}%` }}
						onPointerDown={(event) => {
							event.currentTarget.setPointerCapture(event.pointerId);
							setIsDragged(true);
						}}
						onPointerMove={(event) => isDragged && follow(event)}
						onPointerUp={() => setIsDragged(false)}
						onPointerCancel={() => setIsDragged(false)}
						onKeyDown={(event) => {
							const step = { ArrowLeft: -2, ArrowRight: 2, Home: -100, End: 100 }[event.key];
							if (step === undefined) return;
							event.preventDefault();
							setSplit((now) => clamp(now + step));
						}}
					>
						<span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-primary" />
						<Side side="old">{t("old")}</Side>
						<Side side="new">{t("new")}</Side>
						<span
							aria-hidden="true"
							className="relative flex size-9 items-center justify-center rounded-pill bg-primary text-on-primary shadow-menu"
						>
							<ChevronsLeftRight className="size-4" />
						</span>
					</div>
				)}
			</div>
		</main>
	);
}

/** The name of a kit on its side of the curtain. */
function Side({ side, children }: { side: Kit; children: React.ReactNode }): React.ReactElement {
	return (
		<span
			aria-hidden="true"
			className={cn(
				"pointer-events-none absolute bottom-6 rounded-compact bg-on-surface px-2 py-1 font-semibold text-caption text-surface",
				side === "old" ? "right-full -mr-4" : "left-full -ml-4",
			)}
		>
			{children}
		</span>
	);
}
