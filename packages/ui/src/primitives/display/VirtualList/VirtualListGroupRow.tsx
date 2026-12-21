import { useTranslation } from "@verstat/i18n";
import { ChevronDown, ChevronRight } from "lucide-react";
import { memo } from "react";
import { cn } from "../../../utils/cn.js";
import type { RowGroup } from "../virtual/types.js";

export interface VirtualListGroupRowProps<THeader> {
	group: RowGroup<THeader>;
	index: number;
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

	return (
		<li
			aria-hidden={sticky || undefined}
			aria-setsize={sticky ? undefined : setSize}
			aria-posinset={sticky ? undefined : index + 1}
			data-vt-index={index}
			className={cn(
				"inset-x-0 border-outline-variant border-b bg-surface-container-lowest",
				sticky ? "sticky z-10" : "absolute",
			)}
			style={sticky ? { top: stickyTop, height } : { top, height }}
		>
			{onToggle ? (
				<button
					type="button"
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
			)}
		</li>
	);
}

export const VirtualListGroupRow = memo(
	VirtualListGroupRowInner,
) as typeof VirtualListGroupRowInner;
