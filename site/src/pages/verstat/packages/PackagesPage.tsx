import { useTranslation } from "@verstat/i18n";
import { installCommand, isPublished, isShown, SITE_VERSION, sourceUrl } from "../../../app/site";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { CodeBlock } from "../../../article/CodeBlock";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { PageLink } from "../../../article/PageLink";
import { Prose } from "../../../article/Prose";
import { ProseList } from "../../../article/ProseList";

/**
 * The packages of this build, the method first, then the packages of code from the bottom level up
 * (docs/package-boundaries.md): the method is a development dependency, the others are not; each
 * has its first page on this site. `key` is its name in the dictionary, in camelCase.
 */
const PACKAGES = (
	[
		{ name: "method", key: "method", dev: true, page: "/method/how-it-works" },
		{ name: "values", key: "values", dev: false, page: "/values/dates" },
		{ name: "i18n", key: "i18n", dev: false, page: "/i18n/languages" },
		{ name: "contract", key: "contract", dev: false, page: "/contract/model" },
		{ name: "ui", key: "ui", dev: false, page: "/kit/foundations/colors" },
		{ name: "api-client", key: "apiClient", dev: false, page: "/api-client/records" },
		{ name: "server", key: "server", dev: false, page: "/server/layers" },
		{ name: "auth", key: "auth", dev: false, page: "/auth/screens" },
		{ name: "forms", key: "forms", dev: false, page: "/forms/form" },
		{ name: "dataset", key: "dataset", dev: false, page: "/dataset/projection" },
		{ name: "collection", key: "collection", dev: false, page: "/collection/live" },
	] as const
).filter((pkg) => isShown(pkg.name));

/** How each goes into a project without those above it, in the order of the levels, the method last. */
const LEVELS = [
	...PACKAGES.filter((pkg) => pkg.name !== "method"),
	...PACKAGES.filter((pkg) => pkg.name === "method"),
];

/**
 * The packages: what each gives, its level, its command and its documents. A package that waits for
 * its first publication, which only `next` shows, says so in place of the command.
 */
export default function PackagesPage(): React.ReactElement {
	const { t } = useTranslation("verstatPackages");
	const { t: tCommon } = useTranslation("common");

	return (
		<ArticlePage title={t("packages.title")} lead={t("packages.lead", { version: SITE_VERSION })}>
			{PACKAGES.map((pkg) => (
				<ArticleSection key={pkg.name} title={t(`packages.${pkg.key}.title`)}>
					<Prose text={t(`packages.${pkg.key}.gives`)} />
					<Prose text={t(`packages.${pkg.key}.level`)} />
					{isPublished(pkg.name) ? (
						<CodeBlock code={installCommand(pkg.name, pkg.dev)} />
					) : (
						<Prose text={tCommon("notPublished", { name: pkg.name })} />
					)}
					<p className="flex flex-wrap gap-x-4 gap-y-1 text-on-surface leading-relaxed">
						<ExternalLink href={sourceUrl(`packages/${pkg.name}/docs/MAP.md`)}>
							<InlineText text={t("packages.documents", { name: pkg.name })} />
						</ExternalLink>
						<PageLink to={pkg.page}>{t("packages.pages")}</PageLink>
					</p>
				</ArticleSection>
			))}

			<ArticleSection title={t("packages.levels.title")}>
				<Prose text={t("packages.levels.lead")} />
				<ProseList items={LEVELS.map((pkg) => t(`packages.levels.${pkg.key}`))} />
			</ArticleSection>

			<ArticleSection title={t("packages.version.title")}>
				<Prose text={t("packages.version.lead", { version: SITE_VERSION })} />
			</ArticleSection>
		</ArticlePage>
	);
}
