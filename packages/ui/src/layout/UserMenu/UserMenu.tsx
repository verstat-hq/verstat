import { ChevronsUpDown } from "lucide-react";
import { forwardRef } from "react";
import { pressable } from "../../press/index.js";
import { Avatar } from "../../primitives/display/Avatar/index.js";
import { Menu, type MenuItems } from "../../primitives/menu/Menu/index.js";
import { cn } from "../../utils/cn.js";

export interface UserMenuProps
	extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "name" | "type"> {
	/** Who has signed in: a name, or an email where there is no name. */
	name: string;
	/** The second line: an email, a role, a branch. */
	caption?: string | null;
	/** The address of a photo; without one, the initials of the name. */
	image?: string | null;
	/** What the menu holds: the account, the signing out. */
	items: MenuItems;
	/** The side panel is collapsed into a rail: the circle alone, with the same menu. */
	collapsed?: boolean;
}

/**
 * UserMenu — whoever has signed in, for the slots of `AppShell`: `sidebarBottom` of a wide screen and
 * `systemMenuContent` of a phone. The whole of it is one button, and a menu opens from it.
 *
 * It knows no session: who the person is and what the items do, the application says.
 */
export const UserMenu = forwardRef<HTMLButtonElement, UserMenuProps>(
	({ name, caption, image, items, collapsed = false, className, ...props }, ref) => (
		<Menu
			label={name}
			items={items}
			align="start"
			side="top"
			trigger={
				<button
					ref={ref}
					type="button"
					{...pressable("button")}
					aria-label={collapsed ? name : undefined}
					title={collapsed ? name : undefined}
					className={cn(
						"flex w-full min-w-0 select-none items-center gap-2 rounded-control p-1.5 text-left transition-colors hover:bg-surface-container-high",
						collapsed && "justify-center",
						className,
					)}
					{...props}
				>
					<Avatar name={name} image={image} size="sm" />
					{!collapsed && (
						<>
							<span className="min-w-0 flex-1">
								<span className="block truncate font-medium text-body text-on-surface">{name}</span>
								{caption && (
									<span className="block truncate text-caption text-on-surface-variant">
										{caption}
									</span>
								)}
							</span>
							<ChevronsUpDown
								aria-hidden="true"
								className="size-4 shrink-0 text-on-surface-variant"
							/>
						</>
					)}
				</button>
			}
		/>
	),
);

UserMenu.displayName = "UserMenu";
