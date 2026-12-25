import { useTranslation } from "@verstat/i18n";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../../utils/cn.js";
import { Button } from "../../actions/Button/index.js";
import { IconButton } from "../../actions/IconButton/index.js";
import { Spinner } from "../../actions/Spinner.js";
import { lifeOf, type ToastItem } from "./toast-types.js";
import { useToastLife } from "./use-toast-life.js";

/** How far a finger takes a toast away, px. */
const SWIPE_ASIDE = 70;
const SWIPE_DOWN = 28;

interface ToastCardProps {
	item: ToastItem;
	/** The line of the time is shown. */
	timer: boolean;
	isPhone: boolean;
	/** How many newer ones there are: on a phone they cover this one. */
	depth: number;
	/** How far up the newer ones move it, px. */
	offset: number;
	/** The time stands for all of them. */
	stands: boolean;
	onAct: () => void;
	onClose: () => void;
	/** The pointer or the focus has come to it, or has left it. */
	onHover: (isOver: boolean) => void;
	onFocus: (hasFocus: boolean) => void;
	onHeight: (id: number, height: number) => void;
}

/** One toast. Inner, not exported. */
export function ToastCard({
	item,
	timer,
	isPhone,
	depth,
	offset,
	stands,
	onAct,
	onClose,
	onHover,
	onFocus,
	onHeight,
}: ToastCardProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const boxRef = useRef<HTMLDivElement>(null);
	const lineRef = useRef<HTMLSpanElement>(null);
	const dragFrom = useRef<{ x: number; y: number } | null>(null);
	const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);

	const life = lifeOf(item);
	const stays = !Number.isFinite(life);
	// The ones covered on a phone haven't been read yet.
	const isCovered = isPhone && depth > 0;
	useToastLife({
		life,
		version: item.version,
		stands: stands || isCovered || drag !== null || item.leaving,
		onEnd: onClose,
		lineRef,
	});

	useLayoutEffect(() => {
		const box = boxRef.current;
		if (!box) return;
		const measure = (): void => onHeight(item.id, box.offsetHeight);
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(box);
		return () => observer.disconnect();
	}, [item.id, onHeight]);

	function release(): void {
		const isAway = drag && (Math.abs(drag.x) > SWIPE_ASIDE || drag.y > SWIPE_DOWN);
		dragFrom.current = null;
		// One that is swept away leaves from where the finger has left it.
		if (isAway) onClose();
		else setDrag(null);
	}

	const up = isPhone ? depth * 8 : offset;
	// A finger sweeps a toast away; a mouse needs the ✕, and so does one that stays by itself.
	const hasClose = !isPhone || (stays && !item.loading);
	const sign = item.loading ? (
		<Spinner className="size-4" />
	) : item.tone === "error" ? (
		<CircleAlert aria-hidden="true" className="size-4 text-error" />
	) : item.tone === "success" ? (
		<CircleCheck aria-hidden="true" className="size-4 text-success" />
	) : null;

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: only the pointer and a swipe are heard here; the keyboard has `Escape`, and the buttons in it
		<div
			ref={boxRef}
			data-toast={item.id}
			// The region tells of the rest in its turn; an error doesn't wait.
			role={item.tone === "error" ? "alert" : undefined}
			inert={isCovered || item.leaving}
			className={cn(
				"pointer-events-auto absolute bottom-0 origin-bottom rounded-control bg-toast shadow-menu",
				isPhone
					? "inset-x-0 touch-none select-none"
					: "left-0 w-max min-w-64 max-w-[min(28rem,100%)]",
				!drag &&
					"transition-[translate,scale] duration-far ease-enter motion-reduce:transition-none",
				item.leaving
					? "animate-out fade-out-0 slide-out-to-bottom-2 fill-mode-forwards duration-quick ease-exit"
					: "animate-in fade-in-0 slide-in-from-bottom-3",
			)}
			style={{
				translate: `${drag?.x ?? 0}px ${(drag?.y ?? 0) - up}px`,
				scale: isPhone ? 1 - depth * 0.05 : undefined,
				zIndex: -depth,
			}}
			onPointerEnter={(event) => event.pointerType === "mouse" && onHover(true)}
			onPointerLeave={() => onHover(false)}
			onFocus={() => onFocus(true)}
			onBlur={() => onFocus(false)}
			onPointerDown={(event) => {
				if (event.pointerType === "mouse" || (event.target as Element).closest("button")) return;
				dragFrom.current = { x: event.clientX, y: event.clientY };
				event.currentTarget.setPointerCapture?.(event.pointerId);
				setDrag({ x: 0, y: 0 });
			}}
			onPointerMove={(event) => {
				const from = dragFrom.current;
				if (!from) return;
				setDrag({ x: event.clientX - from.x, y: Math.max(0, event.clientY - from.y) });
			}}
			onPointerUp={release}
			onPointerCancel={release}
		>
			<div
				className={cn(
					"relative flex items-center gap-2.5 rounded-[inherit] py-1 pr-1 pl-3.5 text-on-surface",
					isPhone ? "min-h-13" : "min-h-11",
				)}
			>
				{sign && <span className="shrink-0 text-on-surface-variant">{sign}</span>}
				<p className="min-w-0 flex-1 py-1.5 pr-1 text-body wrap-anywhere">
					<span className="line-clamp-3">{item.text}</span>
				</p>
				<div className={cn("flex shrink-0 items-center", !item.action && !hasClose && "w-2.5")}>
					{item.action && (
						<Button variant="text" size={isPhone ? "md" : "sm"} onClick={onAct}>
							{item.action.label}
						</Button>
					)}
					{hasClose && <IconButton size="sm" icon={X} label={t("close")} onClick={onClose} />}
				</div>
				{timer && !stays && (
					<span
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
					>
						<span
							ref={lineRef}
							data-toast-timer=""
							className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary"
						/>
					</span>
				)}
			</div>
		</div>
	);
}
