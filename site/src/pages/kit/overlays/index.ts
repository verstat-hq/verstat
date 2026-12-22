import { lazy } from "react";
import type { TabPages } from "../../types";

const pending = lazy(() => import("../../PendingPage"));

/** The group of overlays and the shell: the feedback of the kit, its layout and two switchers. */
export const tabs: TabPages = {
	overview: pending,
	popover: pending,
	"bottom-sheet": pending,
	modal: pending,
	confirm: pending,
	"dialog-shell": pending,
	"form-shell": pending,
	"side-drawer": pending,
	"preview-shell": pending,
	"preview-action-bar": pending,
	"update-prompt-modal": pending,
	"error-boundary": pending,
	"app-shell": pending,
	"desktop-sidebar": pending,
	"mobile-top-header": pending,
	"mobile-sub-tab-bar": pending,
	"mobile-bottom-nav": pending,
	"system-menu-sheet": pending,
	"theme-toggle": pending,
	"language-toggle": pending,
};
