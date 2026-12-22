import { useTranslation } from "@verstat/i18n";
import { sourceUrl } from "../../../app/site";
import { ArticlePage } from "../../../article/ArticlePage";
import { ArticleSection } from "../../../article/ArticleSection";
import { CodeBlock } from "../../../article/CodeBlock";
import { ExternalLink } from "../../../article/ExternalLink";
import { InlineText } from "../../../article/InlineText";
import { Prose } from "../../../article/Prose";
import { ProseList } from "../../../article/ProseList";

// What the command prints, as it prints it, and a file of settings. Its output is in English in
// every project, so it is not translated.

const RUN_SAMPLE = `pnpm exec verstat check
pnpm exec verstat map
pnpm exec verstat gate`;

const CHECK_SAMPLE = `verstat check — 42 documents, 3 maps, 2 instruction files, 0 skill files, 120 code files; at the start of a session the agent reads 9,800 of 40,000 characters

✗ docs/guides/repairs.md:12 — the link [the old guide](old.md) leads nowhere: there is no docs/guides/old.md [links]
⚠ docs/architecture/prices.md — src/prices/ changed after the document: its last commit is of 2026-03-02, the document's of 2026-01-15 [freshness]

✗ the check failed: 1 error, 1 warning`;

const MAP_SAMPLE = `wrote docs/MAP.md
✓ 1 map updated, 3 unchanged`;

const GATE_SAMPLE = `▸ verstat check
verstat check — 42 documents, 3 maps, 2 instruction files, 0 skill files, 120 code files; at the start of a session the agent reads 9,800 of 40,000 characters

✓ the check passed
▸ pnpm run check
…
▸ pnpm run test
…
▸ pnpm run build
…
▸ pnpm lint
…
✓ the gate passed`;

const SETTINGS_SAMPLE = `{
	"map": { "exclude": ["CHANGELOG.md", ".github/"] },
	"startup": { "maxCharacters": 40000 },
	"gate": { "commands": ["pnpm lint"] }
}`;

/** The command `verstat`: how it runs, its three commands, its exit codes and its settings. */
export default function CommandPage(): React.ReactElement {
	const { t } = useTranslation("methodCommand");

	return (
		<ArticlePage title={t("command.title")} lead={t("command.lead")}>
			<ArticleSection title={t("command.run.title")}>
				<Prose text={t("command.run.lead")} />
				<ProseList
					items={[
						t("command.run.check"),
						t("command.run.map"),
						t("command.run.gate"),
						t("command.run.help"),
						t("command.run.version"),
					]}
				/>
				<CodeBlock code={RUN_SAMPLE} />
				<Prose text={t("command.run.project")} />
			</ArticleSection>

			<ArticleSection title={t("command.check.title")}>
				<Prose text={t("command.check.lead")} />
				<CodeBlock code={CHECK_SAMPLE} />
				<Prose text={t("command.check.checks")} />
				<ProseList
					items={[
						t("command.check.headers"),
						t("command.check.map"),
						t("command.check.links"),
						t("command.check.numbers"),
						t("command.check.domain"),
						t("command.check.tasks"),
						t("command.check.outdated"),
						t("command.check.rulePaths"),
						t("command.check.startup"),
						t("command.check.imports"),
						t("command.check.versionPin"),
						t("command.check.config"),
						t("command.check.packages"),
						t("command.check.freshness"),
						t("command.check.placeholders"),
						t("command.check.versionUpdate"),
					]}
				/>
			</ArticleSection>

			<ArticleSection title={t("command.map.title")}>
				<Prose text={t("command.map.lead")} />
				<CodeBlock code={MAP_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("command.gate.title")}>
				<Prose text={t("command.gate.lead")} />
				<ProseList
					ordered
					items={[t("command.gate.check"), t("command.gate.scripts"), t("command.gate.commands")]}
				/>
				<Prose text={t("command.gate.manager")} />
				<CodeBlock code={GATE_SAMPLE} />
			</ArticleSection>

			<ArticleSection title={t("command.codes.title")}>
				<ProseList
					items={[t("command.codes.ok"), t("command.codes.failed"), t("command.codes.usage")]}
				/>
			</ArticleSection>

			<ArticleSection title={t("command.settings.title")}>
				<Prose text={t("command.settings.lead")} />
				<CodeBlock code={SETTINGS_SAMPLE} />
				<ProseList
					items={[
						t("command.settings.exclude"),
						t("command.settings.maxCharacters"),
						t("command.settings.commands"),
					]}
				/>
				<Prose text={t("command.settings.wrong")} />
				<p className="text-on-surface leading-relaxed">
					<ExternalLink href={sourceUrl("packages/method/docs/command.md")}>
						<InlineText text={t("command.settings.reference")} />
					</ExternalLink>
				</p>
			</ArticleSection>
		</ArticlePage>
	);
}
