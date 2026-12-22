import { useTranslation } from "@verstat/i18n";
import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { InlineText } from "../../article/InlineText";
import { SITE_CHANNEL, SITE_COMMIT } from "../site";
import { addressIn, newerRelease, useVersions } from "./versions";

const BANNER =
	"mb-6 rounded-container border border-outline-variant bg-surface-container px-4 py-2 text-sm text-on-surface-variant";

/**
 * The line at the top of every page that isn't the latest release: in `next`, that it is not a
 * release; in an older release, that a newer one is out, with a link to the same page in it, or to
 * its first page where it has no such page.
 */
export function SiteBanner(): React.ReactElement | null {
	const { t } = useTranslation("shell");
	const versions = useVersions();
	const { pathname } = useLocation();
	const newer = newerRelease(versions);
	const [href, setHref] = useState<string | null>(null);

	useEffect(() => {
		if (!newer) return;
		let alive = true;
		void addressIn(newer, pathname).then((address) => {
			if (alive) setHref(address);
		});
		return () => {
			alive = false;
		};
	}, [newer, pathname]);

	if (SITE_CHANNEL === "next") {
		return (
			<p role="status" className={BANNER}>
				<InlineText
					text={
						SITE_COMMIT ? t("notReleaseAt", { commit: SITE_COMMIT.slice(0, 7) }) : t("notRelease")
					}
				/>
			</p>
		);
	}

	if (!newer) return null;

	return (
		<p role="status" className={BANNER}>
			{t("newerRelease", { version: newer })}{" "}
			{href && (
				<a href={href} className="font-semibold text-primary underline-offset-4 hover:underline">
					{t("openNewer")}
				</a>
			)}
		</p>
	);
}
