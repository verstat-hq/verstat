import { useTranslation } from "@verstat/i18n";
import { ChevronDown, ChevronRight } from "lucide-react";
import { memo } from "react";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import type { RowGroup } from "../virtual/types.js";

export interface VirtualListGroupRowProps<THeader> {
	group: RowGroup<THeader>;
	index: number;
	/** Where the header stands in the body, px; of a sticky copy, where its section does. */
	top: number;
	height: number;
	setSize: number;
	collapsed: boolean;
	/** Whether the group collapses: not without the consumer's handler. */
	onToggle: ((key: string) => void) | undefined;
	content: React.ReactNode;
	/**
	 * A sticky copy of the header, in the stack of the current groups at the top, at
	 * this offset, px. The copy is visible and can be pressed, but the screen reader
	 * and tabbing get the real header.
	 */
	stickyTop?: number;
	/**
	 * The height of the section of a sticky copy, px: the copy sticks inside it, and at its end the
	 * header of the next group pushes the copy out.
	 */
	sectionHeight?: number;
}

/** The indent per level of nesting, px. */
const INDENT = 16;

/**
 * The header of a group in the list.
 *
 * The list draws the frame — the indent by level, the arrow and the area to
 * press; the consumer gives the content. A header that collapses is a button: the
 * list has no keyboard by rows of its own, and a group can be expanded from the
 * keyboard by tabbing.
 */
function VirtualListGroupRowInner<THeader>({
	group,
	index,
	top,
	height,
	setSize,
	collapsed,
	onToggle,
	content,
	stickyTop,
	sectionHeight,
}: VirtualListGroupRowProps<THeader>): React.ReactElement {
	const { t } = useTranslation("ui");
	const Chevron = collapsed ? ChevronRight : ChevronDown;
	const sticky = stickyTop !== undefined;
	const inner = (
		<>
			{onToggle && (
				<Chevron
					aria-label={collapsed ? t("records.expandGroup") : t("records.collapseGroup")}
					role="img"
					className="size-4 shrink-0 text-on-surface-variant"
				/>
			)}
			<span className="min-w-0 flex-1 truncate">{content}</span>
		</>
	);
	const frame =
		"flex h-full w-full min-w-0 items-center gap-1 text-left font-semibold text-on-surface text-sm";
	const padding = { paddingLeft: 16 + group.depth * INDENT, paddingRight: 16 };
	const box = "border-outline-variant border-b bg-surface-container-lowest";
	const body = onToggle ? (
		<button
			type="button"
			{...pressable("item")}
			tabIndex={sticky ? -1 : undefined}
			aria-expanded={sticky ? undefined : !collapsed}
			className={cn(
				frame,
				"cursor-pointer focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2",
			)}
			style={padding}
			onClick={() => onToggle(group.key)}
		>
			{inner}
		</button>
	) : (
		<div className={frame} style={padding}>
			{inner}
		</div>
	);

	if (sticky) {
		return (
			// The section lies over the rows of its group, and only the copy in it takes the pointer.
			<li
				aria-hidden
				className="pointer-events-none absolute inset-x-0 z-10"
				style={{ top, height: sectionHeight }}
			>
				<div
					data-vt-index={index}
					className={cn(box, "pointer-events-auto sticky")}
					style={{ top: stickyTop, height }}
				>
					{body}
				</div>
			</li>
		);
	}

	return (
		<li
			aria-setsize={setSize}
			aria-posinset={index + 1}
			data-vt-index={index}
			className={cn(box, "absolute inset-x-0")}
			style={{ top, height }}
		>
			{body}
		</li>
	);
}

export const VirtualListGroupRow = memo(
	VirtualListGroupRowInner,
) as typeof VirtualListGroupRowInner;
