import { useTranslation } from "@verstat/i18n";
import {
	Card,
	COMPACT_VALUE_LIST,
	IconButton,
	Menu,
	type MenuContent,
	Skeleton,
	ValueList,
	ValueRow,
} from "@verstat/ui";
import { Ellipsis } from "@verstat/ui/icons";
import { EMPTY_MARK } from "@verstat/values";
import type { CardField } from "./card-fields.js";

export interface ItemCardProps<TItem extends { id: string }> {
	item: TItem;
	/**
	 * The lines of the card: the manager put them together from the description of the fields,
	 * `cardFields`.
	 */
	fields: readonly CardField<TItem>[];
	/**
	 * Opens the preview of the record. Without it the collection has no preview, and the card can't
	 * be pressed.
	 */
	onOpen?: (id: string) => void;
	/** The menu of the record, `⋯` in the upper right corner. Without it there is no button. */
	menu?: MenuContent;
	/** What the record is called: the name of the card for a screen reader. Without it, all its text. */
	name?: string;
}

/**
 * The sizes of the card, in px. Both the layout, by styles and not by classes, and the height
 * before it is drawn come out of them: change a number, and both change. The card sets its padding
 * by itself, and doesn't take that of `Card` of the kit: the height would depend on what is inside
 * of somebody else's component.
 */
const METRICS = {
	/** The height of a line of text, for a label and for a value: that of the kit's compact list. */
	line: COMPACT_VALUE_LIST.line,
	/** The gap between the fields. */
	fieldGap: COMPACT_VALUE_LIST.gap,
	/** The padding inside the card. */
	padding: 12,
	/**
	 * The room around the card for its edge and shadow: a row of the list cuts off everything past
	 * it.
	 */
	edge: 1,
} as const;

/**
 * The height of a card, in px, before it is drawn: the lines of all the fields, the gaps between
 * them, the padding and the room for the edge.
 *
 * A virtual list doesn't measure its rows, it is promised their height beforehand. So a text in a
 * card doesn't wrap: a long value is cut off with an ellipsis on its own line, and the height
 * doesn't depend on the width of the screen.
 */
export function itemCardHeight<TItem>(fields: readonly CardField<TItem>[], item: TItem): number {
	let lines = 0;
	for (const field of fields) lines += field.lines(item);
	return itemCardFrameHeight(
		lines * METRICS.line + Math.max(0, fields.length - 1) * METRICS.fieldGap,
	);
}

/**
 * The height of a card by the height of its contents: the padding and the room for the edge are
 * added at the top and at the bottom.
 */
export function itemCardFrameHeight(content: number): number {
	return content + 2 * (METRICS.padding + METRICS.edge);
}

/**
 * The contents of a card and `⋯` to the right of them. The button is higher than a line of text, so
 * it goes into the padding of the card: the height of a card is known beforehand, and the menu
 * doesn't make it grow.
 */
function WithMenu({
	menu,
	children,
}: {
	menu: MenuContent;
	children: React.ReactNode;
}): React.ReactElement {
	const { t } = useTranslation("ui");
	return (
		<div className="flex items-start gap-1">
			<div className="min-w-0 flex-1">{children}</div>
			<Menu
				{...menu}
				trigger={
					<IconButton
						size="sm"
						icon={Ellipsis}
						label={t("records.actionsOf", { label: menu.label })}
						className="-my-2 -mr-2 shrink-0"
					/>
				}
			/>
		</div>
	);
}

export interface ItemCardFrameProps {
	/** Whose card it is: a press opens its preview. */
	id: string;
	/** Without it the card can't be pressed, and doesn't look as if it can. */
	onOpen?: (id: string) => void;
	/** The menu of the record, `⋯` in the upper right corner. Without it there is no button. */
	menu?: MenuContent;
	/** What the record is called: the name of the card for a screen reader. Without it, all its text. */
	name?: string;
	children: React.ReactNode;
}

/**
 * The frame of the card of a record: the panel, the padding and the press that opens the preview.
 * The common card and a collection's own have the same one: one's own draws only the contents, and
 * a card behaves alike whatever it looks like.
 */
export function ItemCardFrame({
	id,
	onOpen,
	menu,
	name,
	children,
}: ItemCardFrameProps): React.ReactElement {
	return (
		<div style={{ padding: METRICS.edge }}>
			<Card
				padding="none"
				interactive={onOpen !== undefined}
				// A card that can't be pressed is no control, and has nothing to be called by.
				aria-label={onOpen && name}
				onClick={onOpen && (() => onOpen(id))}
				style={{ padding: METRICS.padding }}
			>
				{menu ? <WithMenu menu={menu}>{children}</WithMenu> : children}
			</Card>
		</div>
	);
}

/**
 * The place of a card while the records are read: the same panel, and the row of the list gives it
 * its height.
 */
export function ItemCardSkeleton(): React.ReactElement {
	return (
		<div className="h-full" style={{ padding: METRICS.edge }}>
			<Card padding="none" className="h-full" style={{ padding: METRICS.padding }}>
				<div className="text-body">
					<Skeleton className="w-1/2" />
				</div>
				<div className="text-caption">
					<Skeleton className="w-2/5" />
				</div>
			</Card>
		</div>
	);
}

/**
 * The card of a record in the list of a phone: the fields as pairs of a label and a value, in the
 * order of the description. It is a row of the table set on its side: the same fields, the same
 * labels and the same text of a value, so a card has no description of its own.
 *
 * It is what a card is by default. A card that answers what a person looks for in this very list is
 * drawn by the project, `card` of the shell; the attributes in a preview are the same list of the kit,
 * `ValueList`, with more room between the lines.
 *
 * - **A list of links has each element on a line of its own,** as in a cell of the table.
 * - **The column of the labels is as wide as the longest one, and no wider than 40 %:** a long
 *   label is cut off, and the values keep their room.
 * - **There is a gap between the fields,** and none between the lines of one value: a value of
 *   several lines is read as one field.
 */
export function ItemCard<TItem extends { id: string }>({
	item,
	fields,
	onOpen,
	menu,
	name,
}: ItemCardProps<TItem>): React.ReactElement {
	return (
		<ItemCardFrame id={item.id} onOpen={onOpen} menu={menu} name={name}>
			<ValueList density="compact">
				{fields.map((field) => {
					const text = field.text(item);
					return (
						<ValueRow key={field.key} label={field.label}>
							{text.length === 0 ? (
								// The dash is as quiet as a label: it is a mark, and doesn't argue with the values.
								<span className="block truncate text-on-surface-variant">{EMPTY_MARK}</span>
							) : field.render ? (
								<span
									className="flex min-w-0 items-center justify-end"
									style={{ height: METRICS.line }}
								>
									{field.render(item)}
								</span>
							) : (
								text.map((line, index) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: the lines of one value never change places, so the place is what tells them apart
									<span key={index} className="block truncate">
										{line}
									</span>
								))
							)}
						</ValueRow>
					);
				})}
			</ValueList>
		</ItemCardFrame>
	);
}
