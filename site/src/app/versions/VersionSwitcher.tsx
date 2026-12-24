import { useTranslation } from "@verstat/i18n";
import { cn, Popover, pressable } from "@verstat/ui";
import { Check, ChevronDown } from "@verstat/ui/icons";
import { useState } from "react";
import { useLocation } from "react-router";
import { BUILD_NAME } from "../site";
import { addressIn, switcherNames, useVersions } from "./versions";

export interface VersionSwitcherProps {
	/** The narrow form, for the header of a phone: the version alone on its button. */
	compact?: boolean;
}

/**
 * The switcher of the versions of the site: the build of every release, and `next`. A choice opens
 * the same page in the other build, or its first page where it has no such page.
 */
export function VersionSwitcher({ compact = false }: VersionSwitcherProps): React.ReactElement {
	const { t } = useTranslation("shell");
	const versions = useVersions();
	const { pathname } = useLocation();
	const [open, setOpen] = useState(false);

	function nameOf(build: string): string {
		return build === "next" ? t("next") : build;
	}

	async function choose(build: string): Promise<void> {
		setOpen(false);
		if (build === BUILD_NAME) return;
		window.location.assign(await addressIn(build, pathname));
	}

	return (
		<Popover
			open={open}
			onOpenChange={setOpen}
			label={t("versions")}
			align={compact ? "end" : "start"}
			className="w-56 p-1"
			trigger={
				<button
					type="button"
					{...pressable("button")}
					aria-label={t("versionOf", { name: nameOf(BUILD_NAME) })}
					className={cn(
						"flex h-9 items-center gap-1.5 rounded-control text-sm font-medium text-on-surface hover:bg-surface-container-high",
						compact ? "px-2" : "w-full justify-between border border-outline-variant px-3",
					)}
				>
					<span className="truncate">
						{compact ? nameOf(BUILD_NAME) : t("versionOf", { name: nameOf(BUILD_NAME) })}
					</span>
					<ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-on-surface-variant" />
				</button>
			}
		>
			<ul className="flex flex-col">
				{switcherNames(versions).map((build) => (
					<li key={build}>
						<button
							type="button"
							{...pressable("item")}
							onClick={() => void choose(build)}
							aria-current={build === BUILD_NAME ? "true" : undefined}
							className="flex w-full items-center justify-between gap-2 rounded-control px-3 py-2 text-left text-sm text-on-surface hover:bg-surface-container-high"
						>
							<span className="flex items-baseline gap-2">
								<span>{nameOf(build)}</span>
								{build === versions?.latest && (
									<span className="text-xs text-on-surface-variant">{t("latest")}</span>
								)}
							</span>
							{build === BUILD_NAME && <Check aria-hidden className="h-4 w-4 text-primary" />}
						</button>
					</li>
				))}
			</ul>
		</Popover>
	);
}
