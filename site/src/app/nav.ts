import { useTranslation } from "@verstat/i18n";
import type { NavWorkspaceItem } from "@verstat/ui";
import {
	ArrowDownUp,
	BookA,
	BookOpen,
	Boxes,
	Braces,
	CalendarDays,
	CircleAlert,
	CloudDownload,
	Coins,
	Combine,
	Compass,
	Database,
	Download,
	Eye,
	FileStack,
	Handshake,
	HardDrive,
	Hash,
	Inbox,
	KeyRound,
	Languages,
	Layers,
	LayoutGrid,
	Link2,
	ListChecks,
	ListFilter,
	LogIn,
	type LucideIcon,
	Palette,
	Play,
	RefreshCw,
	ScrollText,
	Server,
	Shapes,
	ShieldCheck,
	Sparkles,
	SquarePen,
	SquareStack,
	Table2,
	Terminal,
	TextCursorInput,
	TriangleAlert,
	User,
	Waypoints,
	Workflow,
} from "@verstat/ui/icons";
import { useMemo } from "react";
import { SITE_STRUCTURE } from "./site";

const WORKSPACE_ICONS: Readonly<Record<string, LucideIcon>> = {
	verstat: Compass,
	method: ListChecks,
	values: Coins,
	i18n: Languages,
	contract: Handshake,
	"api-client": Database,
	server: HardDrive,
	auth: KeyRound,
	forms: SquarePen,
	dataset: Combine,
	collection: Table2,
	kit: Shapes,
};

const MODULE_ICONS: Readonly<Record<string, LucideIcon>> = {
	"verstat/about": BookOpen,
	"verstat/start": Play,
	"verstat/packages": Boxes,
	"verstat/whats-new": Sparkles,
	"method/how-it-works": Workflow,
	"method/rules": ScrollText,
	"method/command": Terminal,
	"method/install": Download,
	"values/dates": CalendarDays,
	"values/money": Coins,
	"values/other": Hash,
	"i18n/languages": Languages,
	"i18n/dictionaries": BookA,
	"i18n/text": TextCursorInput,
	"i18n/rules": ListChecks,
	"contract/model": Braces,
	"contract/sync": RefreshCw,
	"contract/errors": CircleAlert,
	"api-client/records": Database,
	"api-client/server": Server,
	"api-client/errors": TriangleAlert,
	"server/layers": Layers,
	"server/routes": Waypoints,
	"server/migrations": FileStack,
	"auth/screens": LogIn,
	"auth/session": User,
	"auth/server": ShieldCheck,
	"forms/form": SquarePen,
	"forms/fields": TextCursorInput,
	"forms/selects": Link2,
	"forms/values": Eye,
	"dataset/projection": Combine,
	"dataset/global-filters": CloudDownload,
	"dataset/local-filters": ListFilter,
	"dataset/ordering": ArrowDownUp,
	"collection/live": Table2,
	"collection/component": Braces,
	"collection/states": Inbox,
	"kit/foundations": Palette,
	"kit/input": TextCursorInput,
	"kit/dates": CalendarDays,
	"kit/display": LayoutGrid,
	"kit/overlays": SquareStack,
};

/** The key of an identifier in a dictionary, in camelCase: `whats-new` → `whatsNew`. */
export function keyOf(id: string): string {
	return id.replace(/-([a-z0-9])/g, (_, letter: string) => letter.toUpperCase());
}

/** The keys of the labels of an item of the navigation in the dictionary `nav`. */
export const navKeys = {
	workspace: (workspace: string): string => `workspace.${keyOf(workspace)}`,
	module: (workspace: string, module: string): string =>
		`module.${keyOf(workspace)}.${keyOf(module)}`,
	tab: (tab: string): string => `tab.${keyOf(tab)}`,
};

/**
 * The navigation of the site, built from its structure: a workspace is the framework or a package
 * of the release, a module a part of it, and, in the kit only, a tab a page. Its labels are keys
 * of the dictionary `nav`, the names of the components among them.
 */
export function buildNav(label: (key: string) => string): NavWorkspaceItem[] {
	return SITE_STRUCTURE.map((workspace) => ({
		id: workspace.id,
		label: label(navKeys.workspace(workspace.id)),
		icon: WORKSPACE_ICONS[workspace.id],
		modules: workspace.modules.map((module) => ({
			id: module.id,
			label: label(navKeys.module(workspace.id, module.id)),
			icon: MODULE_ICONS[`${workspace.id}/${module.id}`] ?? Shapes,
			...(module.tabs
				? { tabs: module.tabs.map((tab) => ({ id: tab, label: label(navKeys.tab(tab)) })) }
				: {}),
		})),
	}));
}

/** The navigation in the current language: built again when the language changes. */
export function useNav(): NavWorkspaceItem[] {
	const { t } = useTranslation("nav");

	return useMemo(() => buildNav((key) => t(key as never)), [t]);
}
