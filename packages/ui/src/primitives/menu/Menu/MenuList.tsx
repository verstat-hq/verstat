import { Fragment, useId, useLayoutEffect, useMemo, useRef } from "react";
import { renderIcon } from "../../../utils/render-icon.js";
import { MenuRow } from "../MenuRow.js";
import {
	type MenuContent,
	type MenuFocus,
	type MenuGroup,
	type MenuItem,
	toGroups,
} from "./menu-types.js";
import { rowsOf, useMenuKeys } from "./use-menu-keys.js";

interface MenuListProps extends MenuContent {
	/** Where the focus goes when the menu appears. */
	focus: MenuFocus;
	/** `label` stands above the menu as a title: a group called the same isn't called twice. */
	titled?: boolean;
	/** An item was chosen. A mark of `many` leaves the menu open, and doesn't come here. */
	onChoose: (item: MenuItem) => void;
	onClose: () => void;
}

/** The rows of a menu, the same in a panel and in a sheet. Inner, not exported. */
export function MenuList({
	label,
	items,
	focus,
	titled = false,
	onChoose,
	onClose,
}: MenuListProps): React.ReactElement {
	const menuRef = useRef<HTMLDivElement>(null);
	const id = useId();
	const onKeyDown = useMenuKeys(menuRef, onClose);
	const groups = useMemo(() => toGroups(items), [items]);

	// By a press the menu itself takes the focus: no row is lit before the pointer comes to one, and the
	// arrows already work.
	// biome-ignore lint/correctness/useExhaustiveDependencies: once, when the menu appears
	useLayoutEffect(() => {
		const rows = rowsOf(menuRef.current);
		const target = focus === "first" ? rows[0] : focus === "last" ? rows.at(-1) : undefined;
		(target ?? menuRef.current)?.focus({ preventScroll: true });
	}, []);

	function choose(item: MenuItem, group: MenuGroup): void {
		if (item.disabled) return;
		if (group.choice === "many") item.onSelect();
		else onChoose(item);
	}

	return (
		<div
			ref={menuRef}
			role="menu"
			aria-label={label}
			tabIndex={-1}
			className="outline-none"
			onKeyDown={onKeyDown}
			// A press in the menu isn't a press on the card or the row it was opened from.
			onClick={(event) => event.stopPropagation()}
			onContextMenu={(event) => {
				event.preventDefault();
				event.stopPropagation();
			}}
		>
			{groups.map((group, index) => {
				const titleId = `${id}-${index}`;
				return (
					// biome-ignore lint/suspicious/noArrayIndexKey: a group has nothing of its own but its place
					<Fragment key={index}>
						{index > 0 && <hr className="mx-2.5 my-1 h-px border-0 bg-outline-variant" />}
						{/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for the fields of a form */}
						<div role="group" aria-labelledby={group.label ? titleId : undefined}>
							{group.label && (
								<p
									id={titleId}
									className={
										titled && group.label === label
											? "sr-only"
											: "select-none px-2.5 pt-2 pb-1 text-caption text-on-surface-variant"
									}
								>
									{group.label}
								</p>
							)}
							{group.items.map((item, place) => (
								<MenuRow
									// biome-ignore lint/suspicious/noArrayIndexKey: two items may have one name
									key={`${place}-${item.label}`}
									role={ROLES[group.choice ?? "none"]}
									aria-checked={group.choice ? Boolean(item.checked) : undefined}
									aria-disabled={item.disabled ? true : undefined}
									tabIndex={-1}
									lang={item.lang}
									litByFocus
									icon={renderIcon(item.icon)}
									caption={typeof item.disabled === "string" ? item.disabled : item.caption}
									chosen={group.choice ? Boolean(item.checked) : undefined}
									danger={item.danger}
									trailing={
										item.trailing && (
											<span className="shrink-0 pl-4 text-caption leading-5 text-on-surface-variant">
												{item.trailing}
											</span>
										)
									}
									onPointerMove={(event) => {
										if (event.pointerType !== "mouse") return;
										if (event.currentTarget === document.activeElement) return;
										event.currentTarget.focus({ preventScroll: true });
									}}
									onClick={() => choose(item, group)}
								>
									{item.label}
								</MenuRow>
							))}
						</div>
					</Fragment>
				);
			})}
		</div>
	);
}

const ROLES = { none: "menuitem", one: "menuitemradio", many: "menuitemcheckbox" } as const;
