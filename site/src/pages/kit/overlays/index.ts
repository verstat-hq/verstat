import { lazy } from "react";
import type { TabPages } from "../../types";

/** The group of overlays and the shell: the feedback of the kit, its layout and two switchers. */
export const tabs: TabPages = {
	overview: lazy(() => import("./OverviewPage")),
	popover: lazy(() => import("./PopoverStand")),
	menu: lazy(() => import("./MenuStand")),
	"bottom-sheet": lazy(() => import("./BottomSheetStand")),
	modal: lazy(() => import("./ModalStand")),
	confirm: lazy(() => import("./ConfirmStand")),
	toast: lazy(() => import("./ToastStand")),
	"dialog-shell": lazy(() => import("./DialogShellStand")),
	"form-shell": lazy(() => import("./FormShellStand")),
	"side-drawer": lazy(() => import("./SideDrawerStand")),
	"preview-shell": lazy(() => import("./PreviewShellStand")),
	"preview-action-bar": lazy(() => import("./PreviewActionBarStand")),
	"update-prompt-modal": lazy(() => import("./UpdatePromptModalStand")),
	"error-boundary": lazy(() => import("./ErrorBoundaryStand")),
	"app-shell": lazy(() => import("./AppShellStand")),
	"desktop-sidebar": lazy(() => import("./DesktopSidebarStand")),
	"mobile-top-header": lazy(() => import("./MobileTopHeaderStand")),
	"mobile-sub-tab-bar": lazy(() => import("./MobileSubTabBarStand")),
	"mobile-bottom-nav": lazy(() => import("./MobileBottomNavStand")),
	"system-menu-sheet": lazy(() => import("./SystemMenuSheetStand")),
	"user-menu": lazy(() => import("./UserMenuStand")),
	"start-screen": lazy(() => import("./StartScreenStand")),
	"standalone-shell": lazy(() => import("./StandaloneShellStand")),
	"theme-toggle": lazy(() => import("./ThemeToggleStand")),
	"language-toggle": lazy(() => import("./LanguageToggleStand")),
};
